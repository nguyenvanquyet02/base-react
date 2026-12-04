import { describe, expect, it } from 'vitest';

import { initials } from './initials';

describe('initials', () => {
  it.each([
    ['Nguyễn Văn An', 'NA'],
    ['  đỗ   thu ', 'ĐT'],
    ['Admin', 'A'],
    ['Nguyễn Minh 57', 'NM'],
    ['', ''],
  ])('%j → %j', (name, expected) => {
    expect(initials(name)).toBe(expected);
  });
});
