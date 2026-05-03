const express = require('express');
const router = express.Router();
const { query } = require('../db');
const { getRedisClient } = require('../utils/redis');

router.get('/', async (req, res) => {
  const startTime = Date.now();
  const checks = {};

  // PostgreSQL health
  try {
    await query('SELECT 1');
    checks.database = { status: 'healthy', latency_ms: Date.now() - startTime };
  } catch {
    checks.database = { status: 'unhealthy', error: 'Connection failed' };
  }

  // Redis health
  try {
    const redis = getRedisClient();
    const redisStart = Date.now();
    await redis.ping();
    checks.redis = { status: 'healthy', latency_ms: Date.now() - redisStart };
  } catch {
    checks.redis = { status: 'unhealthy', error: 'Connection failed' };
  }

  const allHealthy = Object.values(checks).every((c) => c.status === 'healthy');
  const statusCode = allHealthy ? 200 : 503;

  res.status(statusCode).json({
    status: allHealthy ? 'healthy' : 'degraded',
    version: process.env.APP_VERSION || '1.0.0',
    environment: process.env.NODE_ENV || 'development',
    uptime_seconds: Math.floor(process.uptime()),
    timestamp: new Date().toISOString(),
    checks,
  });
});

module.exports = router;
