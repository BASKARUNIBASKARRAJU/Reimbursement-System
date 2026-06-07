import React, { createContext, useContext, useState, useEffect } from 'react';
import api, { setAccessToken, clearAccessToken } from '../api/axiosConfig';
import axios from 'axios';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [mustResetPassword, setMustResetPassword] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // On page load, use the refresh cookie to get a new access token silently
    axios.post('/api/auth/refresh', {}, { withCredentials: true })
      .then(res => {
        setAccessToken(res.data.token);
        return api.get('/auth/me');
      })
      .then(res => {
        setUser({ email: res.data.email, role: res.data.role, name: res.data.name });
        setMustResetPassword(!!res.data.mustResetPassword);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const login = (token, name, email, role, resetRequired) => {
    setAccessToken(token);
    setUser({ email, role, name });
    setMustResetPassword(!!resetRequired);
  };

  const clearResetFlag = () => setMustResetPassword(false);

  const logout = async () => {
    try { await api.post('/auth/logout'); } catch {}
    clearAccessToken();
    setUser(null);
    setMustResetPassword(false);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, mustResetPassword, clearResetFlag, loading }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
