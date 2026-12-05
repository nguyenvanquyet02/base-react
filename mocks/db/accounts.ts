import type { ApiSchemas } from '@/shared/api';

export const MOCK_PASSWORD = 'Password123';

type MockAccount = ApiSchemas['CurrentUser'];

export const MOCK_ACCOUNTS: readonly MockAccount[] = [
  {
    id: 'account-admin',
    fullName: 'Quản Trị Viên',
    email: 'admin@example.com',
    permissions: [
      'contract.read',
      'contract.create',
      'contract.update',
      'contract.approve',
      'contract.cancel',
    ],
  },
  {
    id: 'account-staff',
    fullName: 'Nhân Viên',
    email: 'staff@example.com',
    permissions: ['contract.read'],
  },
  {
    // Tạo và sửa được hợp đồng nhưng không được duyệt, huỷ
    id: 'account-sales',
    fullName: 'Nhân Viên Kinh Doanh',
    email: 'sales@example.com',
    permissions: ['contract.read', 'contract.create', 'contract.update'],
  },
  {
    id: 'account-guest',
    fullName: 'Khách Nội Bộ',
    email: 'guest@example.com',
    permissions: [],
  },
];
