require('dotenv').config();
const app = require('./src/app');

const PORT = process.env.PORT || 5000;

const { initPool } = require('./src/config/db');

(async () => {
  try {
    await initPool();
    console.log('✅ Oracle DB connection pool established');

    app.listen(PORT, () => {
      console.log(`🚀 Smart Gadget Marketplace API running on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('❌ Failed to start server:', err.message);
    process.exit(1);
  }
})();
