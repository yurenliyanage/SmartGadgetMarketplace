const { execute, executeTransaction } = require('../config/db');
const oracledb = require('oracledb');

const OrderModel = {
  async findAll() {
    const result = await execute(
      `SELECT o.*, c.NAME AS customer_name,
              (SELECT COUNT(*) FROM ORDER_ITEMS oi WHERE oi.ORDER_ID = o.ORDER_ID) AS item_count
       FROM ORDERS o
       JOIN CUSTOMERS c ON o.CUSTOMER_ID = c.CUSTOMER_ID
       ORDER BY o.ORDER_DATE DESC`
    );
    return result.rows;
  },

  async findById(id) {
    const result = await execute(
      `SELECT o.*, c.NAME AS customer_name, c.EMAIL AS customer_email, c.PHONE AS customer_phone
       FROM ORDERS o
       JOIN CUSTOMERS c ON o.CUSTOMER_ID = c.CUSTOMER_ID
       WHERE o.ORDER_ID = :id`,
      [id]
    );
    return result.rows[0];
  },

  async findItems(orderId) {
    const result = await execute(
      `SELECT oi.*, p.NAME AS product_name, p.CATEGORY
       FROM ORDER_ITEMS oi
       JOIN PRODUCTS p ON oi.PRODUCT_ID = p.PRODUCT_ID
       WHERE oi.ORDER_ID = :orderId`,
      [orderId]
    );
    return result.rows;
  },

  async placeOrder(customerId, items) {
    return executeTransaction(async (conn) => {
      // Call PL/SQL procedure place_order for each item
      let orderId = null;

      for (let i = 0; i < items.length; i++) {
        const { product_id, quantity } = items[i];
        const result = await conn.execute(
          `BEGIN place_order(:p_customer_id, :p_product_id, :p_qty, :p_order_id); END;`,
          {
            p_customer_id: customerId,
            p_product_id: product_id,
            p_qty: quantity,
            p_order_id: { 
              dir: oracledb.BIND_INOUT, 
              type: oracledb.NUMBER, 
              val: orderId // Pass null on first iteration, then the generated ID
            },
          },
          { outFormat: oracledb.OUT_FORMAT_OBJECT }
        );
        orderId = result.outBinds.p_order_id;
      }
      return orderId;
    });
  },

  async updateStatus(id, status) {
    const result = await execute(
      `UPDATE ORDERS SET STATUS = :status WHERE ORDER_ID = :id`,
      { status, id }
    );
    return result.rowsAffected;
  },

  async delete(id) {
    const result = await execute(
      `DELETE FROM ORDERS WHERE ORDER_ID = :id`,
      [id]
    );
    return result.rowsAffected;
  },
};

module.exports = OrderModel;
