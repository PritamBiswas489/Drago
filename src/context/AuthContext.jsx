import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from 'react';
import api from '../config/frontApi.config';

const AuthContext = createContext(null);

export function AuthProvider({children}) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);

  const login = useCallback(async (email, password) => {
    console.log('Login response:', email, password);
    const response = await api.post('/auth/login', {email, password});
    const loginData = response.data?.data;

    console.log('Login response:', email, password);

    if (
      response.data?.status !== 'success' ||
      !loginData?.user ||
      typeof loginData.token !== 'string' ||
      !loginData.token
    ) {
      throw new Error(response.data?.message || 'Unable to log in.');
    }

    const tokenType = loginData.token_type || 'Bearer';
    api.defaults.headers.common.Authorization = `${tokenType} ${loginData.token}`;
    setUser(loginData.user);
    setToken(loginData.token);
    return loginData.user;
  }, []);

  const logout = useCallback(() => {
    delete api.defaults.headers.common.Authorization;
    setUser(null);
    setToken(null);
  }, []);

  const value = useMemo(
    () => ({
      user,
      token,
      isAuthenticated: Boolean(token),
      login,
      logout,
    }),
    [login, logout, token, user],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
