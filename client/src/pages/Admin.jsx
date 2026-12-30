import React, { useEffect, useState, useCallback } from 'react';
import api from '../lib/api';
import { Page, Stat, Card, money } from '../components/UI';
import { PageLoader, ErrorState, EmptyState } from '../components/Loaders';
import { ShieldCheck, Users, Receipt, AlertOctagon } from 'lucide-react';

export function Admin() {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadAdminData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [sRes, uRes] = await Promise.all([
        api.get('/admin/stats'),
        api.get('/admin/users'),
      ]);
      setStats(sRes.data);
      setUsers(Array.isArray(uRes.data) ? uRes.data : []);
    } catch (err) {
      console.error('Admin fetch error:', err);
      setError(err.response?.data?.message || 'Failed to load administrative management data.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    loadAdminData().catch(() => {});
    return () => {
      active = false;
    };
  }, [loadAdminData]);

  const toggleUserRole = async (user) => {
    const newRole = user.role === 'admin' ? 'user' : 'admin';
    if (!window.confirm(`Change ${user.name}'s role to ${newRole}?`)) return;

    try {
      await api.patch(`/admin/users/${user._id}/role`, { role: newRole });
      await loadAdminData();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update user role');
    }
  };

  return (
    <Page
      title="Admin Console"
      subtitle="Monitor application activity, transaction metrics and manage authorized users."
    >
      {loading ? (
        <PageLoader text="Loading administrative dashboard metrics…" />
      ) : error ? (
        <ErrorState message={error} onRetry={loadAdminData} />
      ) : (
        <>
          <div className="stats">
            <Stat
              label="Registered Users"
              value={stats?.users ?? 0}
              delta="Active accounts"
              icon={<Users size={18} />}
            />
            <Stat
              label="Stored Transactions"
              value={stats?.expenses ?? 0}
              delta="Recorded expenses"
              icon={<Receipt size={18} />}
            />
            <Stat
              label="Detected Anomalies"
              value={stats?.anomalies ?? 0}
              delta="Flagged by ML model"
              icon={<AlertOctagon size={18} />}
            />
            <Stat
              label="System Security"
              value="Enforced"
              delta="JWT + Bcrypt"
              icon={<ShieldCheck size={18} />}
            />
          </div>

          <Card title={`System Users (${users.length})`}>
            {users.length === 0 ? (
              <EmptyState text="No users found." />
            ) : (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Email</th>
                      <th>Role</th>
                      <th>Joined Date</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((u) => (
                      <tr key={u._id || Math.random()}>
                        <td>{u.name}</td>
                        <td>{u.email}</td>
                        <td>
                          <span
                            className="pill"
                            style={{
                              background: u.role === 'admin' ? '#274b3f' : '#142721',
                              color: u.role === 'admin' ? '#7cf2b4' : '#8fa8a1',
                            }}
                          >
                            {u.role}
                          </span>
                        </td>
                        <td>{u.createdAt ? new Date(u.createdAt).toLocaleDateString() : '—'}</td>
                        <td>
                          <button
                            className="secondary"
                            style={{ padding: '4px 10px', fontSize: '11px' }}
                            type="button"
                            onClick={() => toggleUserRole(u)}
                          >
                            Toggle to {u.role === 'admin' ? 'User' : 'Admin'}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        </>
      )}
    </Page>
  );
}

export default Admin;
