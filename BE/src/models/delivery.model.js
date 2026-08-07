const { execute } = require('../config/db');
const oracledb = require('oracledb');

const DeliveryModel = {
  async findAll() {
    const result = await execute(
      `SELECT d.*, o.CUSTOMER_ID, c.NAME AS customer_name
       FROM DELIVERIES d
       JOIN ORDERS o ON d.ORDER_ID = o.ORDER_ID
       JOIN CUSTOMERS c ON o.CUSTOMER_ID = c.CUSTOMER_ID
       ORDER BY d.DELIVERY_ID DESC`
    );
    return result.rows;
  },

  async findById(id) {
    const result = await execute(
      `SELECT d.*, c.NAME AS customer_name, c.PHONE AS customer_phone
       FROM DELIVERIES d
       JOIN ORDERS o ON d.ORDER_ID = o.ORDER_ID
       JOIN CUSTOMERS c ON o.CUSTOMER_ID = c.CUSTOMER_ID
       WHERE d.DELIVERY_ID = :id`,
      [id]
    );
    return result.rows[0];
  },

  async findByOrder(orderId) {
    const result = await execute(
      `SELECT * FROM DELIVERIES WHERE ORDER_ID = :orderId`,
      [orderId]
    );
    return result.rows[0];
  },

  async updateStatus(id, status) {
    const deliveredAt = status === 'DELIVERED' ? ', DELIVERED_AT = SYSDATE' : '';
    const shippedAt = status === 'SHIPPED' ? ', SHIPPED_AT = SYSDATE' : '';
    const result = await execute(
      `UPDATE DELIVERIES SET STATUS = :status ${shippedAt} ${deliveredAt}
       WHERE DELIVERY_ID = :id`,
      { status, id }
    );
    return result.rowsAffected;
  },

  async create({ order_id, address }) {
    const result = await execute(
      `INSERT INTO DELIVERIES (DELIVERY_ID, ORDER_ID, ADDRESS, STATUS, SHIPPED_AT, DELIVERED_AT)
       VALUES (SEQ_DELIVERY.NEXTVAL, :order_id, :address, 'PENDING', NULL, NULL)
       RETURNING DELIVERY_ID INTO :deliveryId`,
      {
        order_id, address,
        deliveryId: { dir: oracledb.BIND_OUT, type: oracledb.NUMBER },
      }
    );
    return result.outBinds.deliveryId[0];
  },
};

module.exports = DeliveryModel;
