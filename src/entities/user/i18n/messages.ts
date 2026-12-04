import { defineMessages } from '@/shared/i18n';

export const userMessages = defineMessages(
  {
    fields: {
      name: 'Họ và tên',
      email: 'Email',
      role: 'Vai trò',
      status: 'Trạng thái',
      createdAt: 'Ngày tạo',
      updatedAt: 'Cập nhật lần cuối',
    },
    roles: {
      admin: 'Quản trị',
      manager: 'Quản lý',
      staff: 'Nhân viên',
    },
    statuses: {
      active: 'Đang hoạt động',
      inactive: 'Ngưng hoạt động',
    },
  },
  {
    fields: {
      name: 'Full name',
      email: 'Email',
      role: 'Role',
      status: 'Status',
      createdAt: 'Created',
      updatedAt: 'Last updated',
    },
    roles: {
      admin: 'Admin',
      manager: 'Manager',
      staff: 'Staff',
    },
    statuses: {
      active: 'Active',
      inactive: 'Inactive',
    },
  },
);
