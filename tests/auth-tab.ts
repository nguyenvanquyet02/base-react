import axios from 'axios';
import { vi } from 'vitest';

import { createAuthChannel } from '@/shared/api/auth/auth-channel';
import type { AuthLock } from '@/shared/api/auth/auth-lock';
import type { AuthContext } from '@/shared/api/auth/context';
import { setupAuthInterceptors } from '@/shared/api/auth/interceptors';
import { createRefreshMarker } from '@/shared/api/auth/refresh-marker';
import { syncSessionAcrossTabs } from '@/shared/api/auth/sync-tabs';
import { createTokenStore, type TokenResponse } from '@/shared/api/auth/token-store';

/** Thay cho Web Locks: chạy tuần tự các task của mọi "tab" dùng chung instance này. */
export function createQueueLock(): AuthLock {
  let tail: Promise<unknown> = Promise.resolve();
  return (task) => {
    const result = tail.then(task);
    tail = result.catch(() => undefined);
    return result;
  };
}

type TabOptions = {
  lock?: AuthLock;
  channelName: string;
  /** Giả lập BroadcastChannel tới chậm hơn việc nhận lock */
  deliveryDelayMs?: number;
};

const closers: (() => void)[] = [];

/** Một tab trình duyệt: token store, channel và axios client riêng; cookie và lock dùng chung. */
export function createTab({ lock = createQueueLock(), channelName, deliveryDelayMs }: TabOptions) {
  const tokenStore = createTokenStore();
  const channel = createAuthChannel(channelName);
  const delayedChannel: typeof channel = {
    ...channel,
    subscribe: (listener) =>
      channel.subscribe((message) => {
        setTimeout(() => {
          listener(message);
        }, deliveryDelayMs);
      }),
  };
  const context: AuthContext = {
    tokenStore,
    channel: deliveryDelayMs ? delayedChannel : channel,
    lock,
    marker: createRefreshMarker(`${channelName}:marker`),
  };
  const client = axios.create({ baseURL: '/api' });
  const onSessionExpired = vi.fn();
  const onRemoteLogout = vi.fn();

  const { refreshAccessToken } = setupAuthInterceptors(
    client,
    {
      refresh: async () => {
        const response = await client.post<TokenResponse>('/auth/refresh', undefined, {
          skipAuthRefresh: true,
        });
        return response.data;
      },
      onSessionExpired,
    },
    context,
  );
  const stopSync = syncSessionAcrossTabs({ onRemoteLogout, onRemoteLogin: vi.fn() }, context);

  closers.push(() => {
    stopSync();
    channel.close();
  });

  return { client, context, tokenStore, refreshAccessToken, onSessionExpired, onRemoteLogout };
}

export function closeTabs(): void {
  for (const close of closers.splice(0)) close();
}
