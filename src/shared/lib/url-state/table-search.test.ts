import { describe, expect, it } from 'vitest';
import * as z from 'zod';

import { SEARCH_MAX_LENGTH } from '@/shared/config';

import { getPageCount } from './page-count';
import { tableSearchShape } from './table-search';

const schema = z.object(tableSearchShape);

describe('tableSearchShape', () => {
  it('không có param thì dùng mặc định', () => {
    expect(schema.parse({})).toEqual({ page: 1, pageSize: 20 });
  });

  it.each([{ page: 0 }, { page: -2 }, { page: 1.5 }, { page: '2' }])('page sai %o → 1', (input) => {
    expect(schema.parse(input).page).toBe(1);
  });

  it('pageSize chỉ nhận giá trị trong PAGE_SIZES', () => {
    expect(schema.parse({ pageSize: 50 }).pageSize).toBe(50);
    expect(schema.parse({ pageSize: 1000 }).pageSize).toBe(20);
  });

  it.each([
    ['  an  ', 'an'],
    [123, '123'],
    [true, 'true'],
  ])('q = %j → %j', (input, expected) => {
    expect(schema.parse({ q: input }).q).toBe(expected);
  });

  it.each(['', '   ', 'x'.repeat(SEARCH_MAX_LENGTH + 1), null, ['a'], { a: 1 }])(
    'q không hợp lệ %j → undefined',
    (input) => {
      expect(schema.parse({ q: input }).q).toBeUndefined();
    },
  );
});

describe('getPageCount', () => {
  it.each([
    [0, 1],
    [1, 1],
    [20, 1],
    [21, 2],
  ])('total %i → %i trang', (total, pages) => {
    expect(getPageCount(total, 20)).toBe(pages);
  });
});
