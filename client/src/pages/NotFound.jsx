import React from 'react';
import { Link } from 'react-router-dom';
import { Home } from 'lucide-react';

export function NotFound() {
  return (
    <div
      style={{
        minHeight: '80vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '30px',
        textAlign: 'center',
        color: '#eaf2ef',
      }}
    >
      <div
        style={{
          maxWidth: '480px',
          background: 'linear-gradient(145deg, rgba(19, 39, 33, 0.9), rgba(11, 24, 21, 0.92))',
          border: '1px solid #1e3831',
          borderRadius: '16px',
          padding: '40px 30px',
          boxShadow: '0 20px 50px rgba(0,0,0,0.3)',
        }}
      >
        <div
          className="brandmark"
          style={{ width: '50px', height: '50px', fontSize: '24px', margin: '0 auto 16px' }}
        >
          404
        </div>
        <h1 style={{ fontSize: '24px', margin: '0 0 8px' }}>Page Not Found</h1>
        <p style={{ color: '#7e9790', fontSize: '14px', margin: '0 0 24px', lineHeight: '1.5' }}>
          The page or route you requested doesn't exist or may have been moved.
        </p>
        <Link
          to="/dashboard"
          className="primary"
          style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}
        >
          <Home size={16} /> Return to Dashboard
        </Link>
      </div>
    </div>
  );
}

export default NotFound;
