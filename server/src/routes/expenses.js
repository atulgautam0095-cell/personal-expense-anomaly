import { Router } from 'express';
import Expense from '../models/Expense.js';
import { auth } from '../middleware/auth.js';
import { runAnomalyAnalysis } from '../services/anomalyService.js';

const r = Router();
r.use(auth);

// GET /api/expenses - List user expenses
r.get('/', async (req, res) => {
  try {
    const q = { user: req.user._id };
    if (req.query.category) q.category = req.query.category;
    const rows = await Expense.find(q).sort({ date: -1 });
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/expenses - Create expense and trigger anomaly re-analysis
r.post('/', async (req, res) => {
  try {
    const e = await Expense.create({
      ...req.body,
      user: req.user._id,
      date: new Date(req.body.date || Date.now()),
    });

    try {
      await runAnomalyAnalysis(req.user._id);
    } catch (analysisErr) {
      console.warn('Anomaly analysis post-create failed:', analysisErr.message);
    }

    const updated = await Expense.findById(e._id);
    res.status(201).json(updated || e);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// PUT /api/expenses/:id - Update expense and trigger anomaly re-analysis
r.put('/:id', async (req, res) => {
  try {
    const updateData = { ...req.body };
    if (updateData.date) {
      updateData.date = new Date(updateData.date);
    }
    const e = await Expense.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      updateData,
      { new: true }
    );
    if (!e) return res.status(404).json({ message: 'Expense not found' });

    try {
      await runAnomalyAnalysis(req.user._id);
    } catch (analysisErr) {
      console.warn('Anomaly analysis post-update failed:', analysisErr.message);
    }

    const updated = await Expense.findById(e._id);
    res.json(updated || e);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// DELETE /api/expenses/:id - Delete expense and trigger anomaly re-analysis
r.delete('/:id', async (req, res) => {
  try {
    const e = await Expense.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!e) return res.status(404).json({ message: 'Expense not found' });

    try {
      await runAnomalyAnalysis(req.user._id);
    } catch (analysisErr) {
      console.warn('Anomaly analysis post-delete failed:', analysisErr.message);
    }

    res.json({ message: 'Deleted' });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// POST /api/expenses/scan - Mock receipt scan
r.post('/scan', async (req, res) =>
  res.json({
    message: 'Receipt received. Review the extracted fields before saving.',
    extracted: {
      amount: '',
      date: new Date().toISOString().slice(0, 10),
      category: 'Other',
      description: 'Receipt transaction',
    },
    confidence: 0.78,
  })
);

export default r;
