import { describe, expect, it } from 'vitest';

import { formatNumberText, isNumberDraft, parseNumberText } from './number-text';

describe('number-text', () => {
  it('chỉ nhận chuỗi đang gõ hợp lệ', () => {
    expect(isNumberDraft('-1,', false)).toBe(true);
    expect(isNumberDraft('1.2.3', false)).toBe(false);
    expect(isNumberDraft('1,5', true)).toBe(false);
  });

  it('đổi chuỗi thành số, gõ dở là null', () => {
    expect(parseNumberText('1,5')).toBe(1.5);
    expect(parseNumberText('-')).toBeNull();
    expect(parseNumberText('')).toBeNull();
  });

  it('hiển thị dấu thập phân theo ngôn ngữ', () => {
    expect(formatNumberText(1.5, 'vi')).toBe('1,5');
    expect(formatNumberText(1.5, 'en')).toBe('1.5');
    expect(formatNumberText(null, 'vi')).toBe('');
  });
});
