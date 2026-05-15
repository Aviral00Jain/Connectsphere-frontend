import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authService } from '../api/authService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    async function initializeAuth() {
      try {
        const currentUser = await authService.validateToken();
        if (isMounted && currentUser) {
          setUser(currentUser);
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    initializeAuth();
    return () => {
      isMounted = false;
    };
  }, []);

  const login = useCallback(async (email, password) => {
    const result = await authService.login({ email, password });
    setUser(result.user);
    return result;
  }, []);

  const register = useCallback(async (data) => {
    const result = await authService.register(data);
    setUser(result.user);
    return result;
  }, []);

  const loginOAuth = useCallback(async (provider, payload) => {
    const result = await authService.loginOAuth(provider, payload);
    setUser(result.user);
    return result;
  }, []);

  const logout = useCallback(() => {
    authService.logout();
    setUser(null);
  }, []);

  const updateProfile = useCallback(async (updates) => {
    if (!user) return;
    const updated = await authService.updateProfile(user.userId, updates);
    setUser(updated);
    return updated;
  }, [user]);

  const refreshUser = useCallback(async () => {
    const current = await authService.validateToken();
    if (current) setUser(current);
  }, []);

  const value = {
    user,
    loading,
    isAuthenticated: !!user,
    isAdmin: user?.role === 'ADMIN',
    login,
    register,
    loginOAuth,
    logout,
    updateProfile,
    refreshUser,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}

export default AuthContext;
