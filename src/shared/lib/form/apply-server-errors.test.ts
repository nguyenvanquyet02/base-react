import { describe, expect, it, vi } from 'vitest';

import { AppError } from '@/shared/api';

import { applyServerErrors } from './apply-server-errors';

function fakeForm() {
  return { setError: vi.fn(), getValues: vi.fn(() => ({ email: '', name: '' })) };
}

const validationError = (fieldErrors?: Record<string, string>) =>
  new AppError({ status: 422, code: 'VALIDATION_ERROR', message: 'Dữ liệu sai', fieldErrors });

describe('applyServerErrors', () => {
  it('gắn lỗi vào đúng ô và focus ô đầu tiên', () => {
    const form = fakeForm();

    applyServerErrors(form, validationError({ email: 'Đã tồn tại', name: 'Quá ngắn' }));

    expect(form.setError.mock.calls).toEqual([
      ['email', { type: 'server', message: 'Đã tồn tại' }, { shouldFocus: true }],
      ['name', { type: 'server', message: 'Quá ngắn' }, { shouldFocus: false }],
    ]);
  });

  it('field mà form không có thì hiện ở lỗi chung', () => {
    const form = fakeForm();

    applyServerErrors(form, validationError({ tenant: 'Tenant bị khoá' }));

    expect(form.setError).toHaveBeenCalledExactlyOnceWith('root.server', {
      type: 'server',
      message: 'Tenant bị khoá',
    });
  });

  it('lỗi không có fieldErrors thì dùng message chung', () => {
    const form = fakeForm();

    applyServerErrors(form, validationError());

    expect(form.setError).toHaveBeenCalledExactlyOnceWith('root.server', {
      type: 'server',
      message: 'Dữ liệu sai',
    });
  });
});
