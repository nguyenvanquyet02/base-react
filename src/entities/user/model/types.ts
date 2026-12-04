import type { ApiSchemas } from '@/shared/api';

export type UserRole = ApiSchemas['UserRole'];
export type UserStatus = ApiSchemas['UserStatus'];
export type UserSortField = 'createdAt' | 'name' | 'email';

export const USER_ROLES = ['admin', 'manager', 'staff'] as const satisfies readonly UserRole[];
export const USER_STATUSES = ['active', 'inactive'] as const satisfies readonly UserStatus[];
/** Giá trị `sortBy` mà API chấp nhận */
export const USER_SORT_FIELDS = ['createdAt', 'name', 'email'] as const;

/** Domain model: UI chỉ dùng type này, không dùng DTO. */
export type User = {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  status: UserStatus;
  createdAt: Date;
  updatedAt: Date;
};

/** Dữ liệu người dùng nhập khi tạo hoặc sửa */
export type UserDraft = Pick<User, 'name' | 'email' | 'role' | 'status'>;

export type UserListParams = {
  page: number;
  pageSize: number;
  q?: string | undefined;
  status?: UserStatus | undefined;
  sortBy?: UserSortField | undefined;
  sortOrder?: 'asc' | 'desc' | undefined;
};
