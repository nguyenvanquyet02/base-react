import { describe, expect, it } from 'vitest';

import { getErrorMessage } from './error-message';
import { AppError, ERROR_CODE } from './errors';

describe('getErrorMessage', () => {
  it.each([
    [0, ERROR_CODE.timeout, 'Máy chủ phản hồi quá lâu. Vui lòng thử lại.'],
    [0, ERROR_CODE.network, 'Không kết nối được máy chủ. Kiểm tra mạng rồi thử lại.'],
    [0, ERROR_CODE.unknown, 'Đã có lỗi xảy ra.'],
    [403, 'FORBIDDEN', 'Bạn không có quyền thực hiện thao tác này.'],
    [502, 'BAD_GATEWAY', 'Máy chủ đang gặp sự cố. Vui lòng thử lại sau.'],
    [409, 'CONFLICT', 'Message từ server'],
  ])('status %i, code %s', (status, code, expected) => {
    expect(getErrorMessage(new AppError({ status, code, message: 'Message từ server' }))).toBe(
      expected,
    );
  });
});
