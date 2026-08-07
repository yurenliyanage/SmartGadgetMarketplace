const { execute } = require('../config/db');
const oracledb = require('oracledb');

const SellerModel = {
  async findAll() {
    const result = await execute(
      `SELECT s.*, COUNT(p.PRODUCT_ID) AS product_count
       FROM SELLERS s
       LEFT JOIN PRODUCTS p ON s.SELLER_ID = p.SELLER_ID
       GROUP BY s.SELLER_ID, s.NAME, s.EMAIL, s.PHONE, s.ADDRESS, s.CREATED_AT
       ORDER BY s.CREATED_AT DESC`
    );
    return result.rows;
  },

  async findById(id) {
    const result = await execute(
      `SELECT * FROM SELLERS WHERE SELLER_ID = :id`,
      [id]
    );
    return result.rows[0];
  },

  async create({ name, email, phone, address }) {
    const result = await execute(
      `INSERT INTO SELLERS (SELLER_ID, NAME, EMAIL, PHONE, ADDRESS, CREATED_AT)
       VALUES (SEQ_SELLER.NEXTVAL, :name, :email, :phone, :address, SYSDATE)
       RETURNING SELLER_ID INTO :sellerId`,
      {
        name, email, phone, address,
        sellerId: { dir: oracledb.BIND_OUT, type: oracledb.NUMBER },
      }
    );
    return result.outBinds.sellerId[0];
  },

  async update(id, { name, email, phone, address }) {
    const result = await execute(
      `UPDATE SELLERS SET NAME=:name, EMAIL=:email, PHONE=:phone, ADDRESS=:address
       WHERE SELLER_ID=:id`,
      { name, email, phone, address, id }
    );
    return result.rowsAffected;
  },

  async delete(id) {
    const result = await execute(
      `DELETE FROM SELLERS WHERE SELLER_ID = :id`,
      [id]
    );
    return result.rowsAffected;
  },
};

module.exports = SellerModel;
