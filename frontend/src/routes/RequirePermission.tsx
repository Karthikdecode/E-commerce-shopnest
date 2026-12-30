import { Alert } from '@mui/material';
import type { ReactNode } from 'react';
import { useAuth } from '../context/AuthContext';

/** Blocks a page when the role does not have the permission (the backend checks too). */
export default function RequirePermission({ permission, children }: { permission: string; children: ReactNode }) {
  const { can } = useAuth();
  if (!can(permission)) return <Alert severity="warning">You do not have access to this page.</Alert>;
  return <>{children}</>;
}
