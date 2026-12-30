import React, { useEffect, useState, useCallback } from 'react';
import api from '../lib/api';
import { Page, Card, Field, money } from '../components/UI';
import { PageLoader, ErrorState, EmptyState } from '../components/Loaders';

export function Income() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    amount: '',
    source: 'Salary',
    date: new Date().toISOString().slice(0, 10),
  });

  const loadIncome = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get('/income');
      setRows(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error('Failed to load income:', err);
      setError(err.response?.data?.message || 'Could not fetch income history.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    loadIncome().catch(() => {});
    return () => {
      active = false;
    };
  }, [loadIncome]);

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!form.amount) return;
    setSubmitting(true);
    try {
      await api.post('/income', {
        ...form,
        amount: Number(form.amount),
      });
      setForm({
        amount: '',
        source: 'Salary',
        date: new Date().toISOString().slice(0, 10),
      });
      await loadIncome();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to record income');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Page
      title="Income"
      subtitle="Keep your income sources in the same financial picture."
    >
      <div className="grid two">
        <Card title="Add income">
          <form onSubmit={handleAdd}>
            <Field
              label="Amount (₹)"
              type="number"
              min="1"
              step="any"
              value={form.amount}
              onChange={(v) => setForm({ ...form, amount: v })}
              placeholder="e.g. 60000"
            />
            <Field
              label="Source"
              value={form.source}
              onChange={(v) => setForm({ ...form, source: v })}
              placeholder="e.g. Salary, Freelance, Dividend"
            />
            <Field
              label="Date"
              type="date"
              value={form.date}
              onChange={(v) => setForm({ ...form, date: v })}
            />
            <button className="primary full" type="submit" disabled={submitting}>
              {submitting ? 'Adding…' : 'Add income'}
            </button>
          </form>
        </Card>

        <Card title="Income history">
          {loading ? (
            <PageLoader text="Loading income sources…" />
          ) : error ? (
            <ErrorState message={error} onRetry={loadIncome} />
          ) : rows.length === 0 ? (
            <EmptyState text="No income sources logged yet. Add your primary salary or freelance earnings." />
          ) : (
            <div className="list">
              {rows.map((x) => (
                <div className="row" key={x._id || Math.random()}>
                  <div>
                    <b>{x.source || 'Income'}</b>
                    <span>
                      {x.date ? new Date(x.date).toLocaleDateString() : '—'}
                    </span>
                  </div>
                  <strong>{money(x.amount)}</strong>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </Page>
  );
}

export default Income;
