import { describe, expect, it } from 'vitest';

import { AppError } from '@/shared/api';

import { toUser, toUserError, toUserInput, toUserPatch } from './mapper';

describe('user mapper', () => {
  it('đổi tên field và parse ngày', () => {
    const user = toUser({
      id: '1',
      fullName: 'Nguyễn Văn An',
      email: 'an@example.com',
      role: 'staff',
      status: 'active',
      createdAt: '2026-01-02T03:04:05.000Z',
      updatedAt: '2026-02-03T04:05:06.000Z',
    });

    expect(user.name).toBe('Nguyễn Văn An');
    expect(user.createdAt.toISOString()).toBe('2026-01-02T03:04:05.000Z');
  });

  it('đổi domain về DTO khi gửi đi', () => {
    expect(toUserInput({ name: 'A B', email: 'a@x.vn', role: 'admin', status: 'active' })).toEqual({
      fullName: 'A B',
      email: 'a@x.vn',
      role: 'admin',
      status: 'active',
    });
    expect(toUserPatch({ status: 'inactive' })).toEqual({ status: 'inactive' });
    expect(toUserPatch({ name: 'C' })).toEqual({ fullName: 'C' });
  });

  it('đổi tên field trong lỗi validate của server', () => {
    const error = new AppError({
      status: 422,
      code: 'VALIDATION_ERROR',
      message: 'x',
      fieldErrors: { fullName: 'Quá ngắn', email: 'Đã dùng' },
    });

    expect(toUserError(error)).toMatchObject({
      status: 422,
      fieldErrors: { name: 'Quá ngắn', email: 'Đã dùng' },
    });
  });

  it('lỗi khác giữ nguyên', () => {
    const error = new Error('x');

    expect(toUserError(error)).toBe(error);
  });
});
