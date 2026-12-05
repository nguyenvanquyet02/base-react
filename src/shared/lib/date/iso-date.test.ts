import { describe, expect, it } from 'vitest';

import { parseIsoDate, toIsoDate } from './iso-date';

describe('toIsoDate', () => {
  it('lấy ngày theo giờ địa phương, kể cả sát nửa đêm', () => {
    expect(toIsoDate(new Date(2026, 0, 5))).toBe('2026-01-05');
    expect(toIsoDate(new Date(2026, 11, 31, 23, 59))).toBe('2026-12-31');
  });
});

describe('parseIsoDate', () => {
  it('trả nửa đêm giờ địa phương', () => {
    expect(parseIsoDate('2026-01-05')).toEqual(new Date(2026, 0, 5));
  });

  it.each(['2024-02-29', '2026-01-31', '2026-12-31'])('đi và về giữ nguyên %s', (text) => {
    const date = parseIsoDate(text);
    expect(date && toIsoDate(date)).toBe(text);
  });

  it.each([
    '',
    '2026-1-5',
    '05/01/2026',
    '2026-02-29',
    '2026-02-30',
    '2026-13-01',
    '2026-00-10',
    '2026-01-05T00:00:00Z',
  ])('%j không hợp lệ → undefined', (text) => {
    expect(parseIsoDate(text)).toBeUndefined();
  });
});
