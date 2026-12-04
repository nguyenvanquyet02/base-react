import { defineMessages } from '@/shared/i18n';

export const userUpsertMessages = defineMessages(
  {
    createTitle: 'Thêm người dùng',
    editTitle: 'Sửa người dùng',
    description: 'Mọi trường đều bắt buộc.',
    created: 'Đã tạo người dùng',
    updated: 'Đã lưu thay đổi',
    discard: {
      title: 'Bỏ thay đổi?',
      description: 'Những gì bạn vừa sửa sẽ không được lưu.',
      confirm: 'Bỏ thay đổi',
      keep: 'Sửa tiếp',
    },
  },
  {
    createTitle: 'Add user',
    editTitle: 'Edit user',
    description: 'All fields are required.',
    created: 'User created',
    updated: 'Changes saved',
    discard: {
      title: 'Discard changes?',
      description: 'Your edits will not be saved.',
      confirm: 'Discard changes',
      keep: 'Keep editing',
    },
  },
);
