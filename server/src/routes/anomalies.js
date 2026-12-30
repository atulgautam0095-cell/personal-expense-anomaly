import { Router } from 'express';
import { auth } from '../middleware/auth.js';
import { runAnomalyAnalysis } from '../services/anomalyService.js';

const r = Router();
r.use(auth);

// GET /api/anomalies - Returns summary stats & detected anomalies
r.get('/', async (req, res) => {
  try {
    const data = await runAnomalyAnalysis(req.user._id);
    res.json({
      success: true,
      ...data,
    });
  } catch (err) {
    console.error('Failed to get anomalies:', err);
    res.status(500).json({ success: false, message: 'Anomaly analysis is currently unavailable.' });
  }
});

// POST /api/anomalies/analyze - Re-analyze on demand
r.post('/analyze', async (req, res) => {
  try {
    const data = await runAnomalyAnalysis(req.user._id);
    res.json({
      success: true,
      message: 'Anomaly re-analysis complete',
      ...data,
    });
  } catch (err) {
    console.error('Failed to re-analyze anomalies:', err);
    res.status(500).json({ success: false, message: 'Anomaly analysis is currently unavailable.' });
  }
});

export default r;
