from fastapi import FastAPI
from pydantic import BaseModel
from sklearn.ensemble import IsolationForest
from sklearn.linear_model import LinearRegression
import numpy as np
from typing import List, Optional

app = FastAPI(title='Expense ML Service')

class Tx(BaseModel):
    id: str
    amount: float
    category: str
    date: Optional[str] = ""
    description: Optional[str] = ""

class TxReq(BaseModel):
    transactions: List[Tx]

class Monthly(BaseModel):
    month: str
    total: float

class ForecastReq(BaseModel):
    monthly: List[Monthly]

@app.get('/health')
def health():
    return {'ok': True, 'service': 'ml-anomaly-detector'}

@app.post('/anomaly')
def anomaly(req: TxReq):
    tx = req.transactions
    n = len(tx)
    if n == 0:
        return {'results': []}

    if n < 2:
        return {
            'results': [
                {
                    'id': t.id,
                    'is_anomaly': False,
                    'score': 0.05,
                    'reason': f"First recorded transaction in {t.category}. Baseline is being established.",
                    'factors': ["Insufficient history to establish category baseline"],
                    'explanation': f"First recorded transaction in {t.category}."
                }
                for t in tx
            ]
        }

    # Group amounts by category
    by_cat = {}
    for t in tx:
        by_cat.setdefault(t.category, []).append(float(t.amount))

    all_amounts = [float(t.amount) for t in tx]
    global_mean = float(np.mean(all_amounts))
    global_median = float(np.median(all_amounts))
    global_std = float(np.std(all_amounts)) or 1.0

    # Optional IsolationForest training if dataset is large enough (>= 8)
    iso_scores = {}
    if n >= 8:
        try:
            # Build feature matrix:
            # 1: log(1 + amount)
            # 2: ratio to category median
            # 3: ratio to global median
            X = []
            for t in tx:
                cat_med = float(np.median(by_cat[t.category])) if by_cat.get(t.category) else global_median
                X.append([
                    np.log1p(float(t.amount)),
                    float(t.amount) / max(cat_med, 1.0),
                    float(t.amount) / max(global_median, 1.0)
                ])
            X = np.array(X, dtype=float)
            clf = IsolationForest(n_estimators=100, contamination=0.1, random_state=42)
            clf.fit(X)
            raw_scores = -clf.score_samples(X)  # Higher means more anomalous
            # Normalize scores between 0 and 1
            min_s, max_s = float(np.min(raw_scores)), float(np.max(raw_scores))
            range_s = max_s - min_s if max_s > min_s else 1.0
            for idx, t in enumerate(tx):
                iso_scores[t.id] = (raw_scores[idx] - min_s) / range_s
        except Exception:
            pass

    results = []
    for t in tx:
        amt = float(t.amount)
        cat = t.category
        cat_list = by_cat.get(cat, [])

        # Leave-one-out statistics for category
        other_cat = [a for a in cat_list if a != amt or cat_list.count(a) > 1]
        other_global = [a for a in all_amounts if a != amt or all_amounts.count(a) > 1]

        cat_mean = float(np.mean(other_cat)) if other_cat else amt
        cat_median = float(np.median(other_cat)) if other_cat else amt
        cat_std = float(np.std(other_cat)) if len(other_cat) > 1 else (cat_mean * 0.25 or 1.0)

        glob_mean = float(np.mean(other_global)) if other_global else global_mean
        glob_median = float(np.median(other_global)) if other_global else global_median
        glob_std = float(np.std(other_global)) if len(other_global) > 1 else global_std

        # Ratios
        cat_ratio = amt / max(cat_mean, 1.0)
        cat_med_ratio = amt / max(cat_median, 1.0)
        glob_ratio = amt / max(glob_mean, 1.0)
        glob_med_ratio = amt / max(glob_median, 1.0)

        is_anomaly = False
        factors = []
        score = 0.05

        # Check 1: Category Outlier Spike
        if len(other_cat) >= 1:
            if (cat_ratio >= 2.8 or cat_med_ratio >= 2.8) and (amt - cat_mean >= 500) and (amt > glob_median * 1.5):
                is_anomaly = True
                factors.append(f"Amount is {cat_ratio:.1f}x higher than your {cat} average of ₹{cat_mean:,.0f}")
                factors.append("Significantly above recent category spending pattern")
                if amt > glob_mean * 2.0:
                    factors.append(f"Substantially higher than typical overall expense of ₹{glob_median:,.0f}")
                # Score formula: 15x gives ~0.92
                score = min(0.98, max(0.72, 0.70 + min(0.25, (cat_ratio - 2.8) * 0.018)))

        # Check 2: Global Outlier Spike (even if category has only 1 transaction)
        if not is_anomaly:
            if (glob_ratio >= 3.5 or glob_med_ratio >= 4.0) and (amt - glob_mean >= 1000):
                is_anomaly = True
                factors.append(f"Transaction is {glob_ratio:.1f}x higher than your overall average spending of ₹{glob_mean:,.0f}")
                factors.append("Unusual spike compared with overall spending history")
                score = min(0.98, max(0.75, 0.72 + min(0.24, (glob_ratio - 3.5) * 0.015)))

        # Check 3: Isolation Forest reinforcement if available
        if t.id in iso_scores:
            iso_s = iso_scores[t.id]
            if iso_s >= 0.75 and amt > glob_median * 2.0:
                is_anomaly = True
                if "Flagged by Isolation Forest algorithm as high dimensional outlier" not in factors:
                    factors.append("Identified as statistical outlier by Isolation Forest model")
                score = max(score, round(iso_s, 2))

        if is_anomaly:
            score = round(score, 2)
            reason = f"This {cat} expense is much higher than your usual {cat} spending."
            explanation = reason
        else:
            # Baseline normal score
            score = round(min(0.25, max(0.02, amt / max(glob_mean * 8.0, 1.0))), 2)
            reason = f"This {cat} expense is within your normal spending range."
            explanation = f"₹{amt:,.0f} is within normal spending pattern for {cat}."

        results.append({
            'id': t.id,
            'is_anomaly': is_anomaly,
            'score': score,
            'reason': reason,
            'factors': factors,
            'explanation': explanation
        })

    return {'results': results}

@app.post('/forecast')
def forecast(req: ForecastReq):
    rows = sorted(req.monthly, key=lambda x: x.month)
    if len(rows) < 2:
        base = rows[-1].total if rows else 0
        return {
            'forecast': base,
            'trend': 'stable',
            'confidence': 0.25,
            'next_month': base,
            'history': [r.model_dump() for r in rows]
        }
    y = np.array([r.total for r in rows], dtype=float)
    X = np.arange(len(y)).reshape(-1, 1)
    model = LinearRegression().fit(X, y)
    nxt = float(model.predict([[len(y)]])[0])
    slope = float(model.coef_[0])
    r2 = float(model.score(X, y)) if len(y) > 2 else 0.5
    return {
        'forecast': round(nxt, 2),
        'next_month': round(nxt, 2),
        'trend': 'increasing' if slope > 0.01 else 'decreasing' if slope < -0.01 else 'stable',
        'confidence': round(max(0, min(1, r2)), 2),
        'history': [r.model_dump() for r in rows]
    }
