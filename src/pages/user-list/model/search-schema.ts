import * as z from 'zod';

import { USER_SORT_FIELDS, USER_STATUSES, type UserListParams } from '@/entities/user';

import { tableSearchShape } from '@/shared/lib/url-state';

export const userListSearchSchema = z.object({
  ...tableSearchShape,
  status: z.enum(USER_STATUSES).optional().catch(undefined),
  sortBy: z.enum(USER_SORT_FIELDS).optional().catch(undefined),
});

export type UserListSearch = z.output<typeof userListSearchSchema>;

/**
 * Tham số gửi API (và làm query key). Chỉ lấy field đã khai báo: param lạ trên URL không
 * được lọt vào request hay tạo cache riêng.
 */
export function toUserListParams(search: UserListSearch): UserListParams {
  const { page, pageSize, q, status, sortBy, sortOrder } = search;
  return { page, pageSize, q, status, sortBy, sortOrder };
}
