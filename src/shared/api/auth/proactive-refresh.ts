import type { RefreshAccessToken } from './refresh';
import { type TokenStore, tokenStore as defaultTokenStore } from './token-store';

type ProactiveRefreshOptions = {
  refresh: RefreshAccessToken;
  tokenStore?: TokenStore;
  /** Refresh trước khi hết hạn chừng này */
  leadMs?: number;
  /** Chờ chừng này rồi thử lại khi refresh lỗi (mạng) */
  retryMs?: number;
};

const MIN_DELAY_MS = 1000;
/** setTimeout tràn số nếu delay vượt 2^31-1 ms */
const MAX_DELAY_MS = 2 ** 31 - 1;

/** Làm mới token trước khi nó hết hạn, để người dùng không gặp request bị 401. */
export function startProactiveRefresh({
  refresh,
  tokenStore = defaultTokenStore,
  leadMs = 60_000,
  retryMs = 15_000,
}: ProactiveRefreshOptions): () => void {
  let timer: ReturnType<typeof setTimeout> | undefined;

  const dueAt = (): number | null => {
    const expiresAt = tokenStore.getExpiresAt();
    const lifetime = tokenStore.getLifetime();
    if (expiresAt === null || lifetime === null) return null;
    // Token sống ngắn hơn khoảng báo trước thì refresh ở nửa vòng đời
    return expiresAt - Math.min(leadMs, lifetime / 2);
  };

  const run = () => {
    const current = tokenStore.get();
    if (!current) return;
    refresh(current).catch(() => {
      // Bị server từ chối thì phiên đã được xoá; lỗi khác thì thử lại sau
      if (tokenStore.get() === current) wait(retryMs);
    });
  };

  const wait = (delay: number) => {
    clearTimeout(timer);
    timer = setTimeout(run, Math.min(Math.max(delay, MIN_DELAY_MS), MAX_DELAY_MS));
  };

  const schedule = () => {
    clearTimeout(timer);
    const due = dueAt();
    if (due !== null) wait(due - Date.now());
  };

  // Tab ẩn bị trình duyệt bóp timer: kiểm tra lại ngay khi người dùng quay lại
  const onVisible = () => {
    const due = dueAt();
    if (document.visibilityState === 'visible' && due !== null && Date.now() >= due) run();
  };

  const unsubscribe = tokenStore.subscribe(schedule);
  document.addEventListener('visibilitychange', onVisible);
  schedule();

  return () => {
    clearTimeout(timer);
    unsubscribe();
    document.removeEventListener('visibilitychange', onVisible);
  };
}
