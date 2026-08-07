const { execute } = require('../config/db');
const oracledb = require('oracledb');

const CustomerModel = {
  async findAll() {
    const result = await execute(
      `SELECT c.*, COUNT(o.ORDER_ID) AS order_count
       FROM CUSTOMERS c
       LEFT JOIN ORDERS o ON c.CUSTOMER_ID = o.CUSTOMER_ID
       GROUP BY c.CUSTOMER_ID, c.NAME, c.EMAIL, c.PHONE, c.ADDRESS, c.CREATED_AT
       ORDER BY c.CREATED_AT DESC`
    );
    return result.rows;
  },

  async findById(id) {
    const result = await execute(
      `SELECT * FROM CUSTOMERS WHERE CUSTOMER_ID = :id`,
      [id]
    );
    return result.rows[0];
  },

  async create({ name, email, phone, address }) {
    const result = await execute(
      `INSERT INTO CUSTOMERS (CUSTOMER_ID, NAME, EMAIL, PHONE, ADDRESS, CREATED_AT)
       VALUES (SEQ_CUSTOMER.NEXTVAL, :name, :email, :phone, :address, SYSDATE)
       RETURNING CUSTOMER_ID INTO :customerId`,
      {
        name, email, phone, address,
        customerId: { dir: oracledb.BIND_OUT, type: oracledb.NUMBER },
      }
    );
    return result.outBinds.customerId[0];
  },

  async update(id, { name, email, phone, address }) {
    const result = await execute(
      `UPDATE CUSTOMERS SET NAME=:name, EMAIL=:email, PHONE=:phone, ADDRESS=:address
       WHERE CUSTOMER_ID=:id`,
      { name, email, phone, address, id }
    );
    return result.rowsAffected;
  },

  async delete(id) {
    const result = await execute(
      `DELETE FROM CUSTOMERS WHERE CUSTOMER_ID = :id`,
      [id]
    );
    return result.rowsAffected;
  },
};

module.exports = CustomerModel;
