const express = require('express');
const router = express.Router();
const ActivityLog = require('../models/ActivityLog.model');
const authMiddleware = require('../middleware/auth');

router.get('/', authMiddleware, async (req, res, next) => {
  try {
    // Get recent 100 activity logs
    const logs = await ActivityLog.find().sort({ timestamp: -1 }).limit(100);
    res.status(200).json({ status: 'success', data: logs });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
