const express = require('express');
require('dotenv').config();

const app = express();

// ── Middleware ──────────────────────────────────────────────
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ── Logger middleware (simple) ──────────────────────────────
app.use((req, res, next) => {
  const ts = new Date().toISOString();
  console.log(`[${ts}] ${req.method} ${req.url}`);
  next();
});

// ── Routes ─────────────────────────────────────────────────

// GET / — Hello World
app.get('/', (req, res) => {
  res.status(200).json({
    message: 'Hello World',
    app: process.env.APP_NAME || 'aws-nodejs-backend',
    version: '1.0.0',
  });
});

// GET /health — Health check (dùng cho ECS / ALB health check)
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'ok',
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
  });
});

// GET /info — App info
app.get('/info', (req, res) => {
  res.status(200).json({
    name: process.env.APP_NAME || 'aws-nodejs-backend',
    environment: process.env.NODE_ENV || 'development',
    node: process.version,
    pid: process.pid,
  });
});

// GET /users — Danh sách user giả (demo)
app.get('/users', (req, res) => {
  const users = [
    { id: 1, name: 'Alice Nguyen', email: 'alice@example.com', role: 'admin' },
    { id: 2, name: 'Bob Tran',     email: 'bob@example.com',   role: 'user'  },
    { id: 3, name: 'Carol Le',     email: 'carol@example.com', role: 'user'  },
  ];
  res.status(200).json({ success: true, count: users.length, data: users });
});

// GET /users/:id — Lấy user theo ID
app.get('/users/:id', (req, res) => {
  const id = parseInt(req.params.id, 10);
  const users = [
    { id: 1, name: 'Alice Nguyen', email: 'alice@example.com', role: 'admin' },
    { id: 2, name: 'Bob Tran',     email: 'bob@example.com',   role: 'user'  },
    { id: 3, name: 'Carol Le',     email: 'carol@example.com', role: 'user'  },
  ];
  const user = users.find((u) => u.id === id);
  if (!user) {
    return res.status(404).json({ success: false, message: `User ${id} not found` });
  }
  res.status(200).json({ success: true, data: user });
});

// POST /echo — Trả lại body nhận được
app.post('/echo', (req, res) => {
  res.status(200).json({
    success: true,
    received: req.body,
    timestamp: new Date().toISOString(),
  });
});

// ── 404 handler ─────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Route not found' });
});

// ── Error handler ────────────────────────────────────────────
app.use((err, req, res, _next) => {
  console.error(err.stack);
  res.status(500).json({ success: false, message: 'Internal Server Error' });
});

module.exports = app;
