import { defineMessages } from '@/shared/i18n';

export const userListMessages = defineMessages(
  {
    title: 'Người dùng',
    detailTitle: 'Chi tiết',
    description: 'Quản lý tài khoản nội bộ.',
    addUser: 'Thêm người dùng',
    searchLabel: 'Tìm theo tên hoặc email',
    allStatuses: 'Tất cả trạng thái',
    noMatches: 'Không tìm thấy người dùng phù hợp',
    actionsColumn: 'Thao tác',
    rowActions: 'Thao tác với {{name}}',
    toggleStatus: 'Kích hoạt {{name}}',
  },
  {
    title: 'Users',
    detailTitle: 'Details',
    description: 'Manage internal accounts.',
    addUser: 'Add user',
    searchLabel: 'Search by name or email',
    allStatuses: 'All statuses',
    noMatches: 'No matching users',
    actionsColumn: 'Actions',
    rowActions: 'Actions for {{name}}',
    toggleStatus: 'Activate {{name}}',
  },
);
