import { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { adminLogin, getProfile } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => sessionStorage.getItem('jwt_token') || '');
  const [username, setUsername] = useState(() => sessionStorage.getItem('admin_user') || '');
  const [isAuthenticated, setIsAuthenticated] = useState(
    () => sessionStorage.getItem('admin_auth') === 'true' && Boolean(sessionStorage.getItem('jwt_token'))
  );
  const [profile, setProfile] = useState(null);

  const logout = useCallback(() => {
    sessionStorage.removeItem('admin_auth');
    sessionStorage.removeItem('admin_user');
    sessionStorage.removeItem('jwt_token');
    setToken('');
    setUsername('');
    setProfile(null);
    setIsAuthenticated(false);
  }, []);

  const refreshProfile = useCallback(
    async (userOverride) => {
      const targetUser = userOverride || sessionStorage.getItem('admin_user');
      if (!targetUser || !sessionStorage.getItem('jwt_token')) return null;
      try {
        const data = await getProfile(targetUser);
        setProfile(data);
        return data;
      } catch (err) {
        if (err?.status === 401 || err?.status === 403) {
          logout();
        }
        return null;
      }
    },
    [logout]
  );

  useEffect(() => {
    if (isAuthenticated && username && !profile) {
      refreshProfile(username);
    }
  }, [isAuthenticated, username, profile, refreshProfile]);

  const login = useCallback(async (user, password) => {
    const data = await adminLogin(user, password);
    if (data.success && data.token) {
      sessionStorage.setItem('admin_auth', 'true');
      sessionStorage.setItem('admin_user', data.user?.username || user);
      sessionStorage.setItem('jwt_token', data.token);
      setToken(data.token);
      setUsername(data.user?.username || user);
      setIsAuthenticated(true);
      return { success: true, user: data.user };
    }
    return { success: false, message: data.message || 'Invalid credentials' };
  }, []);

  return (
    <AuthContext.Provider
      value={{
        token,
        username,
        isAuthenticated,
        profile,
        role: profile?.role || '',
        login,
        logout,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
