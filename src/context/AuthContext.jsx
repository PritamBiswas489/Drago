import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import authApi from '../config/authApi.config';
import api from '../config/frontApi.config';

const AuthContext = createContext(null);
const AUTH_STORAGE_KEY = '@drago/auth-session';

export function AuthProvider({children}) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [isAuthReady, setIsAuthReady] = useState(false);

  useEffect(() => {
    let isMounted = true;

    const restoreSession = async () => {
      try {
        const storedSession = await AsyncStorage.getItem(AUTH_STORAGE_KEY);
        if (!storedSession) {
          return;
        }

        const session = JSON.parse(storedSession);
        if (
          !session?.user ||
          typeof session.token !== 'string' ||
          !session.token
        ) {
          throw new Error('Stored login session is invalid.');
        }

        if (isMounted) {
          const tokenType =
            typeof session.tokenType === 'string' && session.tokenType
              ? session.tokenType
              : 'Bearer';
          const authorization = `${tokenType} ${session.token}`;
          authApi.defaults.headers.common.Authorization = authorization;
          api.defaults.headers.common.Authorization = authorization;
          setUser(session.user);
          setToken(session.token);
        }
      } catch (error) {
        console.error('Unable to restore login session:', error);
      } finally {
        if (isMounted) {
          setIsAuthReady(true);
        }
      }
    };

    restoreSession();
    return () => {
      isMounted = false;
    };
  }, []);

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
    await AsyncStorage.setItem(
      AUTH_STORAGE_KEY,
      JSON.stringify({
        user: loginData.user,
        token: loginData.token,
        tokenType,
      }),
    );
    authApi.defaults.headers.common.Authorization = authorization;
    api.defaults.headers.common.Authorization = authorization;
    setUser(loginData.user);
    setToken(loginData.token);
    return loginData.user;
  }, []);

  const logout = useCallback(async ({localOnly = false} = {}) => {
    console.log('Logging out user:', token);
    if (token && !localOnly) {
      const response = await authApi.post('/auth/logout');
      console.log('Logout response:', response);
      if (response.data?.status !== 'success') {
        throw new Error(response.data?.message || 'Unable to log out.');
      }
    }

    await AsyncStorage.removeItem(AUTH_STORAGE_KEY);
    delete authApi.defaults.headers.common.Authorization;
    delete api.defaults.headers.common.Authorization;
    setUser(null);
    setToken(null);
  }, [token]);

  const value = useMemo(
    () => ({
      user,
      token,
      isAuthReady,
      isAuthenticated: Boolean(token),
      login,
      logout,
    }),
    [isAuthReady, login, logout, token, user],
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
