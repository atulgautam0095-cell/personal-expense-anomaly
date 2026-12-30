import React, { useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Receipt,
  WalletCards,
  Target,
  BarChart3,
  Lightbulb,
  FileText,
  Settings,
  ShieldCheck,
  LogOut,
  Menu,
  X,
  Bell,
  Activity,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import ErrorBoundary from './ErrorBoundary';

export function Layout() {
  const { user, isAdmin, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  const navItems = [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/expenses', label: 'Expenses', icon: Receipt },
    { to: '/income', label: 'Income', icon: WalletCards },
    { to: '/budget', label: 'Budget', icon: BarChart3 },
    { to: '/anomalies', label: 'Anomalies', icon: Lightbulb },
    { to: '/financial-health', label: 'Financial Health', icon: Activity },
    { to: '/savings', label: 'Savings Goals', icon: Target },
    { to: '/reports', label: 'Reports', icon: FileText },
    { to: '/profile', label: 'Profile', icon: Settings },
  ];

  const currentPath = location.pathname.replace(/^\//, '') || 'dashboard';
  const cleanCrumb = currentPath
    .split('/')
    .filter(Boolean)
    .map((part) => part.replace(/-/g, ' '))
    .join(' / ') || 'dashboard';

  return (
    <div className="app">
      {/* Sidebar Navigation */}
      <aside className={sidebarOpen ? 'open' : ''}>
        <div className="brand">
          <div className="brandmark">₹</div>
          <div>
            <b>SpendWise</b>
            <span>AI Finance</span>
          </div>
          <button
            className="icon mobile"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close navigation"
          >
            <X size={18} />
          </button>
        </div>

        <nav>
          {navItems.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) => (isActive ? 'active' : '')}
            >
              <Icon size={18} />
              {label}
            </NavLink>
          ))}

          {isAdmin && (
            <NavLink
              to="/admin"
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) => (isActive ? 'active' : '')}
            >
              <ShieldCheck size={18} />
              Admin
            </NavLink>
          )}
        </nav>

        <div className="sidebar-bottom">
          <div className="user-chip">
            <div className="avatar">{user?.name?.[0] || 'U'}</div>
            <div>
              <b>{user?.name || 'User'}</b>
              <span>{user?.email || ''}</span>
            </div>
          </div>
          <button className="logout" onClick={handleLogout} type="button">
            <LogOut size={17} /> Sign out
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="main">
        <header className="topbar">
          <button
            className="icon mobile"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open navigation"
          >
            <Menu size={18} />
          </button>
          <div className="crumb">
            Personal Finance / <b style={{ textTransform: 'capitalize' }}>{cleanCrumb}</b>
          </div>
          <div className="top-actions">
            <button className="icon" type="button" aria-label="Notifications">
              <Bell size={19} />
            </button>
          </div>
        </header>

        {/* Global Outlet for routed pages */}
        <div className="content-container">
          <ErrorBoundary>
            <Outlet />
          </ErrorBoundary>
        </div>
      </main>
    </div>
  );
}

export default Layout;
