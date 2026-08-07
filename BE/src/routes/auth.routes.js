const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const ActivityLog = require('../models/ActivityLog.model');

router.post('/login', async (req, res, next) => {
  try {
    const { username, password } = req.body;
    
    // Hardcoded admin login requirement
    if (username === 'admin' && password === 'adminpassword') {
      const token = jwt.sign({ username: 'admin', role: 'administrator' }, process.env.JWT_SECRET || 'supersecretkey', { expiresIn: '24h' });
      
      // Log login event
      await ActivityLog.create({
        action: 'LOGIN',
        user: username,
        details: { ip: req.ip, userAgent: req.get('User-Agent') }
      });

      return res.status(200).json({ status: 'success', token, user: { username: 'admin' } });
    }

    return res.status(401).json({ status: 'error', message: 'Invalid credentials' });
  } catch (error) {
    next(error);
  }
});

router.post('/logout', async (req, res, next) => {
  try {
    const { username } = req.body;
    await ActivityLog.create({
      action: 'LOGOUT',
      user: username || 'admin',
      details: { ip: req.ip }
    });
    res.status(200).json({ status: 'success', message: 'Logged out successfully' });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
