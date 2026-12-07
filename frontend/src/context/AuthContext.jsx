import { createContext, useContext, useState } from 'react';

const AuthContext = createContext(null);

const DEFAULT_USER = {
  id: 'usr-001',
  name: 'Rajeshwari Devi',
  email: 'rajeshwari@ruralerp.org',
  role: 'Cluster Admin',
  clusterName: 'Kutch Handloom & Craft Cluster',
  avatarInitials: 'RD',
};

export const ROLES = [
  'Cluster Admin',
  'Production Supervisor',
  'Inventory Manager',
  'Artisan',
  'Accountant',
];

export function AuthProvider({ children }) {
  const [user, setUser] = useState(DEFAULT_USER);
  const [isAuthenticated, setIsAuthenticated] = useState(true);

  const login = (credentials) => {
    setUser({
      ...DEFAULT_USER,
      email: credentials.email || DEFAULT_USER.email,
      role: credentials.role || DEFAULT_USER.role,
    });
    setIsAuthenticated(true);
  };

  const register = (details) => {
    setUser({
      ...DEFAULT_USER,
      name: details.name || DEFAULT_USER.name,
      email: details.email || DEFAULT_USER.email,
      role: details.role || 'Cluster Admin',
      clusterName: details.clusterName || DEFAULT_USER.clusterName,
    });
    setIsAuthenticated(true);
  };

  const logout = () => {
    localStorage.removeItem('ruralerp_token');
    setUser(null);
    setIsAuthenticated(false);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated,
        login,
        register,
        logout,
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
