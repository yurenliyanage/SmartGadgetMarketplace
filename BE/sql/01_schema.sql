-- ============================================================
-- Smart Gadget Marketplace - Oracle DB Schema
-- Run as: system / 287419 on localhost:1521/xe
-- ============================================================

-- ============================================================
-- DROP existing objects (run if re-creating)
-- ============================================================
BEGIN
  FOR r IN (SELECT table_name FROM user_tables WHERE table_name IN
    ('DELIVERIES','PAYMENTS','ORDER_ITEMS','ORDERS','PRODUCTS','CUSTOMERS','SELLERS')) LOOP
    EXECUTE IMMEDIATE 'DROP TABLE ' || r.table_name || ' CASCADE CONSTRAINTS';
  END LOOP;
END;
/

BEGIN
  FOR r IN (SELECT sequence_name FROM user_sequences WHERE sequence_name IN
    ('SEQ_SELLER','SEQ_CUSTOMER','SEQ_PRODUCT','SEQ_ORDER','SEQ_ORDER_ITEM','SEQ_PAYMENT','SEQ_DELIVERY')) LOOP
    EXECUTE IMMEDIATE 'DROP SEQUENCE ' || r.sequence_name;
  END LOOP;
END;
/

-- ============================================================
-- SEQUENCES
-- ============================================================
CREATE SEQUENCE SEQ_SELLER    START WITH 1 INCREMENT BY 1 NOCACHE NOCYCLE;
CREATE SEQUENCE SEQ_CUSTOMER  START WITH 1 INCREMENT BY 1 NOCACHE NOCYCLE;
CREATE SEQUENCE SEQ_PRODUCT   START WITH 1 INCREMENT BY 1 NOCACHE NOCYCLE;
CREATE SEQUENCE SEQ_ORDER     START WITH 1 INCREMENT BY 1 NOCACHE NOCYCLE;
CREATE SEQUENCE SEQ_ORDER_ITEM START WITH 1 INCREMENT BY 1 NOCACHE NOCYCLE;
CREATE SEQUENCE SEQ_PAYMENT   START WITH 1 INCREMENT BY 1 NOCACHE NOCYCLE;
CREATE SEQUENCE SEQ_DELIVERY  START WITH 1 INCREMENT BY 1 NOCACHE NOCYCLE;

-- ============================================================
-- TABLE: SELLERS
-- ============================================================
CREATE TABLE SELLERS (
  SELLER_ID   NUMBER        PRIMARY KEY,
  NAME        VARCHAR2(150) NOT NULL,
  EMAIL       VARCHAR2(150) NOT NULL UNIQUE,
  PHONE       VARCHAR2(20),
  ADDRESS     VARCHAR2(300),
  CREATED_AT  DATE          DEFAULT SYSDATE NOT NULL
);

-- ============================================================
-- TABLE: CUSTOMERS
-- ============================================================
CREATE TABLE CUSTOMERS (
  CUSTOMER_ID NUMBER        PRIMARY KEY,
  NAME        VARCHAR2(150) NOT NULL,
  EMAIL       VARCHAR2(150) NOT NULL UNIQUE,
  PHONE       VARCHAR2(20),
  ADDRESS     VARCHAR2(300),
  CREATED_AT  DATE          DEFAULT SYSDATE NOT NULL
);

-- ============================================================
-- TABLE: PRODUCTS
-- ============================================================
CREATE TABLE PRODUCTS (
  PRODUCT_ID  NUMBER          PRIMARY KEY,
  SELLER_ID   NUMBER          NOT NULL,
  NAME        VARCHAR2(200)   NOT NULL,
  CATEGORY    VARCHAR2(100)   NOT NULL,
  DESCRIPTION VARCHAR2(1000),
  PRICE       NUMBER(10,2)    NOT NULL CHECK (PRICE >= 0),
  STOCK_QTY   NUMBER(10)      DEFAULT 0 NOT NULL CHECK (STOCK_QTY >= 0),
  CREATED_AT  DATE            DEFAULT SYSDATE NOT NULL,
  CONSTRAINT FK_PRODUCT_SELLER FOREIGN KEY (SELLER_ID) REFERENCES SELLERS(SELLER_ID)
);

-- ============================================================
-- TABLE: ORDERS
-- ============================================================
CREATE TABLE ORDERS (
  ORDER_ID      NUMBER        PRIMARY KEY,
  CUSTOMER_ID   NUMBER        NOT NULL,
  ORDER_DATE    DATE          DEFAULT SYSDATE NOT NULL,
  TOTAL_AMOUNT  NUMBER(10,2)  DEFAULT 0,
  STATUS        VARCHAR2(20)  DEFAULT 'PENDING'
    CHECK (STATUS IN ('PENDING','PAID','PROCESSING','SHIPPED','DELIVERED','CANCELLED')),
  CONSTRAINT FK_ORDER_CUSTOMER FOREIGN KEY (CUSTOMER_ID) REFERENCES CUSTOMERS(CUSTOMER_ID)
);

-- ============================================================
-- TABLE: ORDER_ITEMS
-- ============================================================
CREATE TABLE ORDER_ITEMS (
  ITEM_ID     NUMBER        PRIMARY KEY,
  ORDER_ID    NUMBER        NOT NULL,
  PRODUCT_ID  NUMBER        NOT NULL,
  QUANTITY    NUMBER(10)    NOT NULL CHECK (QUANTITY > 0),
  UNIT_PRICE  NUMBER(10,2)  NOT NULL,
  CONSTRAINT FK_ITEM_ORDER   FOREIGN KEY (ORDER_ID)   REFERENCES ORDERS(ORDER_ID) ON DELETE CASCADE,
  CONSTRAINT FK_ITEM_PRODUCT FOREIGN KEY (PRODUCT_ID) REFERENCES PRODUCTS(PRODUCT_ID)
);

-- ============================================================
-- TABLE: PAYMENTS
-- ============================================================
CREATE TABLE PAYMENTS (
  PAYMENT_ID  NUMBER        PRIMARY KEY,
  ORDER_ID    NUMBER        NOT NULL,
  AMOUNT      NUMBER(10,2)  NOT NULL,
  METHOD      VARCHAR2(30)  NOT NULL
    CHECK (METHOD IN ('CREDIT_CARD','DEBIT_CARD','PAYPAL','BANK_TRANSFER','CASH')),
  STATUS      VARCHAR2(20)  DEFAULT 'PENDING'
    CHECK (STATUS IN ('PENDING','COMPLETED','FAILED','REFUNDED')),
  PAID_AT     DATE          DEFAULT SYSDATE,
  CONSTRAINT FK_PAYMENT_ORDER FOREIGN KEY (ORDER_ID) REFERENCES ORDERS(ORDER_ID)
);

-- ============================================================
-- TABLE: DELIVERIES
-- ============================================================
CREATE TABLE DELIVERIES (
  DELIVERY_ID   NUMBER        PRIMARY KEY,
  ORDER_ID      NUMBER        NOT NULL,
  ADDRESS       VARCHAR2(300) NOT NULL,
  STATUS        VARCHAR2(20)  DEFAULT 'PENDING'
    CHECK (STATUS IN ('PENDING','SHIPPED','IN_TRANSIT','DELIVERED','RETURNED')),
  SHIPPED_AT    DATE,
  DELIVERED_AT  DATE,
  CONSTRAINT FK_DELIVERY_ORDER FOREIGN KEY (ORDER_ID) REFERENCES ORDERS(ORDER_ID)
);

-- ============================================================
-- INDEXES
-- ============================================================
CREATE INDEX IDX_PRODUCT_SELLER   ON PRODUCTS(SELLER_ID);
CREATE INDEX IDX_PRODUCT_CATEGORY ON PRODUCTS(CATEGORY);
CREATE INDEX IDX_ORDER_CUSTOMER   ON ORDERS(CUSTOMER_ID);
CREATE INDEX IDX_ORDER_STATUS     ON ORDERS(STATUS);
CREATE INDEX IDX_ITEM_ORDER       ON ORDER_ITEMS(ORDER_ID);
CREATE INDEX IDX_PAYMENT_ORDER    ON PAYMENTS(ORDER_ID);
CREATE INDEX IDX_DELIVERY_ORDER   ON DELIVERIES(ORDER_ID);

COMMIT;
PROMPT Schema created successfully!
