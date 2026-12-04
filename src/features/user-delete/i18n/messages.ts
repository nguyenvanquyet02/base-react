import { defineMessages } from '@/shared/i18n';

export const userDeleteMessages = defineMessages(
  {
    title: 'Xoá người dùng?',
    description: '{{name}} sẽ bị xoá vĩnh viễn. Thao tác này không hoàn tác được.',
    deleted: 'Đã xoá {{name}}',
  },
  {
    title: 'Delete user?',
    description: '{{name}} will be permanently deleted. This cannot be undone.',
    deleted: 'Deleted {{name}}',
  },
);
