import { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export const ROLES = [
  'CLUSTER_ADMIN',
  'PRODUCTION_SUPERVISOR',
  'INVENTORY_MANAGER',
  'ARTISAN',
  'ACCOUNTANT',
];

export const ROLE_LABELS = {
  CLUSTER_ADMIN: 'Cluster Admin',
  PRODUCTION_SUPERVISOR: 'Production Supervisor',
  INVENTORY_MANAGER: 'Inventory Manager',
  ARTISAN: 'Artisan',
  ACCOUNTANT: 'Accountant',
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initAuth = async () => {
      try {
        const res = await api.get('/auth/me');
        if (res.data?.success) {
          setUser(res.data.user);
        }
      } catch {
        localStorage.removeItem('ruralerp_token');
        setUser(null);
      } finally {
        setLoading(false);
      }
    };
    initAuth();
  }, []);

  const login = async (credentials) => {
    const res = await api.post('/auth/login', credentials);
    if (res.data?.token) {
      localStorage.setItem('ruralerp_token', res.data.token);
    }
    setUser(res.data.user);
    return res.data;
  };

  const register = async (details) => {
    const res = await api.post('/auth/register', details);
    if (res.data?.token) {
      localStorage.setItem('ruralerp_token', res.data.token);
    }
    setUser(res.data.user);
    return res.data;
  };

  const logout = async () => {
    try {
      await api.post('/auth/logout');
    } catch {
      // Ignore network errors on logout
    } finally {
      localStorage.removeItem('ruralerp_token');
      setUser(null);
    }
  };

  const updateUserState = (updatedUser) => {
    setUser(updatedUser);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: Boolean(user),
        login,
        register,
        logout,
        updateUserState,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
