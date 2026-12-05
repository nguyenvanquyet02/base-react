import { describe, expect, it } from 'vitest';

import { isoDateParam } from './iso-date-param';

describe('isoDateParam', () => {
  it('giữ nguyên chuỗi ngày hợp lệ', () => {
    expect(isoDateParam.parse('2026-03-31')).toBe('2026-03-31');
  });

  it.each([undefined, '', 'hom-nay', '2026-02-30', 20260101, true, ['2026-01-01']])(
    'giá trị sai %j → undefined',
    (input) => {
      expect(isoDateParam.parse(input)).toBeUndefined();
    },
  );
});
