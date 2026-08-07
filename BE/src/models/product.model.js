const { execute } = require('../config/db');
const oracledb = require('oracledb');

const ProductModel = {
  async findAll({ category, seller_id, search } = {}) {
    let sql = `SELECT p.*, s.NAME AS seller_name
               FROM PRODUCTS p
               JOIN SELLERS s ON p.SELLER_ID = s.SELLER_ID
               WHERE 1=1`;
    const binds = {};

    if (category) { sql += ` AND p.CATEGORY = :category`; binds.category = category; }
    if (seller_id) { sql += ` AND p.SELLER_ID = :seller_id`; binds.seller_id = seller_id; }
    if (search) { sql += ` AND UPPER(p.NAME) LIKE UPPER(:search)`; binds.search = `%${search}%`; }

    sql += ` ORDER BY p.CREATED_AT DESC`;
    const result = await execute(sql, binds);
    return result.rows;
  },

  async findById(id) {
    const result = await execute(
      `SELECT p.*, s.NAME AS seller_name
       FROM PRODUCTS p
       JOIN SELLERS s ON p.SELLER_ID = s.SELLER_ID
       WHERE p.PRODUCT_ID = :id`,
      [id]
    );
    return result.rows[0];
  },

  async create({ seller_id, name, category, description, price, stock_qty }) {
    const result = await execute(
      `INSERT INTO PRODUCTS (PRODUCT_ID, SELLER_ID, NAME, CATEGORY, DESCRIPTION, PRICE, STOCK_QTY, CREATED_AT)
       VALUES (SEQ_PRODUCT.NEXTVAL, :seller_id, :name, :category, :description, :price, :stock_qty, SYSDATE)
       RETURNING PRODUCT_ID INTO :productId`,
      {
        seller_id, name, category, description, price, stock_qty,
        productId: { dir: oracledb.BIND_OUT, type: oracledb.NUMBER },
      }
    );
    return result.outBinds.productId[0];
  },

  async update(id, { name, category, description, price, stock_qty }) {
    const result = await execute(
      `UPDATE PRODUCTS SET NAME=:name, CATEGORY=:category, DESCRIPTION=:description,
       PRICE=:price, STOCK_QTY=:stock_qty WHERE PRODUCT_ID=:id`,
      { name, category, description, price, stock_qty, id }
    );
    return result.rowsAffected;
  },

  async delete(id) {
    const result = await execute(
      `DELETE FROM PRODUCTS WHERE PRODUCT_ID = :id`,
      [id]
    );
    return result.rowsAffected;
  },

  async getCategories() {
    const result = await execute(
      `SELECT DISTINCT CATEGORY FROM PRODUCTS ORDER BY CATEGORY`
    );
    return result.rows.map(r => r.CATEGORY);
  },
};

module.exports = ProductModel;
