import { useCallback } from 'react';
import { useQuery } from '@tanstack/react-query';

import { sessionQueries } from '../api/session-queries';
import type { Permission } from './types';

/** Một quyền, hoặc danh sách quyền mà người dùng phải có ĐỦ. */
export type RequiredPermission = Permission | readonly Permission[];

export function hasPermission(
  granted: readonly Permission[],
  required: RequiredPermission,
): boolean {
  const list = typeof required === 'string' ? [required] : required;
  return list.every((permission) => granted.includes(permission));
}

/** Hàm kiểm tra quyền, dùng khi cần lọc một danh sách (menu, cột, action). */
export function usePermissionCheck(): (required: RequiredPermission) => boolean {
  const { data: user } = useQuery(sessionQueries.me());

  return useCallback(
    (required) => user !== undefined && hasPermission(user.permissions, required),
    [user],
  );
}

/**
 * Chỉ dùng để ẩn/hiện giao diện. Việc chặn thật phải nằm ở backend.
 */
export function useCan(required: RequiredPermission): boolean {
  return usePermissionCheck()(required);
}
