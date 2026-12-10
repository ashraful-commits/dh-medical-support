'use client';
import { createContext, useCallback, useContext, useEffect, useState } from 'react';

const AuthCtx = createContext({ user: null, ready: false, refresh: async () => {} });

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);

  const refresh = useCallback(async () => {
    try {
      const response = await fetch('/api/auth', { cache: 'no-store' });
      const data = await response.json();
      setUser(data.user || null);
    } catch {
      setUser(null);
    } finally {
      setReady(true);
    }
  }, []);

  useEffect(() => {
    refresh();
    window.addEventListener('dh:auth-changed', refresh);
    return () => window.removeEventListener('dh:auth-changed', refresh);
  }, [refresh]);

  return <AuthCtx.Provider value={{ user, ready, refresh }}>{children}</AuthCtx.Provider>;
}

export function useAuth() {
  return useContext(AuthCtx);
}
