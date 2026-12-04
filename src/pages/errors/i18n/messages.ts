import { defineMessages } from '@/shared/i18n';

export const errorPagesMessages = defineMessages(
  {
    forbidden: {
      title: '403 – Không có quyền truy cập',
      description:
        'Tài khoản của bạn không được phép xem trang này. Liên hệ quản trị viên nếu cần.',
    },
    notFound: {
      title: '404 – Không tìm thấy trang',
      description: 'Đường dẫn không tồn tại hoặc dữ liệu đã bị xoá.',
    },
    serverError: {
      title: 'Đã có lỗi xảy ra',
    },
  },
  {
    forbidden: {
      title: '403 – Access denied',
      description: 'Your account is not allowed to view this page. Contact an administrator.',
    },
    notFound: {
      title: '404 – Page not found',
      description: 'The address does not exist or the data has been removed.',
    },
    serverError: {
      title: 'Something went wrong',
    },
  },
);
