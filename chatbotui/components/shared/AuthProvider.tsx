'use client';

import { useEffect } from 'react';
import { useAuthStore } from '@/store/auth.store';
import { authApi } from '@/lib/api';

/**
 * AuthProvider — runs once on mount, silently fetches /auth/me
 * to hydrate the auth store from the httpOnly cookie session.
 */
export function AuthProvider({ children }: { children: React.ReactNode }) {
  const { setUser, setLoading } = useAuthStore();

  useEffect(() => {
    const hydrate = async () => {
      try {
        const { data } = await authApi.getMe();
        setUser(data);
      } catch {
        setUser(null);
      }
    };
    hydrate();
  }, [setUser]);

  return <>{children}</>;
}
