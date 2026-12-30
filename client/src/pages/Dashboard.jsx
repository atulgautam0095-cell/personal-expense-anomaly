import React, { useEffect, useState, useCallback } from 'react';
import { NavLink } from 'react-router-dom';
import { Plus } from 'lucide-react';
import api from '../lib/api';
import { Page, Stat, Card, SafeChart, money } from '../components/UI';
import { PageLoader, ErrorState, EmptyState } from '../components/Loaders';

export function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchDashboard = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get('/dashboard');
      setData(res.data);
    } catch (err) {
      console.error('Failed to load dashboard:', err);
      setError(err.response?.data?.message || 'Failed to load dashboard overview.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetchDashboard().catch(() => {});
    return () => {
      active = false;
    };
  }, [fetchDashboard]);

  if (loading) {
    return (
      <Page title="Dashboard" subtitle="Loading your financial picture…">
        <PageLoader text="Aggregating spending patterns and anomalies…" />
      </Page>
    );
  }

  if (error || !data) {
    return (
      <Page title="Dashboard" subtitle="Overview of your financial activity">
        <ErrorState
          title="Could not load dashboard data"
          message={error}
          onRetry={fetchDashboard}
        />
      </Page>
    );
  }

  const categoryData = Object.entries(data.byCategory || {}).map(([name, value]) => ({
    name,
    value: Number(value) || 0,
  }));

  const monthlyData = Object.entries(data.months || {})
    .slice(-7)
    .map(([month, expense]) => ({
      month,
      expense: Number(expense) || 0,
    }));

  const anomalies = Array.isArray(data.anomalies) ? data.anomalies : [];
  const recent = Array.isArray(data.recent) ? data.recent : [];

  return (
    <Page
      title="Good to see you"
      subtitle="Your financial overview, anomalies and spending patterns at a glance."
      action={
        <NavLink className="primary" to="/expenses">
          <Plus size={17} /> Add expense
        </NavLink>
      }
    >
      <div className="stats">
        <Stat
          label="Total expenses"
          value={money(data.totalExpenses)}
          delta="All recorded time"
          icon="₹"
        />
        <Stat
          label="Income"
          value={money(data.totalIncome)}
          delta="All recorded time"
          icon="↗"
        />
        <Stat
          label="Balance"
          value={money(data.balance)}
          delta={data.balance >= 0 ? 'Positive balance' : 'Review spending'}
          icon="◎"
        />
        <Stat
          label="Health score"
          value={`${data.health ?? 0}/100`}
          delta="Budget + savings + anomalies"
          icon="♥"
        />
      </div>

      <div className="grid two">
        <Card title="Spending trend" action={<span className="muted">Last 7 months</span>}>
          <SafeChart data={monthlyData} type="line" />
        </Card>
        <Card title="By category">
          <SafeChart data={categoryData} type="pie" />
        </Card>
      </div>

      <div className="grid two">
        <Card
          title="AI anomaly alerts"
          action={
            <NavLink to="/anomalies" className="muted" style={{ textDecoration: 'underline' }}>
              View all ({anomalies.length})
            </NavLink>
          }
        >
          <div className="alerts">
            {anomalies.length > 0 ? (
              anomalies.map((a) => (
                <div className="alert" key={a._id || Math.random()}>
                  <div className="alert-dot">!</div>
                  <div>
                    <b>
                      {a.category} · {money(a.amount)}
                    </b>
                    <p>{a.anomalyExplanation || 'This transaction differs from your normal pattern.'}</p>
                  </div>
                </div>
              ))
            ) : (
              <EmptyState text="No anomalies detected yet in your transactions." />
            )}
          </div>
        </Card>

        <Card
          title="Recent transactions"
          action={
            <NavLink to="/expenses" className="muted" style={{ textDecoration: 'underline' }}>
              View all
            </NavLink>
          }
        >
          <div className="list">
            {recent.length > 0 ? (
              recent.map((x) => (
                <div className="row" key={x._id || Math.random()}>
                  <div>
                    <b>{x.description || x.category}</b>
                    <span>
                      {x.category} ·{' '}
                      {x.date ? new Date(x.date).toLocaleDateString() : '—'}
                    </span>
                  </div>
                  <strong>{money(x.amount)}</strong>
                </div>
              ))
            ) : (
              <EmptyState text="No transactions recorded yet." />
            )}
          </div>
        </Card>
      </div>
    </Page>
  );
}

export default Dashboard;
