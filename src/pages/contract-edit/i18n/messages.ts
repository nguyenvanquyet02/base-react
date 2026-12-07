import { defineMessages } from '@/shared/i18n';

export const contractEditMessages = defineMessages(
  {
    title: 'Sửa hợp đồng',
    locked: 'Hợp đồng ở trạng thái "{{status}}", không thể sửa',
    lockedDescription: 'Chỉ hợp đồng đang chờ duyệt mới sửa được.',
    backToDetail: 'Về trang chi tiết',
  },
  {
    title: 'Edit contract',
    locked: 'The contract is "{{status}}" and cannot be edited',
    lockedDescription: 'Only pending contracts can be edited.',
    backToDetail: 'Back to details',
  },
);
