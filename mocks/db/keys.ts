/**
 * Key localStorage của backend giả. File không import gì để E2E (chạy trên Node) dùng lại
 * được.
 */
export const MOCK_KEYS = {
  /** "Cookie refresh token": id tài khoản đang có phiên */
  refreshSession: 'mock:refresh-session',
  /** Số lần `/auth/refresh` được gọi */
  refreshCount: 'mock:refresh-count',
  /** Số giây sống của access token */
  accessTtl: 'mock:access-ttl',
  /** Tăng số này là mọi access token đã cấp bị vô hiệu */
  tokenEpoch: 'mock:token-epoch',
} as const;
