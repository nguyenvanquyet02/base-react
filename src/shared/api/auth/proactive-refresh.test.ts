import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { startProactiveRefresh } from './proactive-refresh';
import { createTokenStore } from './token-store';

describe('startProactiveRefresh', () => {
  let stop: () => void = () => undefined;

  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    stop();
    vi.useRealTimers();
  });

  function setup(refresh = vi.fn(() => Promise.resolve('new'))) {
    const tokenStore = createTokenStore();
    stop = startProactiveRefresh({ refresh, tokenStore });
    return { tokenStore, refresh };
  }

  it('refresh trước khi hết hạn 60 giây', async () => {
    const { tokenStore, refresh } = setup();
    tokenStore.set('token', 900);

    await vi.advanceTimersByTimeAsync(839_000);
    expect(refresh).not.toHaveBeenCalled();

    await vi.advanceTimersByTimeAsync(1000);
    expect(refresh).toHaveBeenCalledExactlyOnceWith('token');
  });

  it('token sống ngắn thì refresh ở nửa vòng đời', async () => {
    const { tokenStore, refresh } = setup();
    tokenStore.set('token', 30);

    await vi.advanceTimersByTimeAsync(15_000);

    expect(refresh).toHaveBeenCalledTimes(1);
  });

  it('lỗi mạng thì thử lại sau', async () => {
    const refresh = vi.fn(() => Promise.reject(new Error('offline')));
    const { tokenStore } = setup(refresh);
    tokenStore.set('token', 900);

    await vi.advanceTimersByTimeAsync(840_000 + 15_000);

    expect(refresh).toHaveBeenCalledTimes(2);
  });

  it('đã đăng xuất thì không refresh nữa', async () => {
    const { tokenStore, refresh } = setup();
    tokenStore.set('token', 900);
    tokenStore.clear();

    await vi.advanceTimersByTimeAsync(3_600_000);

    expect(refresh).not.toHaveBeenCalled();
  });

  it('kiểm tra lại ngay khi tab được mở lại sau thời gian dài', () => {
    const { tokenStore, refresh } = setup();
    tokenStore.set('token', 900);
    // Đồng hồ trôi nhưng timer của tab ẩn chưa chạy
    vi.setSystemTime(Date.now() + 3_600_000);

    document.dispatchEvent(new Event('visibilitychange'));

    expect(refresh).toHaveBeenCalledExactlyOnceWith('token');
  });
});
