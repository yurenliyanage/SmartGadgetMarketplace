const { execute } = require('../config/db');
const oracledb = require('oracledb');

const ReportService = {
  /**
   * Get total revenue within a date range using the PL/SQL function get_total_revenue
   */
  async getTotalRevenue(startDate, endDate) {
    const result = await execute(
      `SELECT get_total_revenue(TO_DATE(:startDate,'YYYY-MM-DD'), TO_DATE(:endDate,'YYYY-MM-DD')) AS total_revenue FROM DUAL`,
      { startDate, endDate }
    );
    return result.rows[0]?.TOTAL_REVENUE || 0;
  },

  /**
   * Sales report - detailed payment data within a date range
   */
  async getSalesReport(startDate, endDate) {
    const result = await execute(
      `SELECT p.PAYMENT_ID, p.PAID_AT, p.AMOUNT, p.METHOD, p.STATUS,
              o.ORDER_ID, o.TOTAL_AMOUNT,
              c.NAME AS customer_name, c.EMAIL
       FROM PAYMENTS p
       JOIN ORDERS o ON p.ORDER_ID = o.ORDER_ID
       JOIN CUSTOMERS c ON o.CUSTOMER_ID = c.CUSTOMER_ID
       WHERE p.PAID_AT BETWEEN TO_DATE(:startDate,'YYYY-MM-DD') AND TO_DATE(:endDate,'YYYY-MM-DD') + 1
         AND p.STATUS = 'COMPLETED'
       ORDER BY p.PAID_AT DESC`,
      { startDate, endDate }
    );
    return result.rows;
  },

  /**
   * Revenue by category
   */
  async getRevenueByCategory(startDate, endDate) {
    const result = await execute(
      `SELECT pr.CATEGORY,
              COUNT(DISTINCT o.ORDER_ID) AS order_count,
              SUM(oi.QUANTITY * oi.UNIT_PRICE) AS revenue
       FROM ORDER_ITEMS oi
       JOIN PRODUCTS pr ON oi.PRODUCT_ID = pr.PRODUCT_ID
       JOIN ORDERS o ON oi.ORDER_ID = o.ORDER_ID
       JOIN PAYMENTS pay ON o.ORDER_ID = pay.ORDER_ID
       WHERE pay.PAID_AT BETWEEN TO_DATE(:startDate,'YYYY-MM-DD') AND TO_DATE(:endDate,'YYYY-MM-DD') + 1
         AND pay.STATUS = 'COMPLETED'
       GROUP BY pr.CATEGORY
       ORDER BY revenue DESC`,
      { startDate, endDate }
    );
    return result.rows;
  },

  /**
   * Top-selling products
   */
  async getTopProducts(limit = 10) {
    const result = await execute(
      `SELECT pr.PRODUCT_ID, pr.NAME, pr.CATEGORY, pr.PRICE,
              SUM(oi.QUANTITY) AS units_sold,
              SUM(oi.QUANTITY * oi.UNIT_PRICE) AS revenue
       FROM ORDER_ITEMS oi
       JOIN PRODUCTS pr ON oi.PRODUCT_ID = pr.PRODUCT_ID
       GROUP BY pr.PRODUCT_ID, pr.NAME, pr.CATEGORY, pr.PRICE
       ORDER BY units_sold DESC
       FETCH FIRST :limit ROWS ONLY`,
      [limit]
    );
    return result.rows;
  },

  /**
   * Seller performance report using get_seller_rating PL/SQL function
   */
  async getSellerPerformance() {
    const result = await execute(
      `SELECT s.SELLER_ID, s.NAME, s.EMAIL,
              COUNT(DISTINCT p.PRODUCT_ID) AS product_count,
              COUNT(DISTINCT oi.ORDER_ID) AS total_orders,
              SUM(oi.QUANTITY * oi.UNIT_PRICE) AS total_revenue,
              get_seller_rating(s.SELLER_ID) AS rating
       FROM SELLERS s
       LEFT JOIN PRODUCTS p ON s.SELLER_ID = p.SELLER_ID
       LEFT JOIN ORDER_ITEMS oi ON p.PRODUCT_ID = oi.PRODUCT_ID
       GROUP BY s.SELLER_ID, s.NAME, s.EMAIL
       ORDER BY total_revenue DESC NULLS LAST`
    );
    return result.rows;
  },

  /**
   * Dashboard summary stats
   */
  async getDashboardStats() {
    const [totalRevenue, counts, recentOrders, lowStock] = await Promise.all([
      execute(`SELECT NVL(SUM(AMOUNT), 0) AS total FROM PAYMENTS WHERE STATUS='COMPLETED'`),
      execute(`SELECT
        (SELECT COUNT(*) FROM SELLERS) AS seller_count,
        (SELECT COUNT(*) FROM CUSTOMERS) AS customer_count,
        (SELECT COUNT(*) FROM PRODUCTS) AS product_count,
        (SELECT COUNT(*) FROM ORDERS) AS order_count,
        (SELECT COUNT(*) FROM ORDERS WHERE STATUS='PENDING') AS pending_orders,
        (SELECT COUNT(*) FROM DELIVERIES WHERE STATUS='IN_TRANSIT') AS active_deliveries
       FROM DUAL`),
      execute(`SELECT o.ORDER_ID, c.NAME AS customer_name, o.TOTAL_AMOUNT, o.STATUS, o.ORDER_DATE
               FROM ORDERS o JOIN CUSTOMERS c ON o.CUSTOMER_ID = c.CUSTOMER_ID
               ORDER BY o.ORDER_DATE DESC FETCH FIRST 5 ROWS ONLY`),
      execute(`SELECT PRODUCT_ID, NAME, STOCK_QTY, CATEGORY
               FROM PRODUCTS WHERE STOCK_QTY < 10 ORDER BY STOCK_QTY ASC FETCH FIRST 5 ROWS ONLY`),
    ]);

    return {
      totalRevenue: totalRevenue.rows[0]?.TOTAL || 0,
      ...counts.rows[0],
      recentOrders: recentOrders.rows,
      lowStockProducts: lowStock.rows,
    };
  },

  /**
   * Monthly revenue trend
   */
  async getMonthlyRevenue(year) {
    const result = await execute(
      `SELECT TO_CHAR(PAID_AT, 'MM') AS month_num,
              TO_CHAR(PAID_AT, 'Mon') AS month_name,
              NVL(SUM(AMOUNT), 0) AS revenue,
              COUNT(*) AS payment_count
       FROM PAYMENTS
       WHERE STATUS = 'COMPLETED'
         AND EXTRACT(YEAR FROM PAID_AT) = :year
       GROUP BY TO_CHAR(PAID_AT, 'MM'), TO_CHAR(PAID_AT, 'Mon')
       ORDER BY month_num`,
      [year]
    );
    return result.rows;
  },
};

module.exports = ReportService;
