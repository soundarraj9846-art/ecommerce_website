import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import api from '../api/axios';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('shopease_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [token, setToken] = useState(() => localStorage.getItem('shopease_token'));
  const [loading, setLoading] = useState(Boolean(localStorage.getItem('shopease_token')));

  const saveSession = useCallback((nextToken, nextUser) => {
    localStorage.setItem('shopease_token', nextToken);
    localStorage.setItem('shopease_user', JSON.stringify(nextUser));
    setToken(nextToken);
    setUser(nextUser);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('shopease_token');
    localStorage.removeItem('shopease_user');
    setToken(null);
    setUser(null);
  }, []);

  // Verify saved token against the backend on app startup
  useEffect(() => {
    let active = true;

    async function verifySession() {
      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const { data } = await api.get('/auth/me');
        if (active && data.user) {
          setUser(data.user);
          localStorage.setItem('shopease_user', JSON.stringify(data.user));
        }
      } catch {
        if (active) {
          logout();
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    verifySession();
    return () => {
      active = false;
    };
  }, [token, logout]);

  // Listen for global 401 unauthorized events triggered by Axios interceptor
  useEffect(() => {
    const handleUnauthorized = () => logout();
    window.addEventListener('shopease:unauthorized', handleUnauthorized);
    return () => window.removeEventListener('shopease:unauthorized', handleUnauthorized);
  }, [logout]);

  const login = useCallback(
    async (email, password) => {
      const { data } = await api.post('/auth/login', { email, password });
      saveSession(data.token, data.user);
      return data.user;
    },
    [saveSession]
  );

  const register = useCallback(
    async (name, email, password) => {
      const { data } = await api.post('/auth/register', { name, email, password });
      saveSession(data.token, data.user);
      return data.user;
    },
    [saveSession]
  );

  const value = {
    user,
    token,
    loading,
    isAuthenticated: Boolean(user && token),
    isAdmin: user?.role === 'admin',
    login,
    register,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used inside an AuthProvider');
  }
  return context;
}
