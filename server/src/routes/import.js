import { Router } from 'express';
import multer from 'multer';
import { auth } from '../middleware/auth.js';
import Expense from '../models/Expense.js';
import { runAnomalyAnalysis } from '../services/anomalyService.js';

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 2 * 1024 * 1024 },
});

const r = Router();
r.use(auth);

r.post('/csv', upload.single('file'), async (req, res) => {
  try {
    const text = req.file?.buffer.toString('utf8') || '';
    const lines = text.split(/\r?\n/).filter(Boolean);
    if (lines.length < 2) {
      return res.status(400).json({ message: 'CSV file is empty or invalid.' });
    }

    const headers = lines.shift().split(',').map((x) => x.trim().toLowerCase());
    const rows = lines.map((line) => {
      const v = line.split(',');
      return Object.fromEntries(headers.map((h, i) => [h, (v[i] || '').trim()]));
    });

    const docs = rows
      .filter((x) => x.amount && !isNaN(Number(x.amount)))
      .map((x) => ({
        user: req.user._id,
        category: x.category || 'Other',
        amount: Number(x.amount),
        date: new Date(x.date || Date.now()),
        description: x.description || '',
        paymentMethod: x.paymentmethod || x.payment_method || 'CSV Import',
      }));

    if (docs.length > 0) {
      await Expense.insertMany(docs);
      try {
        await runAnomalyAnalysis(req.user._id);
      } catch (analysisErr) {
        console.warn('Anomaly analysis post-CSV-import failed:', analysisErr.message);
      }
    }

    res.json({ imported: docs.length });
  } catch (e) {
    res.status(400).json({ message: e.message });
  }
});

export default r;
