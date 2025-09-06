const express = require('express');
const router = express.Router();

// @route   GET /api/v1/health
// @desc    Health check endpoint
// @access  Public
router.get('/health', (req, res) => {
  const uptime = process.uptime();
  const timestamp = new Date().toISOString();

  res.status(200).json({
    status: 'ok',
    uptime: `${Math.floor(uptime)}s`,
    timestamp,
    environment: process.env.NODE_ENV || 'development',
  });
});

module.exports = router;
