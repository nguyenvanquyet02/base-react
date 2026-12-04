import type { ApiSchemas } from '@/shared/api';

export const MOCK_PASSWORD = 'Password123';

type MockAccount = ApiSchemas['CurrentUser'];

export const MOCK_ACCOUNTS: readonly MockAccount[] = [
  {
    id: 'account-admin',
    fullName: 'Quản Trị Viên',
    email: 'admin@example.com',
    permissions: ['user.read', 'user.create', 'user.update', 'user.delete'],
  },
  {
    id: 'account-staff',
    fullName: 'Nhân Viên',
    email: 'staff@example.com',
    permissions: ['user.read'],
  },
  {
    id: 'account-guest',
    fullName: 'Khách Nội Bộ',
    email: 'guest@example.com',
    permissions: [],
  },
];
