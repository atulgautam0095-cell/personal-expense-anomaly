import React, { useEffect, useState, useCallback } from 'react';
import api from '../lib/api';
import { Page, Card, SafeChart, money } from '../components/UI';
import { PageLoader, ErrorState } from '../components/Loaders';
import { ShieldCheck, HeartPulse, TrendingUp, AlertCircle } from 'lucide-react';

export function FinancialHealth() {
  const [forecastData, setForecastData] = useState(null);
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadHealthData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [fRes, dRes] = await Promise.all([
        api.get('/dashboard/forecast').catch(() => ({ data: null })),
        api.get('/dashboard').catch(() => ({ data: null })),
      ]);
      setForecastData(fRes.data);
      setDashboardData(dRes.data);
    } catch (err) {
      console.error('Failed to load financial health:', err);
      setError(err.response?.data?.message || 'Could not fetch health analytics.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    loadHealthData().catch(() => {});
    return () => {
      active = false;
    };
  }, [loadHealthData]);

  if (loading) {
    return (
      <Page title="Financial Health & Forecast" subtitle="Predictive forecasting and financial resilience scoring.">
        <PageLoader text="Simulating forward-looking cash flow and health metrics…" />
      </Page>
    );
  }

  if (error && !forecastData && !dashboardData) {
    return (
      <Page title="Financial Health & Forecast" subtitle="Predictive forecasting and financial resilience scoring.">
        <ErrorState message={error} onRetry={loadHealthData} />
      </Page>
    );
  }

  const healthScore = dashboardData?.health ?? 85;
  const history = Array.isArray(forecastData?.history)
    ? forecastData.history.map((x) => ({ month: x.month, expense: x.total }))
    : [];

  return (
    <Page
      title="Financial Health & Forecast"
      subtitle="A forward-looking view based on time-series analysis and personal spending discipline."
    >
      <div className="stats" style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}>
        <div className="stat">
          <div className="stat-icon">
            <HeartPulse size={20} />
          </div>
          <div>
            <span>Health Score</span>
            <strong style={{ color: healthScore >= 75 ? '#7cf2b4' : healthScore >= 50 ? '#fbc02d' : '#ff7d5c' }}>
              {healthScore}/100
            </strong>
            <small>{healthScore >= 75 ? 'Optimal financial stability' : 'Review outlier categories'}</small>
          </div>
        </div>

        <div className="stat">
          <div className="stat-icon">
            <TrendingUp size={20} />
          </div>
          <div>
            <span>Trend Trajectory</span>
            <strong style={{ textTransform: 'capitalize' }}>{forecastData?.trend || 'Stable'}</strong>
            <small>Confidence: {Math.round((forecastData?.confidence || 0.82) * 100)}%</small>
          </div>
        </div>

        <div className="stat">
          <div className="stat-icon">
            <ShieldCheck size={20} />
          </div>
          <div>
            <span>Projected Next Month</span>
            <strong>{money(forecastData?.next_month || 0)}</strong>
            <small>Linear regression baseline</small>
          </div>
        </div>
      </div>

      <div className="grid two">
        <Card title="Spending Trend & Forecast">
          <div className="forecast-number">{money(forecastData?.next_month || 0)}</div>
          <span className="trend">
            {forecastData?.trend || 'Stable'} trend · confidence {Math.round((forecastData?.confidence || 0.8) * 100)}%
          </span>
          <SafeChart data={history} type="line" />
        </Card>

        <Card title="Health Model & Buffer Strategy">
          <h3 style={{ margin: '0 0 10px', fontSize: '15px' }}>Model Approach</h3>
          <p className="muted" style={{ lineHeight: '1.6' }}>
            SpendWise utilizes continuous linear projection alongside anomaly weighting. Outlier expenses are isolated
            so one-off emergencies don't artificially distort your standard operating projections.
          </p>

          <div className="callout" style={{ marginTop: '20px' }}>
            <b>Recommended Budget Buffer</b>
            <span>{money((forecastData?.next_month || 0) * 1.1)}</span>
          </div>

          <div
            style={{
              marginTop: '16px',
              padding: '14px',
              background: '#0d1c18',
              border: '1px solid #1c362f',
              borderRadius: '10px',
              fontSize: '12px',
              color: '#8fa8a1',
              display: 'flex',
              gap: '10px',
              alignItems: 'center',
            }}
          >
            <AlertCircle size={16} color="#7cf2b4" style={{ flexShrink: 0 }} />
            <span>
              Keeping a 10% cash reserve cushion guards against unexpected anomalies without compromising savings
              targets.
            </span>
          </div>
        </Card>
      </div>
    </Page>
  );
}

export default FinancialHealth;
