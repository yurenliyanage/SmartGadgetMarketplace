const oracledb = require('oracledb');

// Use thin mode (no Oracle Client needed)
oracledb.initOracleClient = undefined;

let pool;

const dbConfig = {
  user: process.env.DB_USER || 'system',
  password: process.env.DB_PASSWORD || '287419',
  connectString: process.env.DB_CONNECTION_STRING || 'localhost:1521/xe',
  poolMin: 2,
  poolMax: 10,
  poolIncrement: 1,
  poolTimeout: 60,
};

/**
 * Initialize the Oracle connection pool
 */
async function initPool() {
  try {
    // Use thin mode (pure JS, no Oracle Client required)
    oracledb.thin = true;
    pool = await oracledb.createPool(dbConfig);
    console.log('Oracle connection pool created successfully');
    return pool;
  } catch (err) {
    console.error('Error creating Oracle connection pool:', err);
    throw err;
  }
}

/**
 * Get a connection from the pool
 */
async function getConnection() {
  if (!pool) {
    throw new Error('Connection pool not initialized. Call initPool() first.');
  }
  return await pool.getConnection();
}

/**
 * Execute a SQL query and return results
 */
async function execute(sql, binds = [], opts = {}) {
  let connection;
  try {
    connection = await getConnection();
    const defaultOpts = {
      outFormat: oracledb.OUT_FORMAT_OBJECT,
      autoCommit: true,
      ...opts,
    };
    const result = await connection.execute(sql, binds, defaultOpts);
    return result;
  } catch (err) {
    throw err;
  } finally {
    if (connection) {
      try {
        await connection.close();
      } catch (closeErr) {
        console.error('Error closing connection:', closeErr);
      }
    }
  }
}

/**
 * Execute within a transaction (manual commit/rollback)
 */
async function executeTransaction(callback) {
  let connection;
  try {
    connection = await getConnection();
    const result = await callback(connection);
    await connection.commit();
    return result;
  } catch (err) {
    if (connection) {
      try {
        await connection.rollback();
      } catch (rollbackErr) {
        console.error('Rollback error:', rollbackErr);
      }
    }
    throw err;
  } finally {
    if (connection) {
      try {
        await connection.close();
      } catch (closeErr) {
        console.error('Error closing connection:', closeErr);
      }
    }
  }
}

/**
 * Close the connection pool
 */
async function closePool() {
  if (pool) {
    try {
      await pool.close(10);
      console.log('Oracle connection pool closed');
    } catch (err) {
      console.error('Error closing pool:', err);
    }
  }
}

module.exports = { initPool, getConnection, execute, executeTransaction, closePool };
