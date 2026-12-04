import { describe, expect, it } from 'vitest';

import { AppError } from '@/shared/api';

import { shouldRetry } from './query-client';

const errorWithStatus = (status: number) => new AppError({ status, code: 'X', message: 'x' });

describe('shouldRetry', () => {
  it.each([400, 401, 403, 404, 422])('không retry lỗi %i', (status) => {
    expect(shouldRetry(0, errorWithStatus(status))).toBe(false);
  });

  it.each([0, 500, 503])('retry tối đa 2 lần với status %i', (status) => {
    expect(shouldRetry(0, errorWithStatus(status))).toBe(true);
    expect(shouldRetry(1, errorWithStatus(status))).toBe(true);
    expect(shouldRetry(2, errorWithStatus(status))).toBe(false);
  });
});
