import { apiClient } from '../client';
import { isAuthRejected } from './auth-errors';
import { type AuthContext, defaultAuthContext } from './context';
import { setupAuthInterceptors } from './interceptors';
import type { RefreshAccessToken, RefreshDependencies } from './refresh';
import type { TokenResponse } from './token-store';

let activeAuth: ReturnType<typeof setupAuthInterceptors> | null = null;
const endListeners = new Set<() => void>();

/** Gọi một lần khi khởi động ứng dụng (app/setup). */
export function setupApiAuth(dependencies: RefreshDependencies): void {
  // Gọi lại (HMR, test) thì thay cấu hình cũ thay vì chồng thêm interceptor
  activeAuth?.eject();
  activeAuth = setupAuthInterceptors(apiClient, dependencies);
}

export const refreshAccessToken: RefreshAccessToken = (failedToken) => {
  if (!activeAuth) throw new Error('setupApiAuth() chưa được gọi');
  return activeAuth.refreshAccessToken(failedToken);
};

/**
 * Khôi phục phiên từ cookie refresh token. Trả về false nếu chưa đăng nhập;
 * ném lỗi nếu không hỏi được server (mạng, 5xx).
 */
export async function restoreSession(): Promise<boolean> {
  try {
    await refreshAccessToken(null);
    return true;
  } catch (error) {
    if (isAuthRejected(error)) return false;
    throw error;
  }
}

/** Đăng nhập: nhận token và lưu, trong lock để không đua với refresh của tab khác. */
export function startSession(
  login: () => Promise<TokenResponse>,
  { tokenStore, lock, marker }: AuthContext = defaultAuthContext,
): Promise<void> {
  return lock(async () => {
    const { accessToken, expiresIn } = await login();
    tokenStore.set(accessToken, expiresIn);
    marker.publish();
  });
}

/**
 * Đăng xuất chủ động. Nếu server không xác nhận thu hồi được (mạng, 5xx) thì giữ nguyên phiên
 * và ném lỗi: cookie refresh còn sống nên báo "đã đăng xuất" sẽ là sai.
 */
export async function logoutSession(
  revoke: () => Promise<void>,
  { tokenStore, channel, lock }: AuthContext = defaultAuthContext,
): Promise<void> {
  await lock(async () => {
    try {
      await revoke();
    } catch (error) {
      if (!isAuthRejected(error)) throw error;
    }
    tokenStore.clear();
    channel.post({ type: 'LOGOUT' });
  });
  for (const listener of endListeners) listener();
}

/** Phản ứng của ứng dụng khi người dùng đăng xuất ở tab này. */
export function onLogout(listener: () => void): () => void {
  endListeners.add(listener);
  return () => {
    endListeners.delete(listener);
  };
}
