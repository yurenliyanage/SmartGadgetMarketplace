const { execute } = require('../config/db');
const oracledb = require('oracledb');

const PaymentModel = {
  async findAll() {
    const result = await execute(
      `SELECT pay.*, o.TOTAL_AMOUNT AS order_total, c.NAME AS customer_name
       FROM PAYMENTS pay
       JOIN ORDERS o ON pay.ORDER_ID = o.ORDER_ID
       JOIN CUSTOMERS c ON o.CUSTOMER_ID = c.CUSTOMER_ID
       ORDER BY pay.PAID_AT DESC`
    );
    return result.rows;
  },

  async findById(id) {
    const result = await execute(
      `SELECT pay.*, o.TOTAL_AMOUNT AS order_total, o.STATUS AS order_status
       FROM PAYMENTS pay
       JOIN ORDERS o ON pay.ORDER_ID = o.ORDER_ID
       WHERE pay.PAYMENT_ID = :id`,
      [id]
    );
    return result.rows[0];
  },

  async findByOrder(orderId) {
    const result = await execute(
      `SELECT * FROM PAYMENTS WHERE ORDER_ID = :orderId`,
      [orderId]
    );
    return result.rows[0];
  },

  async processPayment(orderId, method) {
    const result = await execute(
      `BEGIN process_payment(:p_order_id, :p_method); END;`,
      { p_order_id: orderId, p_method: method }
    );
    return result;
  },

  async create({ order_id, amount, method }) {
    const result = await execute(
      `INSERT INTO PAYMENTS (PAYMENT_ID, ORDER_ID, AMOUNT, METHOD, STATUS, PAID_AT)
       VALUES (SEQ_PAYMENT.NEXTVAL, :order_id, :amount, :method, 'COMPLETED', SYSDATE)
       RETURNING PAYMENT_ID INTO :paymentId`,
      {
        order_id, amount, method,
        paymentId: { dir: oracledb.BIND_OUT, type: oracledb.NUMBER },
      }
    );
    return result.outBinds.paymentId[0];
  },
};

module.exports = PaymentModel;
