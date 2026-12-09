'use client';

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { UserRole } from '@/lib/status';
import { SAMPLE_ROLE_USERS, type SampleUser } from '@/lib/sample-data';

export interface ActiveUser extends SampleUser {
  organizationId?: string | null;
  signerCode?: string | null;
  qrColor?: string;
  showEmblem?: boolean;
}

interface AuthContextValue {
  role: UserRole;
  user: ActiveUser;
  loading: boolean;
  backendConfigured: boolean;
  isAuthenticated: boolean;
  setRole: (role: UserRole) => void;
  refreshUser: () => Promise<void>;
  updateUserLocal: (patch: Partial<ActiveUser>) => void;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function RolePreviewProvider({ children }: { children: React.ReactNode }) {
  const [fallbackRole, setFallbackRole] = useState<UserRole>('ORMAWA');
  const [authUser, setAuthUser] = useState<ActiveUser | null>(null);
  const [backendConfigured, setBackendConfigured] = useState(false);
  const [loading, setLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    try {
      const res = await fetch('/api/auth/me', { cache: 'no-store' });
      if (!res.ok) return;
      const data = (await res.json()) as { configured?: boolean; user?: ActiveUser | null };
      setBackendConfigured(Boolean(data.configured));
      setAuthUser(data.user ?? null);
    } catch {
      // Keep graceful state if offline
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshUser();
  }, [refreshUser]);

  const setRole = useCallback(
    (nextRole: UserRole) => {
      // Only allow client-side role switching when Supabase backend is not yet configured
      if (backendConfigured && authUser) return;
      setFallbackRole(nextRole);
    },
    [backendConfigured, authUser],
  );

  const updateUserLocal = useCallback((patch: Partial<ActiveUser>) => {
    setAuthUser((prev) => (prev ? { ...prev, ...patch } : prev));
  }, []);

  const signOut = useCallback(async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
    } catch {
      // ignore network error
    }
    setAuthUser(null);
  }, []);

  const activeUser: ActiveUser = authUser ?? {
    ...SAMPLE_ROLE_USERS[fallbackRole],
    qrColor: '#1E3A8A',
    showEmblem: true,
  };
  const activeRole: UserRole = authUser ? authUser.role : fallbackRole;

  return (
    <AuthContext.Provider
      value={{
        role: activeRole,
        user: activeUser,
        loading,
        backendConfigured,
        isAuthenticated: Boolean(authUser),
        setRole,
        refreshUser,
        updateUserLocal,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useRolePreview(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useRolePreview must be used within RolePreviewProvider');
  }
  return ctx;
}

export const useAuth = useRolePreview;
