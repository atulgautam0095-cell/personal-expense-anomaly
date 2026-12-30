const base = () => process.env.ML_SERVICE_URL || 'http://localhost:8000';

export async function detectAnomalies(transactions) {
  if (!transactions || transactions.length === 0) {
    return { results: [] };
  }

  console.log('[ANOMALY] ML service called');
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 4000);
    const r = await fetch(`${base()}/anomaly`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ transactions }),
      signal: controller.signal,
    });
    clearTimeout(timeout);
    if (!r.ok) throw new Error(`ML service returned status ${r.status}`);
    const data = await r.json();
    console.log('[ANOMALY] ML response received');
    return data;
  } catch (err) {
    console.warn('ML anomaly service unavailable, using statistical fallback:', err.message);
    const n = transactions.length;

    if (n < 2) {
      return {
        results: transactions.map((t) => ({
          id: t.id,
          is_anomaly: false,
          score: 0.05,
          reason: `First recorded transaction in ${t.category}. Baseline is being established.`,
          factors: ['Insufficient history to establish category baseline'],
          explanation: `First recorded transaction in ${t.category}.`,
        })),
      };
    }

    const byCat = {};
    for (const t of transactions) {
      const cat = t.category || 'Other';
      if (!byCat[cat]) byCat[cat] = [];
      byCat[cat].push(Number(t.amount));
    }

    const allAmounts = transactions.map((t) => Number(t.amount));
    const mean = (arr) => (arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : 0);
    const median = (arr) => {
      if (!arr.length) return 0;
      const s = [...arr].sort((a, b) => a - b);
      const mid = Math.floor(s.length / 2);
      return s.length % 2 !== 0 ? s[mid] : (s[mid - 1] + s[mid]) / 2;
    };

    const globalMean = mean(allAmounts);
    const globalMedian = median(allAmounts);

    const results = transactions.map((t) => {
      const amt = Number(t.amount);
      const cat = t.category || 'Other';
      const catList = byCat[cat] || [];

      // Leave-one-out
      let foundAmt = false;
      const otherCat = catList.filter((a) => {
        if (!foundAmt && a === amt) {
          foundAmt = true;
          return false;
        }
        return true;
      });

      let foundGlob = false;
      const otherGlobal = allAmounts.filter((a) => {
        if (!foundGlob && a === amt) {
          foundGlob = true;
          return false;
        }
        return true;
      });

      const catMean = otherCat.length ? mean(otherCat) : amt;
      const catMedian = otherCat.length ? median(otherCat) : amt;
      const globMean = otherGlobal.length ? mean(otherGlobal) : globalMean;
      const globMedian = otherGlobal.length ? median(otherGlobal) : globalMedian;

      const catRatio = amt / Math.max(catMean, 1);
      const catMedRatio = amt / Math.max(catMedian, 1);
      const globRatio = amt / Math.max(globMean, 1);
      const globMedRatio = amt / Math.max(globMedian, 1);

      let isAnomaly = false;
      const factors = [];
      let score = 0.05;

      // Check 1: Category surge
      if (otherCat.length >= 1) {
        if ((catRatio >= 2.8 || catMedRatio >= 2.8) && (amt - catMean >= 500) && (amt > globMedian * 1.5)) {
          isAnomaly = true;
          factors.push(`Amount is ${catRatio.toFixed(1)}x higher than your ${cat} average of ₹${Math.round(catMean).toLocaleString()}`);
          factors.push('Significantly above recent category spending pattern');
          if (amt > globMean * 2.0) {
            factors.push(`Substantially higher than typical overall expense of ₹${Math.round(globMedian).toLocaleString()}`);
          }
          score = Math.min(0.98, Math.max(0.72, 0.70 + Math.min(0.25, (catRatio - 2.8) * 0.018)));
        }
      }

      // Check 2: Global surge
      if (!isAnomaly) {
        if ((globRatio >= 3.5 || globMedRatio >= 4.0) && (amt - globMean >= 1000)) {
          isAnomaly = true;
          factors.push(`Transaction is ${globRatio.toFixed(1)}x higher than your overall average spending of ₹${Math.round(globMean).toLocaleString()}`);
          factors.push('Unusual spike compared with overall spending history');
          score = Math.min(0.98, Math.max(0.75, 0.72 + Math.min(0.24, (globRatio - 3.5) * 0.015)));
        }
      }

      let reason = '';
      let explanation = '';
      if (isAnomaly) {
        score = Math.round(score * 100) / 100;
        reason = `This ${cat} expense is much higher than your usual ${cat} spending.`;
        explanation = reason;
      } else {
        score = Math.round(Math.min(0.25, Math.max(0.02, amt / Math.max(globMean * 8.0, 1.0))) * 100) / 100;
        reason = `This ${cat} expense is within your normal spending range.`;
        explanation = `₹${amt.toLocaleString()} is within normal spending pattern for ${cat}.`;
      }

      return {
        id: t.id,
        is_anomaly: isAnomaly,
        score,
        reason,
        factors,
        explanation,
      };
    });

    console.log('[ANOMALY] ML response received');
    return { results };
  }
}

export async function forecast(monthly) {
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 4000);
    const r = await fetch(`${base()}/forecast`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ monthly }),
      signal: controller.signal,
    });
    clearTimeout(timeout);
    if (!r.ok) throw new Error(`Forecast service returned status ${r.status}`);
    return await r.json();
  } catch (err) {
    console.warn('Forecast ML service unavailable, using trend projection fallback:', err.message);
    const rows = [...monthly].sort((a, b) => a.month.localeCompare(b.month));
    if (rows.length < 2) {
      const baseVal = rows.length ? rows[rows.length - 1].total : 0;
      return {
        forecast: baseVal,
        trend: 'stable',
        confidence: 0.25,
        next_month: baseVal,
        history: rows,
      };
    }
    const last = rows[rows.length - 1].total;
    const prev = rows[rows.length - 2].total;
    const diff = last - prev;
    const projection = Math.max(0, Math.round(last + diff * 0.5));
    return {
      forecast: projection,
      next_month: projection,
      trend: diff > 500 ? 'increasing' : diff < -500 ? 'decreasing' : 'stable',
      confidence: 0.65,
      history: rows,
    };
  }
}
