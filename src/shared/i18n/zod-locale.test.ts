import { describe, expect, it } from 'vitest';
import * as z from 'zod';

import { changeLanguage } from './init-i18n';

const schema = z.object({ name: z.string().min(2), email: z.email() });

const messagesOf = (input: unknown) => {
  const result = schema.safeParse(input);
  return Object.fromEntries(
    result.error?.issues.map((issue) => [issue.path.join('.'), issue.message]) ?? [],
  );
};

describe('thông báo validate theo ngôn ngữ', () => {
  it('tiếng Việt mặc định', () => {
    expect(messagesOf({ name: 'a', email: 'sai' })).toEqual({
      name: 'Tối thiểu 2 ký tự',
      email: 'Email không hợp lệ',
    });
    expect(messagesOf({ name: '', email: 'a@b.co' })).toEqual({ name: 'Tối thiểu 2 ký tự' });
    expect(messagesOf({ email: 'a@b.co' })).toEqual({ name: 'Trường này là bắt buộc' });
  });

  it('đổi theo ngôn ngữ hiện tại', async () => {
    await changeLanguage('en');

    expect(messagesOf({ name: 'a', email: 'a@b.co' })).toEqual({
      name: 'Must be at least 2 characters',
    });
    expect(document.documentElement.lang).toBe('en');
  });
});
