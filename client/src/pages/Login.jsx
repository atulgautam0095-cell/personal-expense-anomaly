import React, { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Field } from '../components/UI';

export function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, sessionMessage, clearSessionMessage } = useAuth();

  const [form, setForm] = useState({
    email: 'admin@example.com',
    password: 'Admin@123',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(form.email, form.password);
      const from = location.state?.from?.pathname || '/dashboard';
      navigate(from, { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth">
      <div className="auth-card">
        <div className="brand center">
          <div className="brandmark">₹</div>
          <div>
            <b>SpendWise</b>
            <span>AI Finance</span>
          </div>
        </div>

        <h1>Welcome back</h1>
        <p>See what changed in your spending today.</p>

        {sessionMessage && (
          <div className="error" style={{ background: '#25351a', borderColor: '#48682a', color: '#b9f48f' }}>
            {sessionMessage}
          </div>
        )}

        {error && <div className="error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <Field
            label="Email"
            type="email"
            value={form.email}
            onChange={(v) => {
              if (sessionMessage) clearSessionMessage();
              setForm({ ...form, email: v });
            }}
            placeholder="admin@example.com"
          />
          <Field
            label="Password"
            type="password"
            value={form.password}
            onChange={(v) => {
              if (sessionMessage) clearSessionMessage();
              setForm({ ...form, password: v });
            }}
            placeholder="••••••••"
          />

          <button className="primary full" type="submit" disabled={loading}>
            {loading ? 'Signing in…' : 'Sign in'}
          </button>
        </form>

        <p className="auth-link">
          New here? <Link to="/register">Create an account</Link>
        </p>
      </div>
    </div>
  );
}

export default Login;
