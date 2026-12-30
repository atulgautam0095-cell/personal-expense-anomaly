import React from 'react';
import { useAuth } from '../context/AuthContext';
import { Page, Card } from '../components/UI';
import { ShieldCheck, UserCheck, KeyRound, LogOut } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export function Profile() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <Page title="User Profile" subtitle="Account credentials, roles and system security posture.">
      <div className="grid two">
        <Card title="Account Details">
          <div className="profile" style={{ marginBottom: '24px' }}>
            <div className="avatar big">{user?.name?.[0] || 'U'}</div>
            <div>
              <h2 style={{ fontSize: '20px', color: '#eaf2ef', margin: '0 0 4px' }}>
                {user?.name || 'Authorized User'}
              </h2>
              <p style={{ color: '#8fa8a1', margin: '0 0 10px', fontSize: '13px' }}>
                {user?.email || 'user@example.com'}
              </p>
              <span className="pill" style={{ textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                {user?.role || 'user'}
              </span>
            </div>
          </div>

          <div style={{ borderTop: '1px solid #1a352e', paddingTop: '18px' }}>
            <button
              className="secondary"
              onClick={handleLogout}
              type="button"
              style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}
            >
              <LogOut size={16} /> Sign out of SpendWise
            </button>
          </div>
        </Card>

        <Card title="Security Architecture">
          <div style={{ display: 'grid', gap: '14px' }}>
            <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
              <div
                style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: '10px',
                  background: '#153229',
                  color: '#7cf2b4',
                  display: 'grid',
                  placeItems: 'center',
                  flexShrink: 0,
                }}
              >
                <ShieldCheck size={20} />
              </div>
              <div>
                <b style={{ display: 'block', fontSize: '14px', color: '#eaf2ef', marginBottom: '3px' }}>
                  JWT Token Authentication
                </b>
                <span style={{ fontSize: '12px', color: '#7e9790', lineHeight: '1.4' }}>
                  Stateless signed JSON Web Tokens provide authenticated API access across client sessions.
                </span>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
              <div
                style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: '10px',
                  background: '#153229',
                  color: '#7cf2b4',
                  display: 'grid',
                  placeItems: 'center',
                  flexShrink: 0,
                }}
              >
                <KeyRound size={20} />
              </div>
              <div>
                <b style={{ display: 'block', fontSize: '14px', color: '#eaf2ef', marginBottom: '3px' }}>
                  Bcrypt Password Hashing
                </b>
                <span style={{ fontSize: '12px', color: '#7e9790', lineHeight: '1.4' }}>
                  Passwords are cryptographic salted and hashed with high-cost factor salt rounds.
                </span>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
              <div
                style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: '10px',
                  background: '#153229',
                  color: '#7cf2b4',
                  display: 'grid',
                  placeItems: 'center',
                  flexShrink: 0,
                }}
              >
                <UserCheck size={20} />
              </div>
              <div>
                <b style={{ display: 'block', fontSize: '14px', color: '#eaf2ef', marginBottom: '3px' }}>
                  Role-Based Access Control
                </b>
                <span style={{ fontSize: '12px', color: '#7e9790', lineHeight: '1.4' }}>
                  Administrative endpoints are strictly gated by middleware on both client routing and server APIs.
                </span>
              </div>
            </div>
          </div>
        </Card>
      </div>
    </Page>
  );
}

export default Profile;
