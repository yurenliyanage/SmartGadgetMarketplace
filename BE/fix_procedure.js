const oracledb = require('oracledb');
oracledb.initOracleClient = undefined;
oracledb.thin = true;

const dbConfig = {
  user: 'system',
  password: '287419',
  connectString: 'localhost:1521/xe',
};

async function fixProcedure() {
  let connection;
  try {
    connection = await oracledb.getConnection(dbConfig);
    console.log('Connected to Oracle. Fixing place_order procedure...');

    const ddl = `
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
`;

    await connection.execute(ddl);
    console.log('✅ Procedure place_order updated successfully!');
    
  } catch (err) {
    console.error('Error applying fix:', err);
  } finally {
    if (connection) {
      try {
        await connection.close();
      } catch (e) {
        console.error(e);
      }
    }
  }
}

fixProcedure();
