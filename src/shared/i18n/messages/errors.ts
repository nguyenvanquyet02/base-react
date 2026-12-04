import { defineMessages } from '../define-messages';

export const errorMessages = defineMessages(
  {
    network: 'Không kết nối được máy chủ. Kiểm tra mạng rồi thử lại.',
    timeout: 'Máy chủ phản hồi quá lâu. Vui lòng thử lại.',
    forbidden: 'Bạn không có quyền thực hiện thao tác này.',
    server: 'Máy chủ đang gặp sự cố. Vui lòng thử lại sau.',
    unknown: 'Đã có lỗi xảy ra.',
  },
  {
    network: 'Cannot reach the server. Check your connection and try again.',
    timeout: 'The server took too long to respond. Please try again.',
    forbidden: 'You do not have permission to perform this action.',
    server: 'The server is having problems. Please try again later.',
    unknown: 'Something went wrong.',
  },
);
