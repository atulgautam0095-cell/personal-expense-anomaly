import Expense from '../models/Expense.js';
import Notification from '../models/Notification.js';
import { detectAnomalies } from './ml.js';

export async function runAnomalyAnalysis(userId) {
  const expenses = await Expense.find({ user: userId }).sort({ date: 1 });
  console.log(`[ANOMALY] Transactions received: ${expenses.length}`);

  if (!expenses || expenses.length === 0) {
    return {
      totalAnalyzed: 0,
      anomaliesDetected: 0,
      normalCount: 0,
      anomalyRate: '0%',
      anomalies: [],
    };
  }

  const transactions = expenses.map((x) => ({
    id: String(x._id),
    amount: x.amount,
    category: x.category,
    date: x.date ? new Date(x.date).toISOString().slice(0, 10) : '',
    description: x.description || '',
  }));

  const ml = await detectAnomalies(transactions);
  const resultMap = new Map((ml.results || []).map((r) => [String(r.id), r]));

  const bulkOps = [];
  let anomaliesDetected = 0;
  const newNotifications = [];

  for (const exp of expenses) {
    const res = resultMap.get(String(exp._id));
    if (res) {
      const wasAnomaly = exp.isAnomaly;
      const isAnomaly = Boolean(res.is_anomaly);
      const anomalyScore = typeof res.score === 'number' ? res.score : 0;
      const anomalyReason = res.reason || res.explanation || '';
      const anomalyExplanation = res.explanation || res.reason || '';
      const anomalyFactors = Array.isArray(res.factors) ? res.factors : [];

      if (isAnomaly) {
        anomaliesDetected++;
        if (!wasAnomaly) {
          newNotifications.push({
            user: userId,
            type: 'anomaly',
            message: `Unusual expense detected: ₹${exp.amount.toLocaleString()} in ${exp.category}. ${anomalyReason}`,
          });
        }
      }

      bulkOps.push({
        updateOne: {
          filter: { _id: exp._id },
          update: {
            $set: {
              isAnomaly,
              anomalyScore,
              anomalyReason,
              anomalyExplanation,
              anomalyFactors,
            },
          },
        },
      });
    }
  }

  if (bulkOps.length > 0) {
    await Expense.bulkWrite(bulkOps);
  }

  console.log(`[ANOMALY] Anomalies detected: ${anomaliesDetected}`);
  console.log('[ANOMALY] Database updated');

  if (newNotifications.length > 0) {
    try {
      await Notification.insertMany(newNotifications);
    } catch (e) {
      console.warn('Failed to insert anomaly notification:', e.message);
    }
  }

  const updatedExpenses = await Expense.find({ user: userId }).sort({ date: -1 });
  const anomalies = updatedExpenses.filter((e) => e.isAnomaly);
  const totalAnalyzed = updatedExpenses.length;
  const normalCount = totalAnalyzed - anomalies.length;
  const anomalyRate = totalAnalyzed > 0 ? `${Math.round((anomalies.length / totalAnalyzed) * 100)}%` : '0%';

  return {
    totalAnalyzed,
    anomaliesDetected: anomalies.length,
    normalCount,
    anomalyRate,
    anomalies,
  };
}
