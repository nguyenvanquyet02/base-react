import { createSessionEndedError, isAuthRejected } from './auth-errors';
import type { AuthContext } from './context';
import type { TokenResponse, TokenStore } from './token-store';

export type RefreshDependencies = {
  /** Gọi API refresh. Phải dùng `skipAuthRefresh: true`. */
  refresh: () => Promise<TokenResponse>;
  /** Được gọi đúng một lần khi server từ chối refresh của một phiên đang hoạt động. */
  onSessionExpired: () => void;
};

/**
 * @param failedToken token đã gắn vào request bị 401, hoặc null khi khôi phục phiên lúc khởi động.
 */
export type RefreshAccessToken = (failedToken: string | null) => Promise<string>;

/** Thời gian chờ token từ tab khác khi marker cho biết tab đó vừa refresh xong. */
const BROADCAST_WAIT_MS = 1000;

function waitForOtherToken(store: TokenStore, failedToken: string | null): Promise<string | null> {
  return new Promise((resolve) => {
    const finish = (token: string | null) => {
      clearTimeout(timer);
      unsubscribe();
      resolve(token);
    };
    const check = () => {
      const token = store.get();
      if (token && token !== failedToken) finish(token);
    };
    const unsubscribe = store.subscribe(check);
    const timer = setTimeout(() => {
      finish(null);
    }, BROADCAST_WAIT_MS);
    check();
  });
}

/**
 * Refresh single-flight: nhiều request 401 cùng lúc, hoặc nhiều tab, chỉ gọi server một lần.
 */
export function createRefresher(
  { tokenStore, channel, lock, marker }: AuthContext,
  { refresh, onSessionExpired }: RefreshDependencies,
): RefreshAccessToken {
  let inflight: Promise<string> | null = null;

  /** Token khác với token đã lỗi: nơi khác đã refresh xong. Null: cần tự refresh. */
  const findNewerToken = (failedToken: string | null): string | null => {
    const current = tokenStore.get();
    if (current && current !== failedToken) return current;
    // Request gửi lúc còn đăng nhập nhưng phiên đã bị xoá: không được làm phiên sống lại
    if (failedToken && !current) throw createSessionEndedError();
    return null;
  };

  const requestNewToken = async (failedToken: string | null): Promise<string> => {
    const generation = tokenStore.getGeneration();
    try {
      const { accessToken, expiresIn } = await refresh();
      if (tokenStore.getGeneration() !== generation) throw createSessionEndedError();

      tokenStore.set(accessToken, expiresIn);
      const refreshId = marker.publish();
      channel.post({ type: 'TOKEN_REFRESHED', accessToken, expiresIn, refreshId });
      return accessToken;
    } catch (error) {
      const wasSignedIn = failedToken !== null && tokenStore.getGeneration() === generation;
      if (wasSignedIn && isAuthRejected(error)) {
        tokenStore.clear();
        channel.post({ type: 'LOGOUT' });
        onSessionExpired();
      }
      throw error;
    }
  };

  const refreshUnderLock = (failedToken: string | null): Promise<string> =>
    lock(async () => {
      const newer = findNewerToken(failedToken);
      if (newer) return newer;

      if (marker.hasUnseenRefresh()) {
        const received = await waitForOtherToken(tokenStore, failedToken);
        if (received) return received;
      }
      return requestNewToken(failedToken);
    });

  return async (failedToken) => {
    const newer = findNewerToken(failedToken);
    if (newer) return newer;

    inflight ??= refreshUnderLock(failedToken).finally(() => {
      inflight = null;
    });
    return inflight;
  };
}
