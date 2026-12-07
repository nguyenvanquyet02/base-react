import { describe, expect, it } from 'vitest';

import { changeLanguage } from '@/shared/i18n';

import { formatCurrency } from './currency';

/** Intl chèn khoảng trắng không ngắt giữa số và ký hiệu tiền */
const plain = (text: string) => text.replace(/\s/g, ' ');

describe('formatCurrency', () => {
  it('tiếng Việt', () => {
    expect(plain(formatCurrency(1_500_000))).toBe('1.500.000 ₫');
    expect(plain(formatCurrency(0))).toBe('0 ₫');
  });

  it('tiếng Anh', async () => {
    await changeLanguage('en');

    expect(plain(formatCurrency(1_500_000))).toBe('₫1,500,000');
  });
});
