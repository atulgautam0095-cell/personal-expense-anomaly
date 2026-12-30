import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';

// Layout & Route Guards
import { Layout } from './components/Layout';
import { ProtectedRoute, AdminRoute, PublicRoute } from './components/ProtectedRoute';

// Pages
import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { Dashboard } from './pages/Dashboard';
import { Expenses } from './pages/Expenses';
import { Income } from './pages/Income';
import { Budget } from './pages/Budget';
import { Anomalies } from './pages/Anomalies';
import { FinancialHealth } from './pages/FinancialHealth';
import { Savings } from './pages/Savings';
import { Reports } from './pages/Reports';
import { Profile } from './pages/Profile';
import { Admin } from './pages/Admin';
import { NotFound } from './pages/NotFound';

export function App() {
  return (
    <Routes>
      {/* Public Authentication Routes */}
      <Route
        path="/login"
        element={
          <PublicRoute>
            <Login />
          </PublicRoute>
        }
      />
      <Route
        path="/register"
        element={
          <PublicRoute>
            <Register />
          </PublicRoute>
        }
      />

      {/* Authenticated Application Routes with Nested Layout */}
      <Route element={<ProtectedRoute />}>
        <Route element={<Layout />}>
          {/* Default redirect to /dashboard */}
          <Route path="/" element={<Navigate to="/dashboard" replace />} />

          {/* Primary Routes */}
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/expenses" element={<Expenses />} />
          <Route path="/income" element={<Income />} />

          {/* Budget & Aliases */}
          <Route path="/budget" element={<Budget />} />
          <Route path="/budgets" element={<Navigate to="/budget" replace />} />

          {/* Anomalies & Aliases */}
          <Route path="/anomalies" element={<Anomalies />} />
          <Route path="/insights" element={<Navigate to="/anomalies" replace />} />

          {/* Financial Health & Aliases */}
          <Route path="/financial-health" element={<FinancialHealth />} />
          <Route path="/forecast" element={<Navigate to="/financial-health" replace />} />

          {/* Savings Goals & Aliases */}
          <Route path="/savings" element={<Savings />} />
          <Route path="/goals" element={<Navigate to="/savings" replace />} />

          {/* Reports & Profile */}
          <Route path="/reports" element={<Reports />} />
          <Route path="/profile" element={<Profile />} />

          {/* Protected Admin Route */}
          <Route element={<AdminRoute />}>
            <Route path="/admin" element={<Admin />} />
          </Route>
        </Route>
      </Route>

      {/* Catch-all 404 Route */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

export default App;
