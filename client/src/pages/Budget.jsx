import React, { useEffect, useState, useCallback } from 'react';
import api from '../lib/api';
import { Page, Card, Field, Select, money, CATEGORIES } from '../components/UI';
import { PageLoader, ErrorState, EmptyState } from '../components/Loaders';

export function Budget() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    category: 'Overall',
    amount: '',
    month: new Date().getMonth() + 1,
    year: new Date().getFullYear(),
    threshold: 80,
  });

  const loadBudgets = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get('/budgets');
      setRows(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error('Failed to load budgets:', err);
      setError(err.response?.data?.message || 'Could not fetch budget allocations.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    loadBudgets().catch(() => {});
    return () => {
      active = false;
    };
  }, [loadBudgets]);

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!form.amount) return;
    setSubmitting(true);
    try {
      await api.post('/budgets', {
        ...form,
        amount: Number(form.amount),
        month: Number(form.month),
        year: Number(form.year),
      });
      setForm((prev) => ({ ...prev, amount: '' }));
      await loadBudgets();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to create budget');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Page
      title="Budgets"
      subtitle="Set monthly limits and watch utilization before overspending happens."
    >
      <div className="grid two">
        <Card title="Create budget">
          <form onSubmit={handleAdd}>
            <Select
              label="Category"
              value={form.category}
              onChange={(v) => setForm({ ...form, category: v })}
              options={['Overall', ...CATEGORIES]}
            />
            <Field
              label="Monthly budget (₹)"
              type="number"
              min="1"
              step="any"
              value={form.amount}
              onChange={(v) => setForm({ ...form, amount: v })}
              placeholder="e.g. 25000"
            />
            <div className="two-fields">
              <Field
                label="Month (1-12)"
                type="number"
                min="1"
                max="12"
                value={form.month}
                onChange={(v) => setForm({ ...form, month: v })}
              />
              <Field
                label="Year"
                type="number"
                min="2020"
                max="2035"
                value={form.year}
                onChange={(v) => setForm({ ...form, year: v })}
              />
            </div>
            <button className="primary full" type="submit" disabled={submitting}>
              {submitting ? 'Saving…' : 'Save budget'}
            </button>
          </form>
        </Card>

        <Card title="Budget utilization">
          {loading ? (
            <PageLoader text="Calculating budget thresholds…" />
          ) : error ? (
            <ErrorState message={error} onRetry={loadBudgets} />
          ) : rows.length === 0 ? (
            <EmptyState text="No budget limits configured for this period." />
          ) : (
            <div className="budget-list">
              {rows.map((x) => {
                const percent = Math.min(100, Math.max(0, Number(x.percent) || 0));
                const isOver = percent >= (x.threshold || 80);
                return (
                  <div className="budget" key={x._id || Math.random()}>
                    <div>
                      <b>{x.category}</b>
                      <span>
                        {money(x.spent || 0)} of {money(x.amount)}
                      </span>
                    </div>
                    <div className="bar">
                      <i
                        style={{
                          width: `${percent}%`,
                          background: isOver ? '#ff7d5c' : '#7cf2b4',
                        }}
                      />
                    </div>
                    <strong style={{ color: isOver ? '#ff9270' : '#7cf2b4' }}>
                      {x.percent || 0}%
                    </strong>
                  </div>
                );
              })}
            </div>
          )}
        </Card>
      </div>
    </Page>
  );
}

export default Budget;
