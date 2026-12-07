import { describe, expect, it } from 'vitest';

import { toTimeText, withDay, withTime } from './date-time';

describe('toTimeText', () => {
  it('giờ địa phương dạng HH:mm, rỗng khi chưa có ngày', () => {
    expect(toTimeText(new Date(2026, 0, 5, 7, 5))).toBe('07:05');
    expect(toTimeText(null)).toBe('');
  });
});

describe('withTime', () => {
  const day = new Date(2026, 0, 5, 9, 30, 45, 10);

  it('đổi giờ, giữ ngày, bỏ giây', () => {
    expect(withTime(day, '23:59')).toEqual(new Date(2026, 0, 5, 23, 59));
  });

  it.each(['', '9:00', '24:00', '12:60', 'ab:cd'])('%j không hợp lệ → undefined', (time) => {
    expect(withTime(day, time)).toBeUndefined();
  });
});

describe('withDay', () => {
  it('giữ giờ của giá trị cũ', () => {
    expect(withDay(new Date(2026, 0, 5, 14, 20), new Date(2026, 2, 1))).toEqual(
      new Date(2026, 2, 1, 14, 20),
    );
  });

  it('chưa có giá trị thì là 00:00', () => {
    expect(withDay(null, new Date(2026, 2, 1, 18))).toEqual(new Date(2026, 2, 1));
  });
});
