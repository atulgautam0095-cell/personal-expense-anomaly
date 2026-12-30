import React from 'react';
import { AlertCircle, RefreshCw } from 'lucide-react';

export function FullPageLoader({ message = 'Loading SpendWise…' }) {
  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'radial-gradient(circle at 50% 20%, #153c32 0%, #081311 60%)',
        color: '#eaf2ef',
      }}
    >
      <div
        className="brandmark"
        style={{
          width: '54px',
          height: '54px',
          fontSize: '26px',
          marginBottom: '16px',
          animation: 'pulse 1.8s infinite ease-in-out',
        }}
      >
        ₹
      </div>
      <b style={{ fontSize: '18px', letterSpacing: '-0.02em', color: '#eaf2ef' }}>SpendWise</b>
      <p style={{ color: '#7e9790', fontSize: '13px', margin: '6px 0 0' }}>{message}</p>
      <style>{`
        @keyframes pulse {
          0% { transform: scale(0.95); opacity: 0.8; }
          50% { transform: scale(1.05); opacity: 1; }
          100% { transform: scale(0.95); opacity: 0.8; }
        }
      `}</style>
    </div>
  );
}

export function PageLoader({ text = 'Loading data…' }) {
  return (
    <div style={{ padding: '24px 0', width: '100%' }}>
      <div className="skeleton" style={{ height: '320px', borderRadius: '15px' }} />
      <p style={{ textAlign: 'center', color: '#78928a', fontSize: '13px', marginTop: '12px' }}>
        {text}
      </p>
    </div>
  );
}

export function ErrorState({ title = 'Unable to load content', message, onRetry }) {
  return (
    <div
      style={{
        background: '#14211e',
        border: '1px solid #3d231d',
        borderRadius: '14px',
        padding: '28px',
        textAlign: 'center',
        maxWidth: '500px',
        margin: '30px auto',
      }}
    >
      <div
        style={{
          width: '44px',
          height: '44px',
          borderRadius: '12px',
          background: '#3c1f19',
          color: '#ff9270',
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: '14px',
        }}
      >
        <AlertCircle size={24} />
      </div>
      <h3 style={{ margin: '0 0 6px', color: '#fdd3c7', fontSize: '16px' }}>{title}</h3>
      <p style={{ color: '#8fa8a1', fontSize: '13px', margin: '0 0 18px', lineHeight: '1.4' }}>
        {message || 'A network or server error occurred. Please check your connection and try again.'}
      </p>
      {onRetry && (
        <button
          className="secondary"
          onClick={onRetry}
          style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}
        >
          <RefreshCw size={15} /> Try again
        </button>
      )}
    </div>
  );
}

export function EmptyState({ text = 'No records found.' }) {
  return <div className="empty">{text}</div>;
}
