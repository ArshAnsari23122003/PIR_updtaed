import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('pir_token');
    if (!token) {
      setLoading(false);
      return;
    }

    api
      .get('/auth/me')
      .then((data) => setUser(data.user))
      .catch(() => {
        localStorage.removeItem('pir_token');
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, []);

  const login = async (email, password) => {
    const data = await api.post('/auth/login', { email, password });
    localStorage.setItem('pir_token', data.token);
    setUser(data.user);
    window.dispatchEvent(new CustomEvent('pir:toast', { detail: { title: 'Signed In', description: `Welcome back, ${data.user.name}!` } }));
    return data.user;
  };

  const register = async (payload) => {
    const data = await api.post('/auth/register', payload);
    localStorage.setItem('pir_token', data.token);
    setUser(data.user);
    window.dispatchEvent(new CustomEvent('pir:toast', { detail: { title: 'Account Created', description: `Welcome to print it red, ${data.user.name}!` } }));
    return data.user;
  };

  const logout = () => {
    localStorage.removeItem('pir_token');
    setUser(null);
    window.dispatchEvent(new CustomEvent('pir:toast', { detail: { title: 'Logged Out', description: 'You have been signed out safely.' } }));
  };

  return (
    <AuthContext.Provider value={{ user, setUser, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);