import type { ReactNode } from 'react';

import { type RequiredPermission, useCan } from '../model/permissions';

type CanProps = {
  permission: RequiredPermission;
  fallback?: ReactNode;
  children: ReactNode;
};

export function Can({ permission, fallback = null, children }: CanProps) {
  return useCan(permission) ? children : fallback;
}
