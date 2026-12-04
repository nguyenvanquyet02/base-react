export type TokenResponse = {
  accessToken: string;
  /** Số giây còn hiệu lực, do server trả về (không dựa vào đồng hồ trong JWT). */
  expiresIn: number;
};

type Session = {
  accessToken: string;
  expiresAt: number;
  lifetime: number;
};

/**
 * Access token chỉ nằm trong memory: XSS không đọc được từ storage, reload trang thì
 * lấy lại bằng silent refresh.
 */
export function createTokenStore() {
  let session: Session | null = null;
  let generation = 0;
  const listeners = new Set<() => void>();

  const notify = () => {
    for (const listener of listeners) listener();
  };

  return {
    get: (): string | null => session?.accessToken ?? null,
    /** Thời điểm hết hạn (epoch ms) */
    getExpiresAt: (): number | null => session?.expiresAt ?? null,
    /** Tổng thời gian sống của token hiện tại (ms) */
    getLifetime: (): number | null => session?.lifetime ?? null,
    /** Tăng mỗi lần phiên bị xoá; dùng để bỏ kết quả refresh về muộn sau khi đã đăng xuất. */
    getGeneration: (): number => generation,

    set(accessToken: string, expiresIn: number): void {
      const lifetime = expiresIn * 1000;
      session = { accessToken, lifetime, expiresAt: Date.now() + lifetime };
      notify();
    },

    clear(): void {
      session = null;
      generation += 1;
      notify();
    },

    subscribe(listener: () => void): () => void {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
  };
}

export type TokenStore = ReturnType<typeof createTokenStore>;

export const tokenStore: TokenStore = createTokenStore();
