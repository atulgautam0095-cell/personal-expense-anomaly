import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api, { onAuthError } from '../lib/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('token') || null);
  const [user, setUser] = useState(() => {
    try {
      const stored = localStorage.getItem('user');
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  });
  const [isLoadingAuth, setIsLoadingAuth] = useState(true);
  const [sessionMessage, setSessionMessage] = useState('');

  // Handle centralized 401 / session expiry
  useEffect(() => {
    const unsubscribe = onAuthError((msg) => {
      setToken(null);
      setUser(null);
      setSessionMessage(msg || 'Your session has expired. Please log in again.');
    });

    const handleCustomEvent = (e) => {
      setToken(null);
      setUser(null);
      if (e.detail?.message) {
        setSessionMessage(e.detail.message);
      }
    };

    window.addEventListener('auth:expired', handleCustomEvent);

    return () => {
      unsubscribe();
      window.removeEventListener('auth:expired', handleCustomEvent);
    };
  }, []);

  // Validate or restore authentication session on app start
  useEffect(() => {
    let isMounted = true;

    async function restoreSession() {
      const savedToken = localStorage.getItem('token');
      if (!savedToken) {
        if (isMounted) {
          setToken(null);
          setUser(null);
          setIsLoadingAuth(false);
        }
        return;
      }

      try {
        const res = await api.get('/auth/me');
        if (isMounted) {
          const freshUser = res.data?.user || res.data;
          setUser(freshUser);
          localStorage.setItem('user', JSON.stringify(freshUser));
        }
      } catch (err) {
        // If 401 or invalid token, clean up credentials
        if (isMounted && err.response?.status === 401) {
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          setToken(null);
          setUser(null);
        }
      } finally {
        if (isMounted) {
          setIsLoadingAuth(false);
        }
      }
    }

    restoreSession();

    return () => {
      isMounted = false;
    };
  }, []);

  const login = useCallback(async (email, password) => {
    setSessionMessage('');
    const res = await api.post('/auth/login', { email, password });
    const { token: newToken, user: newUser } = res.data;
    localStorage.setItem('token', newToken);
    localStorage.setItem('user', JSON.stringify(newUser));
    setToken(newToken);
    setUser(newUser);
    return newUser;
  }, []);

  const register = useCallback(async (name, email, password) => {
    setSessionMessage('');
    const res = await api.post('/auth/register', { name, email, password });
    const { token: newToken, user: newUser } = res.data;
    localStorage.setItem('token', newToken);
    localStorage.setItem('user', JSON.stringify(newUser));
    setToken(newToken);
    setUser(newUser);
    return newUser;
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setToken(null);
    setUser(null);
    setSessionMessage('');
  }, []);

  const clearSessionMessage = useCallback(() => {
    setSessionMessage('');
  }, []);

  const value = {
    user,
    token,
    isAuthenticated: Boolean(token && user),
    isAdmin: user?.role === 'admin',
    isLoadingAuth,
    sessionMessage,
    clearSessionMessage,
    login,
    register,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
