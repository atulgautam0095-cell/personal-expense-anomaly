import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import mongoose from 'mongoose';

import { connectDB } from './db.js';
import auth from './routes/auth.js';
import expenses from './routes/expenses.js';
import income from './routes/income.js';
import budgets from './routes/budgets.js';
import goals from './routes/goals.js';
import dashboard from './routes/dashboard.js';
import notifications from './routes/notifications.js';
import reports from './routes/reports.js';
import admin from './routes/admin.js';
import imports from './routes/import.js';
import anomalies from './routes/anomalies.js';

const app = express();

// Security and middleware
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173' }));
app.use(express.json({ limit: '2mb' }));
app.use(rateLimit({ windowMs: 15 * 60 * 1000, max: 1000 }));

// Health endpoint reflecting live database state without exposing credentials
app.get('/api/health', (req, res) => {
  const isConnected = mongoose.connection.readyState === 1;
  res.status(isConnected ? 200 : 503).json({
    success: isConnected,
    server: 'ok',
    database: isConnected ? 'connected' : 'disconnected',
  });
});

// Mounted API routes
app.use('/api/auth', auth);
app.use('/api/expenses', expenses);
app.use('/api/income', income);
app.use('/api/budgets', budgets);
app.use('/api/goals', goals);
app.use('/api/dashboard', dashboard);
app.use('/api/notifications', notifications);
app.use('/api/reports', reports);
app.use('/api/admin', admin);
app.use('/api/import', imports);
app.use('/api/anomalies', anomalies);

// Central error handling middleware
app.use((err, req, res, next) => {
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map((val) => val.message);
    return res.status(400).json({ success: false, message: messages.join(', ') });
  }

  if (err.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0] || 'Field';
    return res.status(409).json({ success: false, message: `${field} is already registered` });
  }

  if (err.name === 'CastError') {
    return res.status(400).json({ success: false, message: `Invalid ID format for ${err.path}` });
  }

  console.error('Unhandled server error:', err.message);
  res.status(500).json({ success: false, message: 'Internal server error' });
});

const PORT = process.env.PORT || 5000;

// Strict startup order: connect MongoDB first, then start listening
async function startServer() {
  await connectDB();
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer().catch((e) => {
  console.error('Server startup aborted:', e.message);
  process.exit(1);
});
