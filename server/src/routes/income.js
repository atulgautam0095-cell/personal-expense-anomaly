import { Router } from 'express';
import Income from '../models/Income.js';
import { auth } from '../middleware/auth.js';

const r = Router();
r.use(auth);

r.get('/', async (req, res) => {
  const rows = await Income.find({ user: req.user._id }).sort({ date: -1 });
  res.json(rows);
});

r.post('/', async (req, res) => {
  try {
    const doc = await Income.create({
      ...req.body,
      user: req.user._id,
      date: new Date(req.body.date),
    });
    res.status(201).json(doc);
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

r.put('/:id', async (req, res) => {
  const doc = await Income.findOneAndUpdate(
    { _id: req.params.id, user: req.user._id },
    req.body,
    { new: true }
  );
  if (!doc) return res.status(404).json({ success: false, message: 'Income record not found' });
  res.json(doc);
});

r.delete('/:id', async (req, res) => {
  const doc = await Income.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!doc) return res.status(404).json({ success: false, message: 'Income record not found' });
  res.json({ message: 'Deleted' });
});

export default r;
