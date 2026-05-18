import { createContext, useCallback, useEffect, useMemo, useState } from 'react';

import { authApi } from '../api/authApi';
import { storage } from '../utils/storage';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => storage.getUser());
  const [token, setToken] = useState(() => storage.getToken());
  const [loading, setLoading] = useState(Boolean(storage.getToken()));

  // Saat first load, jika ada token tapi belum tahu user, fetch /auth/me
  useEffect(() => {
    let active = true;
    const hydrate = async () => {
      if (!token) {
        setLoading(false);
        return;
      }
      try {
        const res = await authApi.me();
        if (!active) return;
        const fresh = res?.data;
        if (fresh) {
          const minimal = {
            id: fresh.id,
            username: fresh.username,
            nama: fresh.nama,
            role: fresh.role,
            dosen_id: fresh.dosen_id,
            mahasiswa_id: fresh.mahasiswa_id,
          };
          setUser(minimal);
          storage.setUser(minimal);
        }
      } catch {
        if (!active) return;
        storage.clear();
        setUser(null);
        setToken(null);
      } finally {
        if (active) setLoading(false);
      }
    };
    hydrate();
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const login = useCallback(async ({ username, password }) => {
    const res = await authApi.login({ username, password });
    const payload = res?.data;
    if (!payload?.token || !payload?.user) {
      throw new Error('Response login tidak valid');
    }
    storage.setToken(payload.token);
    storage.setUser(payload.user);
    setToken(payload.token);
    setUser(payload.user);
    return payload.user;
  }, []);

  const logout = useCallback(() => {
    storage.clear();
    setToken(null);
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({
      user,
      token,
      loading,
      isAuthenticated: Boolean(token && user),
      login,
      logout,
      setUser,
    }),
    [user, token, loading, login, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
