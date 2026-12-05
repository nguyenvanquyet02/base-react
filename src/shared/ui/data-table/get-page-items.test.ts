import { describe, expect, it } from 'vitest';

import { getPageItems } from './get-page-items';

const text = (page: number, pageCount: number) =>
  getPageItems(page, pageCount)
    .map((item) => (typeof item === 'number' ? String(item) : '…'))
    .join(' ');

describe('getPageItems', () => {
  it.each([
    [1, 1, '1'],
    [4, 7, '1 2 3 4 5 6 7'],
    [1, 81, '1 2 3 … 80 81'],
    [2, 81, '1 2 3 … 80 81'],
    [3, 81, '1 2 3 4 … 80 81'],
    [5, 81, '1 2 3 4 5 6 … 80 81'],
    [40, 81, '1 2 … 39 40 41 … 80 81'],
    [79, 81, '1 2 … 78 79 80 81'],
    [81, 81, '1 2 … 79 80 81'],
  ])('trang %i trên %i', (page, pageCount, expected) => {
    expect(text(page, pageCount)).toBe(expected);
  });

  it('hai chỗ trống có khoá khác nhau', () => {
    expect(getPageItems(40, 81)).toEqual([1, 2, 'gap-start', 39, 40, 41, 'gap-end', 80, 81]);
  });
});
