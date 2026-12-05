import { describe, expect, it } from 'vitest';

import { checkFile } from './check-file';

const MAX = 10 * 1024 * 1024;

describe('checkFile', () => {
  it.each([
    ['hop-dong.PDF', 1, undefined],
    ['anh.jpeg', MAX, undefined],
    ['virus.exe', 1, 'unsupportedFile'],
    ['khong-duoi', 1, 'unsupportedFile'],
    ['rong.pdf', 0, 'emptyFile'],
    ['to.pdf', MAX + 1, 'fileTooLarge'],
  ])('%s (%d byte) → %s', (name, size, expected) => {
    expect(checkFile({ name, size })).toBe(expected);
  });
});
