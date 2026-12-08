'use client';

import React, { createContext, useContext, useState } from 'react';
import type { UserRole } from '@/lib/status';
import { SAMPLE_ROLE_USERS, type SampleUser } from '@/lib/sample-data';

interface RolePreviewContextValue {
  role: UserRole;
  user: SampleUser;
  setRole: (role: UserRole) => void;
}

const RolePreviewContext = createContext<RolePreviewContextValue | null>(null);

export function RolePreviewProvider({ children }: { children: React.ReactNode }) {
  const [role, setRole] = useState<UserRole>('ORMAWA');

  return (
    <RolePreviewContext.Provider
      value={{
        role,
        user: SAMPLE_ROLE_USERS[role],
        setRole,
      }}
    >
      {children}
    </RolePreviewContext.Provider>
  );
}

export function useRolePreview(): RolePreviewContextValue {
  const ctx = useContext(RolePreviewContext);
  if (!ctx) {
    throw new Error('useRolePreview must be used within RolePreviewProvider');
  }
  return ctx;
}
