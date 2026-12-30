import React, { useState } from 'react';
import { FileText, Upload, Download, CheckCircle2 } from 'lucide-react';
import api from '../lib/api';
import { Page, Card } from '../components/UI';

export function Reports() {
  const [downloading, setDownloading] = useState(false);
  const [importing, setImporting] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [error, setError] = useState('');

  const downloadReport = async (path, filename) => {
    setDownloading(true);
    setError('');
    try {
      const res = await api.get(path, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', filename);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Download failed:', err);
      setError('Could not generate the requested report download.');
    } finally {
      setDownloading(false);
    }
  };

  const handleImport = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const fd = new FormData();
    fd.append('file', file);
    setImporting(true);
    setFeedback('');
    setError('');

    try {
      const res = await api.post('/import/csv', fd);
      setFeedback(`${res.data?.imported || 'All'} transactions imported successfully!`);
      e.target.value = '';
    } catch (err) {
      console.error('Import failed:', err);
      setError(err.response?.data?.message || 'Failed to parse and import transactions from CSV.');
    } finally {
      setImporting(false);
    }
  };

  return (
    <Page
      title="Reports & Data Management"
      subtitle="Export formatted financial summaries or import bank transaction records."
    >
      {error && (
        <div className="error" style={{ marginBottom: '20px' }}>
          {error}
        </div>
      )}

      <div className="grid two">
        <Card title="Download reports">
          <p className="muted" style={{ marginBottom: '16px' }}>
            Generate executive summaries and raw data for auditing or tax preparation.
          </p>

          <button
            className="report-btn"
            type="button"
            disabled={downloading}
            onClick={() => downloadReport('/reports/pdf', 'spendwise-monthly-report.pdf')}
          >
            <FileText size={18} />
            <span>Monthly PDF Report</span>
            <Download size={16} />
          </button>

          <button
            className="report-btn"
            type="button"
            disabled={downloading}
            onClick={() => downloadReport('/reports/csv', 'spendwise-expenses.csv')}
          >
            <FileText size={18} />
            <span>Expense CSV Export</span>
            <Download size={16} />
          </button>
        </Card>

        <Card title="CSV Batch Import">
          <div className="drop">
            <Upload size={32} />
            <b>Import Transactions from CSV</b>
            <span style={{ maxWidth: '380px' }}>
              Standard format expected: date (YYYY-MM-DD), category, amount, description, paymentMethod
            </span>
            <input
              type="file"
              accept=".csv"
              disabled={importing}
              onChange={handleImport}
              style={{ marginTop: '8px' }}
            />
            {importing && <p style={{ color: '#7cf2b4', fontSize: '12px' }}>Parsing and validating records…</p>}
            {feedback && (
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  color: '#7cf2b4',
                  fontSize: '13px',
                  marginTop: '10px',
                }}
              >
                <CheckCircle2 size={16} /> {feedback}
              </div>
            )}
          </div>
        </Card>
      </div>
    </Page>
  );
}

export default Reports;
