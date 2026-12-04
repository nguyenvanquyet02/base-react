import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { closeTabs, createQueueLock, createTab } from '../../../../tests/auth-tab';
import { createGate, useFakeAuthBackend } from '../../../../tests/fake-auth-backend';
import { logoutSession, onLogout } from './session';

let channelCounter = 0;
let channelName = '';

beforeEach(() => {
  channelCounter += 1;
  channelName = `auth-test-${channelCounter}`;
});

afterEach(() => {
  closeTabs();
});

/** Tab đang giữ token đã hết hạn */
function signedInTab(options: Partial<Parameters<typeof createTab>[0]> = {}) {
  const tab = createTab({ channelName, ...options });
  tab.tokenStore.set('token-het-han', 900);
  return tab;
}

const times = <T>(count: number, task: () => Promise<T>) => Array.from({ length: count }, task);

describe('refresh trong một tab', () => {
  it('5 request cùng bị 401: chỉ refresh một lần, cả 5 retry thành công', async () => {
    const backend = useFakeAuthBackend();
    const tab = signedInTab();

    const responses = await Promise.all(times(5, () => tab.client.get('/data')));

    expect(responses.map((response) => response.status)).toEqual([200, 200, 200, 200, 200]);
    expect(backend.refreshCalls).toBe(1);
    expect(backend.dataCalls).toBe(10);
  });

  it('401 về muộn sau khi đã refresh xong: retry bằng token mới, không refresh lại', async () => {
    const backend = useFakeAuthBackend();
    const tab = signedInTab();
    const slow = createGate();
    backend.slowGate = slow.opened;

    const lateRequest = tab.client.get('/slow');
    await tab.client.get('/data');
    slow.open();

    await expect(lateRequest).resolves.toMatchObject({ status: 200 });
    expect(backend.refreshCalls).toBe(1);
  });

  it('refresh bị từ chối: kết thúc phiên đúng một lần, không lặp vô hạn', async () => {
    const backend = useFakeAuthBackend();
    backend.refreshBehaviour = 'rejected';
    const tab = signedInTab();

    const results = await Promise.allSettled(times(5, () => tab.client.get('/data')));

    expect(results.every((result) => result.status === 'rejected')).toBe(true);
    expect(tab.onSessionExpired).toHaveBeenCalledTimes(1);
    expect(tab.tokenStore.get()).toBeNull();
    expect(backend.refreshCalls).toBe(1);
    expect(backend.dataCalls).toBe(5);
  });

  it.each(['network-error', 'server-error'] as const)(
    'refresh gặp %s: KHÔNG đăng xuất, lần sau thử lại được',
    async (behaviour) => {
      const backend = useFakeAuthBackend();
      backend.refreshBehaviour = behaviour;
      const tab = signedInTab();

      await expect(tab.client.get('/data')).rejects.toThrow();
      expect(tab.onSessionExpired).not.toHaveBeenCalled();
      expect(tab.tokenStore.get()).toBe('token-het-han');

      backend.refreshBehaviour = 'ok';
      await expect(tab.client.get('/data')).resolves.toMatchObject({ status: 200 });
    },
  );

  it('request gửi lại vẫn bị 401: không refresh thêm', async () => {
    const backend = useFakeAuthBackend();
    const tab = signedInTab();

    await expect(tab.client.get('/always-401')).rejects.toMatchObject({
      response: { status: 401 },
    });
    expect(backend.refreshCalls).toBe(1);
  });

  it('403 không kích hoạt refresh', async () => {
    const backend = useFakeAuthBackend();
    const tab = signedInTab();

    await expect(tab.client.get('/admin')).rejects.toMatchObject({ response: { status: 403 } });
    expect(backend.refreshCalls).toBe(0);
    expect(tab.tokenStore.get()).toBe('token-het-han');
  });

  it('skipAuthRefresh trả 401 thẳng cho nơi gọi', async () => {
    const backend = useFakeAuthBackend();
    const tab = signedInTab();

    await expect(tab.client.get('/data', { skipAuthRefresh: true })).rejects.toThrow();
    expect(backend.refreshCalls).toBe(0);
  });

  it('giữ nguyên body khi gửi lại request POST', async () => {
    const backend = useFakeAuthBackend();
    const tab = signedInTab();

    await tab.client.post('/data', { name: 'giữ nguyên' });

    expect(backend.bodies).toEqual([{ name: 'giữ nguyên' }]);
  });

  it('khôi phục phiên lúc khởi động mà chưa đăng nhập: không báo "hết phiên"', async () => {
    const backend = useFakeAuthBackend();
    backend.refreshBehaviour = 'rejected';
    const tab = createTab({ channelName });

    await expect(tab.refreshAccessToken(null)).rejects.toThrow();
    expect(tab.onSessionExpired).not.toHaveBeenCalled();
  });

  it('phiên bị xoá khi refresh đang chạy: kết quả về muộn bị bỏ, phiên không sống lại', async () => {
    const backend = useFakeAuthBackend();
    const refresh = createGate();
    backend.refreshGate = refresh.opened;
    const tab = signedInTab();

    const pending = tab.client.get('/data');
    await vi.waitFor(() => {
      expect(backend.refreshCalls).toBe(1);
    });
    tab.tokenStore.clear();
    refresh.open();

    await expect(pending).rejects.toMatchObject({ code: 'SESSION_ENDED' });
    expect(tab.tokenStore.get()).toBeNull();
    expect(tab.onSessionExpired).not.toHaveBeenCalled();
  });
});

describe('refresh giữa nhiều tab', () => {
  it('hai tab cùng bị 401: chỉ một lần refresh', async () => {
    const backend = useFakeAuthBackend();
    const lock = createQueueLock();
    const tabA = signedInTab({ lock });
    const tabB = signedInTab({ lock });

    await Promise.all([tabA.client.get('/data'), tabB.client.get('/data')]);

    expect(backend.refreshCalls).toBe(1);
    expect(tabB.tokenStore.get()).toBe(tabA.tokenStore.get());
  });

  it('vẫn chỉ refresh một lần khi tab sau nhận lock trước khi nhận được token', async () => {
    const backend = useFakeAuthBackend();
    const lock = createQueueLock();
    const tabA = signedInTab({ lock });
    const tabB = signedInTab({ lock, deliveryDelayMs: 100 });

    await Promise.all([tabA.client.get('/data'), tabB.client.get('/data')]);

    expect(backend.refreshCalls).toBe(1);
  });

  it('ba tab khôi phục phiên cùng lúc: chỉ một lần refresh', async () => {
    const backend = useFakeAuthBackend();
    const lock = createQueueLock();
    const tabs = [1, 2, 3].map(() => createTab({ channelName, lock }));

    const tokens = await Promise.all(tabs.map((tab) => tab.refreshAccessToken(null)));

    expect(new Set(tokens).size).toBe(1);
    expect(backend.refreshCalls).toBe(1);
  });

  it('phiên hết hạn ở một tab thì các tab khác cũng đăng xuất', async () => {
    const backend = useFakeAuthBackend();
    backend.refreshBehaviour = 'rejected';
    const lock = createQueueLock();
    const tabA = signedInTab({ lock });
    const tabB = signedInTab({ lock });

    await expect(tabA.client.get('/data')).rejects.toThrow();

    await vi.waitFor(() => {
      expect(tabB.onRemoteLogout).toHaveBeenCalledTimes(1);
    });
    expect(tabB.tokenStore.get()).toBeNull();
  });
});

describe('logoutSession', () => {
  it('thu hồi, xoá token, báo tab khác và ứng dụng', async () => {
    const tabA = signedInTab();
    const tabB = signedInTab();
    const listener = vi.fn();
    const stop = onLogout(listener);

    await logoutSession(() => Promise.resolve(), tabA.context);
    stop();

    expect(tabA.tokenStore.get()).toBeNull();
    expect(listener).toHaveBeenCalledTimes(1);
    await vi.waitFor(() => {
      expect(tabB.tokenStore.get()).toBeNull();
    });
  });

  it('server không phản hồi: giữ phiên và báo lỗi', async () => {
    const tab = signedInTab();

    await expect(
      logoutSession(() => Promise.reject(new Error('offline')), tab.context),
    ).rejects.toThrow('offline');
    expect(tab.tokenStore.get()).toBe('token-het-han');
  });
});
