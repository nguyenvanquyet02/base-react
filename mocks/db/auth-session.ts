import { MOCK_ACCOUNTS } from './accounts';

/**
 * "Cookie refresh token" của backend giả. Dùng localStorage để mọi tab thấy chung, giống cookie.
 * E2E đọc và chỉnh các key này.
 */
export const MOCK_KEYS = {
  refreshSession: 'mock:refresh-session',
  refreshCount: 'mock:refresh-count',
  /** Số giây sống của access token */
  accessTtl: 'mock:access-ttl',
} as const;

const DEFAULT_TTL_SECONDS = 15 * 60;
const TOKEN_PREFIX = 'mock-access';

const findAccount = (id: string | null | undefined) =>
  MOCK_ACCOUNTS.find((account) => account.id === id);

export function issueAccessToken(accountId: string): { accessToken: string; expiresIn: number } {
  const expiresIn = Number(localStorage.getItem(MOCK_KEYS.accessTtl)) || DEFAULT_TTL_SECONDS;
  const expiresAt = Date.now() + expiresIn * 1000;
  const nonce = Math.random().toString(36).slice(2);
  return { accessToken: [TOKEN_PREFIX, accountId, expiresAt, nonce].join('.'), expiresIn };
}

export function accountFromRequest(request: Request) {
  const token = request.headers.get('authorization')?.replace(/^Bearer /, '');
  const [prefix, accountId, expiresAt] = token?.split('.') ?? [];
  if (prefix !== TOKEN_PREFIX || Number(expiresAt) <= Date.now()) return undefined;
  return findAccount(accountId);
}

export const mockSession = {
  start(accountId: string): void {
    localStorage.setItem(MOCK_KEYS.refreshSession, accountId);
  },
  end(): void {
    localStorage.removeItem(MOCK_KEYS.refreshSession);
  },
  account: () => findAccount(localStorage.getItem(MOCK_KEYS.refreshSession)),
  countRefresh(): void {
    const count = Number(localStorage.getItem(MOCK_KEYS.refreshCount));
    localStorage.setItem(MOCK_KEYS.refreshCount, String(count + 1));
  },
};
