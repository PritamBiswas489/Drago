import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from 'react';
import authApi from '../config/authApi.config';
import api from '../config/frontApi.config';

const AuthContext = createContext(null);

export function AuthProvider({children}) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);

  const login = useCallback(async (email, password) => {
    const response = await authApi.post('/auth/login', {email, password});
    const loginData = response.data?.data;

    if (
      response.data?.status !== 'success' ||
      !loginData?.user ||
      typeof loginData.token !== 'string' ||
      !loginData.token
    ) {
      throw new Error(response.data?.message || 'Unable to log in.');
    }

    const tokenType = loginData.token_type || 'Bearer';
    const authorization = `${tokenType} ${loginData.token}`;
    authApi.defaults.headers.common.Authorization = authorization;
    api.defaults.headers.common.Authorization = authorization;
    setUser(loginData.user);
    setToken(loginData.token);
    return loginData.user;
  }, []);

  const logout = useCallback(async () => {
    console.log('Logging out user:', token);
    if (token) {
      const response = await authApi.post('/auth/logout');
      console.log('Logout response:', response);
      if (response.data?.status !== 'success') {
        throw new Error(response.data?.message || 'Unable to log out.');
      }
    }

    delete authApi.defaults.headers.common.Authorization;
    delete api.defaults.headers.common.Authorization;
    setUser(null);
    setToken(null);
  }, [token]);

  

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
