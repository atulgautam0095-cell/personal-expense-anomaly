import React from 'react';
import { X } from 'lucide-react';

export function money(n) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Number(n) || 0);
}

export function Page({ title, subtitle, children, action }) {
  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1>{title}</h1>
          {subtitle && <p>{subtitle}</p>}
        </div>
        {action && <div>{action}</div>}
      </div>
      {children}
    </div>
  );
}

export function Stat({ label, value, delta, icon }) {
  return (
    <div className="stat">
      <div className="stat-icon">{icon}</div>
      <div>
        <span>{label}</span>
        <strong>{value}</strong>
        {delta && <small>{delta}</small>}
      </div>
    </div>
  );
}

export function Card({ title, action, children }) {
  return (
    <section className="card">
      <div className="card-head">
        <h3>{title}</h3>
        {action}
      </div>
      {children}
    </section>
  );
}

export function Field({ label, value, onChange, type = 'text', placeholder = '', required = true, min, max, step }) {
  return (
    <label className="field">
      <span>{label}</span>
      <input
        type={type}
        value={value ?? ''}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        required={required}
        min={min}
        max={max}
        step={step}
      />
    </label>
  );
}

export function Select({ label, value, onChange, options = [], required = true }) {
  return (
    <label className="field">
      <span>{label}</span>
      <select value={value} onChange={(e) => onChange(e.target.value)} required={required}>
        {options.map((opt) => {
          const val = typeof opt === 'object' ? opt.value : opt;
          const lbl = typeof opt === 'object' ? opt.label : opt;
          return (
            <option key={val} value={val}>
              {lbl}
            </option>
          );
        })}
      </select>
    </label>
  );
}

export function Modal({ title, onClose, children }) {
  return (
    <div
      className="overlay"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal">
        <div className="card-head">
          <h2>{title}</h2>
          <button className="icon" type="button" onClick={onClose} aria-label="Close dialog">
            <X size={18} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function SafeChart({ data = [], type = 'line' }) {
  if (type === 'pie') {
    return (
      <div className="chart">
        <PieChart data={data} />
      </div>
    );
  }

  if (!Array.isArray(data) || data.length === 0) {
    return (
      <div className="chart" style={{ display: 'grid', placeItems: 'center', color: '#657f77', fontSize: '13px' }}>
        No historical trend data available yet.
      </div>
    );
  }

  const expenses = data.map((d) => Number(d.expense || d.total) || 0);
  const maxVal = Math.max(...expenses, 1);

  const points = data
    .map((x, i) => {
      const val = Number(x.expense || x.total) || 0;
      const posX = 20 + i * (660 / Math.max(1, data.length - 1));
      const posY = 220 - (val / maxVal) * 180;
      return `${posX},${posY}`;
    })
    .join(' ');

  return (
    <div className="chart">
      <svg viewBox="0 0 700 250" preserveAspectRatio="none">
        <polyline fill="none" stroke="currentColor" strokeWidth="4" points={points} />
      </svg>
      <div className="chart-labels">
        {data.map((x, i) => (
          <span key={x.month || i}>
            {typeof x.month === 'string' && x.month.length >= 7 ? x.month.slice(5) : x.month || `P${i + 1}`}
          </span>
        ))}
      </div>
    </div>
  );
}

export function PieChart({ data = [] }) {
  if (!Array.isArray(data) || data.length === 0) {
    return (
      <div className="donut-wrap" style={{ color: '#657f77', fontSize: '13px' }}>
        No category spending recorded yet.
      </div>
    );
  }

  const validData = data.filter((item) => Number(item.value) > 0);
  const total = validData.reduce((acc, x) => acc + (Number(x.value) || 0), 0) || 1;

  let acc = 0;
  const parts = validData.map((x, i) => {
    const val = Number(x.value) || 0;
    const start = acc;
    acc += (val / total) * 360;
    return { x, start, end: acc, i };
  });

  return (
    <div className="donut-wrap">
      <div
        className="donut"
        style={{
          background:
            parts.length > 0
              ? `conic-gradient(${parts
                  .map((p) => `hsl(${p.i * 42 + 165} 70% 55%) ${p.start}deg ${p.end}deg`)
                  .join(',')})`
              : '#142721',
        }}
      >
        <div className="donut-hole">
          <b>{money(total)}</b>
          <span>spend</span>
        </div>
      </div>
      <div className="legend">
        {parts.slice(0, 7).map((p) => (
          <div key={p.x.name}>
            <i style={{ background: `hsl(${p.i * 42 + 165} 70% 55%)` }} />
            <span>{p.x.name}</span>
            <b>{money(p.x.value)}</b>
          </div>
        ))}
      </div>
    </div>
  );
}

export const CATEGORIES = [
  'Food',
  'Shopping',
  'Transportation',
  'Entertainment',
  'Bills',
  'Healthcare',
  'Education',
  'Travel',
  'Other',
];
