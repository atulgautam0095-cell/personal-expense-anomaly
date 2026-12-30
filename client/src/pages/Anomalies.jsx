import React, { useEffect, useState, useCallback } from 'react';
import { AlertTriangle, CheckCircle2, RefreshCw } from 'lucide-react';
import api from '../lib/api';
import { Page, Card, Stat, money } from '../components/UI';
import { PageLoader, ErrorState } from '../components/Loaders';

export function Anomalies() {
  const [stats, setStats] = useState({
    totalAnalyzed: 0,
    anomaliesDetected: 0,
    normalCount: 0,
    anomalyRate: '0%',
  });
  const [anomalies, setAnomalies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [reanalyzing, setReanalyzing] = useState(false);
  const [error, setError] = useState(null);

  const loadAnomalies = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get('/anomalies');
      if (res.data) {
        setStats({
          totalAnalyzed: res.data.totalAnalyzed ?? 0,
          anomaliesDetected: res.data.anomaliesDetected ?? 0,
          normalCount: res.data.normalCount ?? 0,
          anomalyRate: res.data.anomalyRate ?? '0%',
        });
        setAnomalies(Array.isArray(res.data.anomalies) ? res.data.anomalies : []);
      }
    } catch (err) {
      console.warn('API /anomalies call failed, falling back to /expenses:', err.message);
      try {
        const expRes = await api.get('/expenses');
        const allExpenses = Array.isArray(expRes.data) ? expRes.data : [];
        const flagged = allExpenses.filter((e) => e.isAnomaly);
        const total = allExpenses.length;
        const count = flagged.length;
        setStats({
          totalAnalyzed: total,
          anomaliesDetected: count,
          normalCount: total - count,
          anomalyRate: total > 0 ? `${Math.round((count / total) * 100)}%` : '0%',
        });
        setAnomalies(flagged);
      } catch (fallbackErr) {
        console.error('Failed to load anomalies:', fallbackErr);
        setError('Anomaly analysis is currently unavailable.');
      }
    } finally {
      setLoading(false);
    }
  }, []);

  const handleReanalyze = async () => {
    setReanalyzing(true);
    setError(null);
    try {
      const res = await api.post('/anomalies/analyze');
      if (res.data) {
        setStats({
          totalAnalyzed: res.data.totalAnalyzed ?? 0,
          anomaliesDetected: res.data.anomaliesDetected ?? 0,
          normalCount: res.data.normalCount ?? 0,
          anomalyRate: res.data.anomalyRate ?? '0%',
        });
        setAnomalies(Array.isArray(res.data.anomalies) ? res.data.anomalies : []);
      }
    } catch (err) {
      console.error('Failed to re-analyze anomalies:', err);
      setError('Anomaly analysis is currently unavailable.');
    } finally {
      setReanalyzing(false);
    }
  };

  useEffect(() => {
    let active = true;
    loadAnomalies().catch(() => {});
    return () => {
      active = false;
    };
  }, [loadAnomalies]);

  return (
    <Page
      title="AI Anomaly Detection"
      subtitle="Understand why spending is flagged using Isolation Forest & threshold heuristics."
      action={
        <button
          className="secondary"
          type="button"
          onClick={handleReanalyze}
          disabled={loading || reanalyzing}
          style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}
        >
          <RefreshCw
            size={15}
            style={{
              animation: reanalyzing ? 'spin 1s linear infinite' : 'none',
            }}
          />
          {reanalyzing ? 'Analyzing your expenses...' : 'Re-analyze Expenses'}
        </button>
      }
    >
      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>

      {/* Summary Stat Cards */}
      <div className="stats">
        <Stat
          label="Total Analyzed"
          value={stats.totalAnalyzed}
          delta="All recorded transactions"
          icon="📊"
        />
        <Stat
          label="Anomalies Detected"
          value={stats.anomaliesDetected}
          delta={stats.anomaliesDetected > 0 ? 'Requires attention' : 'No issues found'}
          icon="⚠️"
        />
        <Stat
          label="Normal Transactions"
          value={stats.normalCount}
          delta="Within normal variance"
          icon="✅"
        />
        <Stat
          label="Anomaly Rate"
          value={stats.anomalyRate}
          delta="Flagged ratio"
          icon="📈"
        />
      </div>

      {loading ? (
        <PageLoader text="Analyzing your expenses..." />
      ) : error ? (
        <ErrorState
          title="Analysis Unavailable"
          message={error}
          onRetry={loadAnomalies}
        />
      ) : anomalies.length === 0 ? (
        <Card title="Anomaly Status">
          <div style={{ textAlign: 'center', padding: '40px 20px' }}>
            <div
              style={{
                width: '54px',
                height: '54px',
                borderRadius: '16px',
                background: '#18382c',
                color: '#7cf2b4',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '16px',
              }}
            >
              <CheckCircle2 size={30} />
            </div>
            <h3 style={{ margin: '0 0 8px', color: '#eaf2ef' }}>✅ No unusual expenses found</h3>
            <p style={{ color: '#8fa8a1', fontSize: '13px', maxWidth: '440px', margin: 'auto' }}>
              Your recent spending looks normal.
            </p>
          </div>
        </Card>
      ) : (
        <div className="grid two">
          {anomalies.map((a) => (
            <Card
              key={a._id || Math.random()}
              title={`${a.category} · ${money(a.amount)}`}
              action={
                <span className="danger" style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                  <AlertTriangle size={14} /> Anomaly Flagged
                </span>
              }
            >
              <div style={{ marginBottom: '12px' }}>
                <small style={{ color: '#7e9790' }}>
                  Transaction Date: {a.date ? new Date(a.date).toLocaleDateString() : 'Recent'} · Method:{' '}
                  {a.paymentMethod || 'UPI'}
                  {a.description ? ` · Note: "${a.description}"` : ''}
                </small>
              </div>

              <p style={{ fontSize: '13px', color: '#d0dfdb', lineHeight: '1.5', margin: '0 0 12px' }}>
                {a.anomalyReason ||
                  a.anomalyExplanation ||
                  `This payment of ${money(a.amount)} is significantly above your typical average for ${a.category}.`}
              </p>

              {a.anomalyScore != null && (
                <div style={{ marginBottom: '12px', fontSize: '12px', color: '#8fa8a1' }}>
                  Anomaly Score:{' '}
                  <strong style={{ color: Number(a.anomalyScore) >= 0.75 ? '#ff9270' : '#f0b775' }}>
                    {(Number(a.anomalyScore) * 100).toFixed(0)}%
                  </strong>
                </div>
              )}

              {Array.isArray(a.anomalyFactors) && a.anomalyFactors.length > 0 && (
                <div
                  style={{
                    marginBottom: '14px',
                    background: 'rgba(255, 110, 80, 0.08)',
                    border: '1px solid rgba(255, 110, 80, 0.2)',
                    borderRadius: '10px',
                    padding: '12px 14px',
                  }}
                >
                  <b style={{ fontSize: '12px', color: '#ff9270', display: 'block', marginBottom: '8px' }}>
                    Why was this flagged?
                  </b>
                  <ul style={{ margin: 0, paddingLeft: '18px', color: '#c7ded7', fontSize: '12px', lineHeight: '1.6' }}>
                    {a.anomalyFactors.map((factor, idx) => (
                      <li key={idx}>{factor}</li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="callout">
                <b>Action Recommendation</b>
                <span>Review this transaction against your normal {a.category?.toLowerCase() || 'general'} budget.</span>
              </div>
            </Card>
          ))}
        </div>
      )}
    </Page>
  );
}

export default Anomalies;
