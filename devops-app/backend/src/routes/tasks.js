const express = require('express');
const router = express.Router();
const Joi = require('joi');
const { query } = require('../db');
const { getCache, setCache, deleteCachePattern } = require('../utils/redis');

// ─── Validation Schemas ────────────────────────────────────────────────────
const taskSchema = Joi.object({
  title: Joi.string().min(1).max(255).required(),
  description: Joi.string().max(2000).allow('', null),
  status: Joi.string().valid('todo', 'in_progress', 'review', 'done').default('todo'),
  priority: Joi.string().valid('low', 'medium', 'high', 'critical').default('medium'),
  tags: Joi.array().items(Joi.string()).default([]),
  due_date: Joi.date().iso().allow(null),
});

const updateSchema = taskSchema.fork(['title'], (field) => field.optional());

// ─── GET /api/tasks ────────────────────────────────────────────────────────
router.get('/', async (req, res) => {
  try {
    const { status, priority, search } = req.query;
    const cacheKey = `tasks:${status || 'all'}:${priority || 'all'}:${search || ''}`;

    // Try cache first
    const cached = await getCache(cacheKey);
    if (cached) {
      return res.json({ data: cached, cached: true });
    }

    let queryText = `
      SELECT t.*, 
        u.name as assignee_name, u.avatar_color as assignee_color
      FROM tasks t
      LEFT JOIN users u ON t.assignee_id = u.id
      WHERE 1=1
    `;
    const params = [];
    let paramIndex = 1;

    if (status) {
      queryText += ` AND t.status = $${paramIndex++}`;
      params.push(status);
    }
    if (priority) {
      queryText += ` AND t.priority = $${paramIndex++}`;
      params.push(priority);
    }
    if (search) {
      queryText += ` AND (t.title ILIKE $${paramIndex} OR t.description ILIKE $${paramIndex++})`;
      params.push(`%${search}%`);
    }

    queryText += ` ORDER BY 
      CASE t.priority 
        WHEN 'critical' THEN 1 WHEN 'high' THEN 2 
        WHEN 'medium' THEN 3 WHEN 'low' THEN 4 
      END, t.created_at DESC`;

    const result = await query(queryText, params);
    await setCache(cacheKey, result.rows, 60); // Cache for 60s

    res.json({ data: result.rows, cached: false });
  } catch (err) {
    console.error('GET /tasks error:', err);
    res.status(500).json({ error: 'Failed to fetch tasks' });
  }
});

// ─── GET /api/tasks/stats ──────────────────────────────────────────────────
router.get('/stats', async (req, res) => {
  try {
    const cached = await getCache('tasks:stats');
    if (cached) return res.json(cached);

    const result = await query(`
      SELECT 
        COUNT(*) FILTER (WHERE status = 'todo') as todo,
        COUNT(*) FILTER (WHERE status = 'in_progress') as in_progress,
        COUNT(*) FILTER (WHERE status = 'review') as review,
        COUNT(*) FILTER (WHERE status = 'done') as done,
        COUNT(*) FILTER (WHERE priority = 'critical') as critical,
        COUNT(*) FILTER (WHERE priority = 'high') as high,
        COUNT(*) as total,
        COUNT(*) FILTER (WHERE created_at > NOW() - INTERVAL '7 days') as created_this_week
      FROM tasks
    `);

    const stats = result.rows[0];
    await setCache('tasks:stats', stats, 30);
    res.json(stats);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch stats' });
  }
});

// ─── GET /api/tasks/:id ────────────────────────────────────────────────────
router.get('/:id', async (req, res) => {
  try {
    const result = await query(
      `SELECT t.*, u.name as assignee_name 
       FROM tasks t LEFT JOIN users u ON t.assignee_id = u.id
       WHERE t.id = $1`,
      [req.params.id]
    );
    if (!result.rows.length) {
      return res.status(404).json({ error: 'Task not found' });
    }
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch task' });
  }
});

// ─── POST /api/tasks ───────────────────────────────────────────────────────
router.post('/', async (req, res) => {
  const { error, value } = taskSchema.validate(req.body);
  if (error) return res.status(400).json({ error: error.details[0].message });

  try {
    const result = await query(
      `INSERT INTO tasks (title, description, status, priority, tags, due_date)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
      [value.title, value.description, value.status, value.priority, value.tags, value.due_date]
    );
    await deleteCachePattern('tasks:*');
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Failed to create task' });
  }
});

// ─── PUT /api/tasks/:id ────────────────────────────────────────────────────
router.put('/:id', async (req, res) => {
  const { error, value } = updateSchema.validate(req.body);
  if (error) return res.status(400).json({ error: error.details[0].message });

  try {
    const fields = Object.keys(value).map((k, i) => `${k} = $${i + 2}`).join(', ');
    const vals = Object.values(value);

    const result = await query(
      `UPDATE tasks SET ${fields}, updated_at = NOW() WHERE id = $1 RETURNING *`,
      [req.params.id, ...vals]
    );
    if (!result.rows.length) return res.status(404).json({ error: 'Task not found' });
    await deleteCachePattern('tasks:*');
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Failed to update task' });
  }
});

// ─── PATCH /api/tasks/:id/status ──────────────────────────────────────────
router.patch('/:id/status', async (req, res) => {
  const { status } = req.body;
  const validStatuses = ['todo', 'in_progress', 'review', 'done'];
  if (!validStatuses.includes(status)) {
    return res.status(400).json({ error: 'Invalid status' });
  }
  try {
    const result = await query(
      `UPDATE tasks SET status = $2, updated_at = NOW() WHERE id = $1 RETURNING *`,
      [req.params.id, status]
    );
    if (!result.rows.length) return res.status(404).json({ error: 'Task not found' });
    await deleteCachePattern('tasks:*');
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Failed to update status' });
  }
});

// ─── DELETE /api/tasks/:id ─────────────────────────────────────────────────
router.delete('/:id', async (req, res) => {
  try {
    const result = await query(
      `DELETE FROM tasks WHERE id = $1 RETURNING id`,
      [req.params.id]
    );
    if (!result.rows.length) return res.status(404).json({ error: 'Task not found' });
    await deleteCachePattern('tasks:*');
    res.json({ message: 'Task deleted', id: result.rows[0].id });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete task' });
  }
});

module.exports = router;
