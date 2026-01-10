import React, { createContext, useContext, useState, ReactNode } from 'react';
import apiClient from '../api/apiClient';

interface AuthContextType {
  token: string | null;
  login: (token: string) => void;
  logout: () => void;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [token, setToken] = useState<string | null>(localStorage.getItem('authToken'));

  const login = (newToken: string) => {
    localStorage.setItem('authToken', newToken);
    setToken(newToken);
    // also set axios default header immediately so subsequent requests during navigation include it
    try {
      (apiClient.defaults.headers as any).Authorization = `Bearer ${newToken}`;
    } catch (e) {
      // ignore
    }
  };

  // debug helper: log auth changes in development
  if (import.meta.env.DEV) {
    // eslint-disable-next-line no-console
    console.debug('[Auth] token updated', token, 'isAuthenticated=', !!token);
  }

  const logout = () => {
    localStorage.removeItem('authToken');
    setToken(null);
    try {
      if (apiClient.defaults?.headers) {
        (apiClient.defaults.headers as any).Authorization = undefined;
      }
    } catch (e) {}
  };

  return (
    <AuthContext.Provider value={{
      token,
      login,
      logout,
      isAuthenticated: !!token
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};