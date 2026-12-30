import React, { useEffect, useState, useCallback } from 'react';
import { Plus, Upload, Trash2, Pencil } from 'lucide-react';
import api from '../lib/api';
import { Page, Card, Modal, Field, Select, money, CATEGORIES } from '../components/UI';
import { PageLoader, ErrorState, EmptyState } from '../components/Loaders';

export function Expenses() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [showScan, setShowScan] = useState(false);
  const [scanUploading, setScanUploading] = useState(false);

  const [form, setForm] = useState({
    category: 'Food',
    amount: '',
    date: new Date().toISOString().slice(0, 10),
    description: '',
    paymentMethod: 'UPI',
  });

  const loadExpenses = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get('/expenses');
      setRows(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error('Failed to load expenses:', err);
      setError(err.response?.data?.message || 'Could not load expense records.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let mounted = true;
    loadExpenses().catch(() => {});
    return () => {
      mounted = false;
    };
  }, [loadExpenses]);

  const [editingId, setEditingId] = useState(null);

  const handleOpenAdd = () => {
    setEditingId(null);
    setForm({
      category: 'Food',
      amount: '',
      date: new Date().toISOString().slice(0, 10),
      description: '',
      paymentMethod: 'UPI',
    });
    setShowModal(true);
  };

  const handleEdit = (exp) => {
    setEditingId(exp._id);
    setForm({
      category: exp.category || 'Food',
      amount: exp.amount != null ? String(exp.amount) : '',
      date: exp.date ? new Date(exp.date).toISOString().slice(0, 10) : new Date().toISOString().slice(0, 10),
      description: exp.description || '',
      paymentMethod: exp.paymentMethod || 'UPI',
    });
    setShowModal(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...form,
        amount: Number(form.amount),
      };

      if (editingId) {
        await api.put(`/expenses/${editingId}`, payload);
      } else {
        await api.post('/expenses', payload);
      }

      setShowModal(false);
      setEditingId(null);
      setForm({
        category: 'Food',
        amount: '',
        date: new Date().toISOString().slice(0, 10),
        description: '',
        paymentMethod: 'UPI',
      });
      await loadExpenses();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to save expense');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this expense?')) return;
    try {
      await api.delete('/expenses/' + id);
      await loadExpenses();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete transaction');
    }
  };

  const handleReceiptUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const fd = new FormData();
    fd.append('file', file);
    setScanUploading(true);
    try {
      const res = await api.post('/expenses/scan', fd);
      if (res.data?.extracted) {
        setForm((prev) => ({ ...prev, ...res.data.extracted }));
      }
      setShowScan(false);
      setShowModal(true);
      alert(res.data?.message || 'Receipt scanned successfully! Review fields before saving.');
    } catch (err) {
      alert(err.response?.data?.message || 'Error processing receipt');
    } finally {
      setScanUploading(false);
    }
  };

  return (
    <Page
      title="Expenses"
      subtitle="Record, filter and review every transaction."
      action={
        <div style={{ display: 'flex', gap: '10px' }}>
          <button className="secondary" type="button" onClick={() => setShowScan(true)}>
            <Upload size={17} /> Receipt
          </button>
          <button className="primary" type="button" onClick={handleOpenAdd}>
            <Plus size={17} /> Add expense
          </button>
        </div>
      }
    >
      <Card title={`${rows.length} transactions`}>
        {loading ? (
          <PageLoader text="Loading your expense ledger…" />
        ) : error ? (
          <ErrorState message={error} onRetry={loadExpenses} />
        ) : rows.length === 0 ? (
          <EmptyState text="No expenses recorded yet. Click 'Add expense' to record your first transaction." />
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Category</th>
                  <th>Description</th>
                  <th>Method</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th aria-label="Actions" />
                </tr>
              </thead>
              <tbody>
                {rows.map((x) => (
                  <tr key={x._id || Math.random()}>
                    <td>{x.date ? new Date(x.date).toLocaleDateString() : '—'}</td>
                    <td>
                      <span className="pill">{x.category}</span>
                    </td>
                    <td>{x.description || '—'}</td>
                    <td>{x.paymentMethod || 'Other'}</td>
                    <td>
                      <b>{money(x.amount)}</b>
                    </td>
                    <td>
                      {x.isAnomaly ? (
                        <span className="danger" title={x.anomalyReason || x.anomalyExplanation || 'Flagged anomaly'}>
                          ⚠️ Anomaly
                        </span>
                      ) : (
                        <span className="good">Normal</span>
                      )}
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '6px' }}>
                        <button
                          className="icon"
                          type="button"
                          onClick={() => handleEdit(x)}
                          aria-label="Edit expense"
                          title="Edit expense"
                        >
                          <Pencil size={15} />
                        </button>
                        <button
                          className="icon"
                          type="button"
                          onClick={() => handleDelete(x._id)}
                          aria-label="Delete expense"
                          title="Delete expense"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Add / Edit Expense Modal */}
      {showModal && (
        <Modal title={editingId ? 'Edit expense' : 'Add expense'} onClose={() => { setShowModal(false); setEditingId(null); }}>
          <form onSubmit={handleSave}>
            <Select
              label="Category"
              value={form.category}
              onChange={(v) => setForm({ ...form, category: v })}
              options={CATEGORIES}
            />
            <Field
              label="Amount (₹)"
              type="number"
              min="0.01"
              step="any"
              value={form.amount}
              onChange={(v) => setForm({ ...form, amount: v })}
              placeholder="e.g. 750"
            />
            <Field
              label="Date"
              type="date"
              value={form.date}
              onChange={(v) => setForm({ ...form, date: v })}
            />
            <Field
              label="Description"
              value={form.description}
              onChange={(v) => setForm({ ...form, description: v })}
              placeholder="e.g. Groceries at supermarket"
              required={false}
            />
            <Select
              label="Payment method"
              value={form.paymentMethod}
              onChange={(v) => setForm({ ...form, paymentMethod: v })}
              options={['UPI', 'Card', 'Cash', 'Bank Transfer']}
            />
            <button className="primary full" type="submit">
              {editingId ? 'Update & re-analyze' : 'Save & analyze'}
            </button>
          </form>
        </Modal>
      )}

      {/* Receipt Scanner Modal */}
      {showScan && (
        <Modal title="Receipt scanner" onClose={() => setShowScan(false)}>
          <div className="drop">
            <Upload size={28} />
            <b>Upload receipt image</b>
            <span>
              {scanUploading
                ? 'Processing OCR analysis…'
                : 'OCR-ready workflow: extracted fields can be reviewed before saving.'}
            </span>
            <input
              type="file"
              accept="image/*"
              disabled={scanUploading}
              onChange={handleReceiptUpload}
            />
          </div>
        </Modal>
      )}
    </Page>
  );
}

export default Expenses;
