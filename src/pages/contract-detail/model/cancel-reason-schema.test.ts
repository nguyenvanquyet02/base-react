import { describe, expect, it } from 'vitest';

import { cancelReasonSchema } from './cancel-reason-schema';

const messageFor = (reason: string) =>
  cancelReasonSchema.safeParse({ reason }).error?.issues[0]?.message;

describe('cancelReasonSchema', () => {
  it.each([
    ['', 'Trường này là bắt buộc'],
    ['    ', 'Trường này là bắt buộc'],
    ['abcd', 'Tối thiểu 5 ký tự'],
    ['x'.repeat(501), 'Tối đa 500 ký tự'],
  ])('%j → %s', (reason, message) => {
    expect(messageFor(reason)).toBe(message);
  });

  it('cắt khoảng trắng hai đầu', () => {
    expect(cancelReasonSchema.parse({ reason: '  đủ dài  ' })).toEqual({ reason: 'đủ dài' });
  });
});
