import React, { createContext, useContext, useState } from 'react';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(() => localStorage.getItem('wanderlog_token'));
  const [userEmail, setUserEmail] = useState(() => localStorage.getItem('wanderlog_user') || 'Guest');

  const login = (authToken, email) => {
    setToken(authToken);
    setUserEmail(email);
    localStorage.setItem('wanderlog_token', authToken);
    localStorage.setItem('wanderlog_user', email);
  };

  const logout = () => {
    setToken(null);
    setUserEmail('Guest');
    localStorage.removeItem('wanderlog_token');
    localStorage.removeItem('wanderlog_user');
  };

  return (
    <AuthContext.Provider value={{ isAuthenticated: !!token, token, userEmail, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
