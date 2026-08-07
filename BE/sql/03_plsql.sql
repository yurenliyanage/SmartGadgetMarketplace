-- ============================================================
-- Smart Gadget Marketplace - PL/SQL Programs
-- Procedures, Functions, Cursors, Triggers
-- ============================================================

-- ============================================================
-- PROCEDURE 1: place_order
-- Places an order for a customer and a specific product/qty.
-- Uses exception handling for insufficient stock.
-- ============================================================
CREATE OR REPLACE PROCEDURE place_order(
  p_customer_id IN  NUMBER,
  p_product_id  IN  NUMBER,
  p_qty         IN  NUMBER,
  p_order_id    IN OUT NUMBER
)
AS
  v_price       PRODUCTS.PRICE%TYPE;
  v_stock       PRODUCTS.STOCK_QTY%TYPE;
  insufficient_stock EXCEPTION;
  PRAGMA EXCEPTION_INIT(insufficient_stock, -20001);
BEGIN
  -- Validate product and get price/stock
  SELECT PRICE, STOCK_QTY INTO v_price, v_stock
  FROM PRODUCTS WHERE PRODUCT_ID = p_product_id
  FOR UPDATE;

  -- Check stock
  IF v_stock < p_qty THEN
    RAISE_APPLICATION_ERROR(-20001,
      'Insufficient stock. Available: ' || v_stock || ', Requested: ' || p_qty);
  END IF;

  -- Create new order ONLY IF p_order_id IS NULL
  IF p_order_id IS NULL THEN
    INSERT INTO ORDERS (ORDER_ID, CUSTOMER_ID, ORDER_DATE, TOTAL_AMOUNT, STATUS)
    VALUES (SEQ_ORDER.NEXTVAL, p_customer_id, SYSDATE, 0, 'PENDING')
    RETURNING ORDER_ID INTO p_order_id;
  END IF;

  -- Insert order item
  INSERT INTO ORDER_ITEMS (ITEM_ID, ORDER_ID, PRODUCT_ID, QUANTITY, UNIT_PRICE)
  VALUES (SEQ_ORDER_ITEM.NEXTVAL, p_order_id, p_product_id, p_qty, v_price);

  -- Deduct stock
  UPDATE PRODUCTS SET STOCK_QTY = STOCK_QTY - p_qty
  WHERE PRODUCT_ID = p_product_id;

  -- (Note: ORDER total is automatically updated by the trg_update_order_total compound trigger)

  COMMIT;
  DBMS_OUTPUT.PUT_LINE('✅ Item added to Order ' || p_order_id);

EXCEPTION
  WHEN NO_DATA_FOUND THEN
    ROLLBACK;
    RAISE_APPLICATION_ERROR(-20002, 'Product ID ' || p_product_id || ' not found');
  WHEN insufficient_stock THEN
    ROLLBACK;
    RAISE;
  WHEN OTHERS THEN
    ROLLBACK;
    RAISE_APPLICATION_ERROR(-20099, 'Error placing order: ' || SQLERRM);
END place_order;
/

-- ============================================================
-- PROCEDURE 2: process_payment
-- Processes a payment for an order, updates order status to PAID.
-- Triggers trg_auto_delivery will auto-create a delivery record.
-- ============================================================
CREATE OR REPLACE PROCEDURE process_payment(
  p_order_id IN NUMBER,
  p_method   IN VARCHAR2
)
AS
  v_amount    ORDERS.TOTAL_AMOUNT%TYPE;
  v_status    ORDERS.STATUS%TYPE;
  v_count     NUMBER;
  already_paid EXCEPTION;
BEGIN
  -- Get order details
  SELECT TOTAL_AMOUNT, STATUS INTO v_amount, v_status
  FROM ORDERS WHERE ORDER_ID = p_order_id FOR UPDATE;

  -- Check if already paid
  SELECT COUNT(*) INTO v_count FROM PAYMENTS
  WHERE ORDER_ID = p_order_id AND STATUS = 'COMPLETED';

  IF v_count > 0 THEN
    RAISE already_paid;
  END IF;

  -- Insert payment record
  INSERT INTO PAYMENTS (PAYMENT_ID, ORDER_ID, AMOUNT, METHOD, STATUS, PAID_AT)
  VALUES (SEQ_PAYMENT.NEXTVAL, p_order_id, v_amount, p_method, 'COMPLETED', SYSDATE);

  -- Update order status to PAID (this fires trg_auto_delivery)
  UPDATE ORDERS SET STATUS = 'PAID' WHERE ORDER_ID = p_order_id;

  COMMIT;
  DBMS_OUTPUT.PUT_LINE('✅ Payment processed for Order ' || p_order_id || ', Amount: ' || v_amount);

EXCEPTION
  WHEN NO_DATA_FOUND THEN
    ROLLBACK;
    RAISE_APPLICATION_ERROR(-20003, 'Order ID ' || p_order_id || ' not found');
  WHEN already_paid THEN
    ROLLBACK;
    RAISE_APPLICATION_ERROR(-20004, 'Order ' || p_order_id || ' has already been paid');
  WHEN OTHERS THEN
    ROLLBACK;
    RAISE_APPLICATION_ERROR(-20099, 'Payment error: ' || SQLERRM);
END process_payment;
/

-- ============================================================
-- PROCEDURE 3: generate_sales_report (uses CURSOR)
-- Prints a sales report for a given date range using a cursor.
-- ============================================================
CREATE OR REPLACE PROCEDURE generate_sales_report(
  p_start_date IN DATE,
  p_end_date   IN DATE
)
AS
  CURSOR c_sales IS
    SELECT p.PAYMENT_ID, p.PAID_AT, p.AMOUNT, p.METHOD,
           c.NAME AS customer_name, o.ORDER_ID, o.TOTAL_AMOUNT
    FROM PAYMENTS p
    JOIN ORDERS o ON p.ORDER_ID = o.ORDER_ID
    JOIN CUSTOMERS c ON o.CUSTOMER_ID = c.CUSTOMER_ID
    WHERE p.PAID_AT BETWEEN p_start_date AND p_end_date + 1
      AND p.STATUS = 'COMPLETED'
    ORDER BY p.PAID_AT;

  v_total_revenue NUMBER := 0;
  v_count         NUMBER := 0;
  v_rec           c_sales%ROWTYPE;
BEGIN
  DBMS_OUTPUT.PUT_LINE('========================================');
  DBMS_OUTPUT.PUT_LINE('   SMART GADGET MARKETPLACE');
  DBMS_OUTPUT.PUT_LINE('   Sales Report: ' ||
    TO_CHAR(p_start_date, 'DD-MON-YYYY') || ' to ' ||
    TO_CHAR(p_end_date, 'DD-MON-YYYY'));
  DBMS_OUTPUT.PUT_LINE('========================================');

  OPEN c_sales;
  LOOP
    FETCH c_sales INTO v_rec;
    EXIT WHEN c_sales%NOTFOUND;

    v_total_revenue := v_total_revenue + v_rec.AMOUNT;
    v_count := v_count + 1;

    DBMS_OUTPUT.PUT_LINE(
      'Payment#' || v_rec.PAYMENT_ID ||
      ' | Order#' || v_rec.ORDER_ID ||
      ' | ' || v_rec.customer_name ||
      ' | LKR ' || TO_CHAR(v_rec.AMOUNT, 'FM999,999,990') ||
      ' | ' || v_rec.METHOD ||
      ' | ' || TO_CHAR(v_rec.PAID_AT, 'DD-MON-YYYY')
    );
  END LOOP;
  CLOSE c_sales;

  DBMS_OUTPUT.PUT_LINE('----------------------------------------');
  DBMS_OUTPUT.PUT_LINE('Total Transactions : ' || v_count);
  DBMS_OUTPUT.PUT_LINE('Total Revenue      : LKR ' || TO_CHAR(v_total_revenue, 'FM999,999,990'));
  DBMS_OUTPUT.PUT_LINE('========================================');

EXCEPTION
  WHEN OTHERS THEN
    IF c_sales%ISOPEN THEN CLOSE c_sales; END IF;
    RAISE_APPLICATION_ERROR(-20099, 'Report error: ' || SQLERRM);
END generate_sales_report;
/

-- ============================================================
-- FUNCTION 1: get_total_revenue
-- Returns the total revenue (paid payments) within a date range.
-- ============================================================
CREATE OR REPLACE FUNCTION get_total_revenue(
  p_start_date IN DATE,
  p_end_date   IN DATE
) RETURN NUMBER
AS
  v_revenue NUMBER := 0;
BEGIN
  SELECT NVL(SUM(AMOUNT), 0) INTO v_revenue
  FROM PAYMENTS
  WHERE STATUS = 'COMPLETED'
    AND PAID_AT BETWEEN p_start_date AND p_end_date + 1;

  RETURN v_revenue;

EXCEPTION
  WHEN OTHERS THEN
    RETURN 0;
END get_total_revenue;
/

-- ============================================================
-- FUNCTION 2: get_seller_rating
-- Returns a seller's performance rating (0-5) based on
-- ratio of delivered orders to total orders.
-- ============================================================
CREATE OR REPLACE FUNCTION get_seller_rating(
  p_seller_id IN NUMBER
) RETURN NUMBER
AS
  v_total_orders     NUMBER := 0;
  v_delivered_orders NUMBER := 0;
  v_rating           NUMBER := 0;
BEGIN
  SELECT COUNT(DISTINCT oi.ORDER_ID) INTO v_total_orders
  FROM ORDER_ITEMS oi
  JOIN PRODUCTS p ON oi.PRODUCT_ID = p.PRODUCT_ID
  WHERE p.SELLER_ID = p_seller_id;

  SELECT COUNT(DISTINCT oi.ORDER_ID) INTO v_delivered_orders
  FROM ORDER_ITEMS oi
  JOIN PRODUCTS p ON oi.PRODUCT_ID = p.PRODUCT_ID
  JOIN ORDERS o ON oi.ORDER_ID = o.ORDER_ID
  WHERE p.SELLER_ID = p_seller_id AND o.STATUS = 'DELIVERED';

  IF v_total_orders > 0 THEN
    v_rating := ROUND((v_delivered_orders / v_total_orders) * 5, 1);
  ELSE
    v_rating := 0;
  END IF;

  RETURN v_rating;

EXCEPTION
  WHEN OTHERS THEN
    RETURN 0;
END get_seller_rating;
/

-- ============================================================
-- TRIGGER 1: trg_check_stock
-- BEFORE INSERT on ORDER_ITEMS
-- Raises exception if stock is insufficient
-- ============================================================
CREATE OR REPLACE TRIGGER trg_check_stock
BEFORE INSERT ON ORDER_ITEMS
FOR EACH ROW
DECLARE
  v_stock    NUMBER;
  v_name     VARCHAR2(200);
BEGIN
  SELECT STOCK_QTY, NAME INTO v_stock, v_name
  FROM PRODUCTS WHERE PRODUCT_ID = :NEW.PRODUCT_ID;

  IF v_stock < :NEW.QUANTITY THEN
    RAISE_APPLICATION_ERROR(-20001,
      'Insufficient stock for "' || v_name ||
      '". Available: ' || v_stock ||
      ', Requested: ' || :NEW.QUANTITY);
  END IF;

EXCEPTION
  WHEN NO_DATA_FOUND THEN
    RAISE_APPLICATION_ERROR(-20002,
      'Product ID ' || :NEW.PRODUCT_ID || ' does not exist');
END trg_check_stock;
/

-- ============================================================
-- TRIGGER 2: trg_update_order_total
-- COMPOUND trigger on ORDER_ITEMS to avoid ORA-04091
-- Collects affected ORDER_IDs in AFTER EACH ROW (no query),
-- then recalculates totals in AFTER STATEMENT (table no longer mutating).
-- ============================================================
CREATE OR REPLACE TRIGGER trg_update_order_total
FOR INSERT OR UPDATE OR DELETE ON ORDER_ITEMS
COMPOUND TRIGGER

  -- Collection to hold all affected order IDs
  TYPE t_order_id_list IS TABLE OF NUMBER INDEX BY PLS_INTEGER;
  g_order_ids t_order_id_list;
  g_idx       PLS_INTEGER := 0;

  -- Step 1: Capture ORDER_ID after each row (safe – no SELECT on ORDER_ITEMS)
  AFTER EACH ROW IS
  BEGIN
    g_idx := g_idx + 1;
    IF DELETING THEN
      g_order_ids(g_idx) := :OLD.ORDER_ID;
    ELSE
      g_order_ids(g_idx) := :NEW.ORDER_ID;
    END IF;
  END AFTER EACH ROW;

  -- Step 2: Recalculate totals after the full statement (ORDER_ITEMS no longer mutating)
  AFTER STATEMENT IS
  BEGIN
    FOR i IN 1 .. g_order_ids.COUNT LOOP
      UPDATE ORDERS
      SET TOTAL_AMOUNT = (
        SELECT NVL(SUM(QUANTITY * UNIT_PRICE), 0)
        FROM ORDER_ITEMS
        WHERE ORDER_ID = g_order_ids(i)
      )
      WHERE ORDER_ID = g_order_ids(i);
    END LOOP;
  EXCEPTION
    WHEN OTHERS THEN
      RAISE_APPLICATION_ERROR(-20099, 'Error updating order total: ' || SQLERRM);
  END AFTER STATEMENT;

END trg_update_order_total;
/

-- ============================================================
-- TRIGGER 3: trg_auto_delivery
-- AFTER UPDATE on ORDERS
-- When order status changes to 'PAID', auto-creates a DELIVERY record
-- ============================================================
CREATE OR REPLACE TRIGGER trg_auto_delivery
AFTER UPDATE OF STATUS ON ORDERS
FOR EACH ROW
WHEN (NEW.STATUS = 'PAID' AND OLD.STATUS != 'PAID')
DECLARE
  v_address   CUSTOMERS.ADDRESS%TYPE;
  v_count     NUMBER;
BEGIN
  -- Avoid duplicate delivery records
  SELECT COUNT(*) INTO v_count FROM DELIVERIES WHERE ORDER_ID = :NEW.ORDER_ID;

  IF v_count = 0 THEN
    -- Get customer address
    SELECT ADDRESS INTO v_address
    FROM CUSTOMERS WHERE CUSTOMER_ID = :NEW.CUSTOMER_ID;

    -- Create delivery record
    INSERT INTO DELIVERIES (DELIVERY_ID, ORDER_ID, ADDRESS, STATUS, SHIPPED_AT, DELIVERED_AT)
    VALUES (SEQ_DELIVERY.NEXTVAL, :NEW.ORDER_ID,
            NVL(v_address, 'Address not provided'), 'PENDING', NULL, NULL);

    DBMS_OUTPUT.PUT_LINE('📦 Auto-delivery created for Order ' || :NEW.ORDER_ID);
  END IF;

EXCEPTION
  WHEN NO_DATA_FOUND THEN
    -- Customer not found, use placeholder
    INSERT INTO DELIVERIES (DELIVERY_ID, ORDER_ID, ADDRESS, STATUS, SHIPPED_AT, DELIVERED_AT)
    VALUES (SEQ_DELIVERY.NEXTVAL, :NEW.ORDER_ID, 'Address not available', 'PENDING', NULL, NULL);
  WHEN OTHERS THEN
    RAISE_APPLICATION_ERROR(-20099, 'Auto-delivery trigger error: ' || SQLERRM);
END trg_auto_delivery;
/

-- ============================================================
-- Test: Verify PL/SQL programs
-- ============================================================
SET SERVEROUTPUT ON;

-- Test get_total_revenue function
DECLARE
  v_rev NUMBER;
BEGIN
  v_rev := get_total_revenue(DATE '2024-01-01', DATE '2024-12-31');
  DBMS_OUTPUT.PUT_LINE('Total Revenue 2024: LKR ' || TO_CHAR(v_rev, 'FM999,999,990'));
END;
/

-- Test generate_sales_report procedure (cursor)
BEGIN
  generate_sales_report(DATE '2024-06-01', DATE '2024-07-31');
END;
/

-- Test seller rating
DECLARE
  v_rating NUMBER;
BEGIN
  FOR i IN 1..5 LOOP
    v_rating := get_seller_rating(i);
    DBMS_OUTPUT.PUT_LINE('Seller ' || i || ' Rating: ' || v_rating || '/5');
  END LOOP;
END;
/

COMMIT;
PROMPT PL/SQL programs created and tested successfully!
