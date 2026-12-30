import React, { useEffect, useState, useCallback } from 'react';
import api from '../lib/api';
import { Page, Card, Field, money } from '../components/UI';
import { PageLoader, ErrorState, EmptyState } from '../components/Loaders';

export function Savings() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    name: '',
    targetAmount: '',
    currentAmount: 0,
    targetDate: '',
  });

  const loadGoals = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get('/goals');
      setRows(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error('Failed to load savings goals:', err);
      setError(err.response?.data?.message || 'Could not fetch savings goals.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    loadGoals().catch(() => {});
    return () => {
      active = false;
    };
  }, [loadGoals]);

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!form.name || !form.targetAmount) return;
    setSubmitting(true);
    try {
      await api.post('/goals', {
        ...form,
        targetAmount: Number(form.targetAmount),
        currentAmount: Number(form.currentAmount || 0),
      });
      setForm({
        name: '',
        targetAmount: '',
        currentAmount: 0,
        targetDate: '',
      });
      await loadGoals();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to save savings goal');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Page
      title="Savings Goals"
      subtitle="Turn long-term financial targets into visible milestones."
    >
      <div className="grid two">
        <Card title="New goal">
          <form onSubmit={handleAdd}>
            <Field
              label="Goal name"
              value={form.name}
              onChange={(v) => setForm({ ...form, name: v })}
              placeholder="e.g. Emergency Fund, New Car"
            />
            <Field
              label="Target amount (₹)"
              type="number"
              min="1"
              step="any"
              value={form.targetAmount}
              onChange={(v) => setForm({ ...form, targetAmount: v })}
              placeholder="e.g. 150000"
            />
            <Field
              label="Current amount (₹)"
              type="number"
              min="0"
              step="any"
              value={form.currentAmount}
              onChange={(v) => setForm({ ...form, currentAmount: v })}
              placeholder="e.g. 50000"
            />
            <Field
              label="Target date"
              type="date"
              value={form.targetDate}
              onChange={(v) => setForm({ ...form, targetDate: v })}
              required={false}
            />
            <button className="primary full" type="submit" disabled={submitting}>
              {submitting ? 'Creating…' : 'Create goal'}
            </button>
          </form>
        </Card>

        <div>
          {loading ? (
            <PageLoader text="Loading your savings goals…" />
          ) : error ? (
            <ErrorState message={error} onRetry={loadGoals} />
          ) : rows.length === 0 ? (
            <Card title="Goal tracker">
              <EmptyState text="No active goals configured yet. Start by defining an emergency fund target above." />
            </Card>
          ) : (
            <div className="goal-stack">
              {rows.map((x) => {
                const target = Number(x.targetAmount) || 1;
                const current = Number(x.currentAmount) || 0;
                const p = Math.min(100, Math.round((current / target) * 100));
                return (
                  <Card title={x.name || 'Savings Goal'} key={x._id || Math.random()}>
                    <div className="goal-big">{p}%</div>
                    <div className="bar">
                      <i style={{ width: `${p}%` }} />
                    </div>
                    <p className="muted" style={{ marginTop: '10px' }}>
                      {money(current)} saved of {money(target)} · Target:{' '}
                      {x.targetDate ? new Date(x.targetDate).toLocaleDateString() : 'Flexible'}
                    </p>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </Page>
  );
}

export default Savings;
