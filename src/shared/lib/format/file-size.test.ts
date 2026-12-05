import { describe, expect, it } from 'vitest';

import { formatFileSize } from './file-size';

describe('formatFileSize', () => {
  it.each([
    [500, '500 B'],
    [12 * 1024, '12 KB'],
    [1024 * 1024 - 1, '1 MB'],
    [1.5 * 1024 * 1024, '1.5 MB'],
    [10 * 1024 * 1024, '10 MB'],
  ])('%d byte → %s', (bytes, text) => {
    expect(formatFileSize(bytes)).toBe(text);
  });
});
