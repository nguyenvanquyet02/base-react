import { describe, expect, it } from 'vitest';

import { parseEnv } from './env';

describe('parseEnv', () => {
  it('dùng giá trị mặc định khi không khai báo gì', () => {
    expect(parseEnv()).toEqual({ APP_NAME: 'Base Admin', API_URL: '/api', ENABLE_MOCKS: false });
  });

  it('ưu tiên cấu hình lúc chạy hơn biến lúc build', () => {
    const env = parseEnv({ API_URL: 'https://runtime' }, { VITE_API_URL: 'https://build' });
    expect(env.API_URL).toBe('https://runtime');
  });

  it('coi chuỗi rỗng (biến container chưa đặt) là chưa khai báo', () => {
    const env = parseEnv({ API_URL: '' }, { VITE_API_URL: 'https://build' });
    expect(env.API_URL).toBe('https://build');
  });

  it('đọc boolean từ chuỗi', () => {
    expect(parseEnv({ ENABLE_MOCKS: 'true' }).ENABLE_MOCKS).toBe(true);
    expect(parseEnv({ ENABLE_MOCKS: 'false' }).ENABLE_MOCKS).toBe(false);
  });

  it('báo lỗi ngay khi giá trị không hợp lệ', () => {
    expect(() => parseEnv({ ENABLE_MOCKS: 'maybe' })).toThrow(/ENABLE_MOCKS/);
  });
});
