import { type AxiosInstance, isAxiosError } from 'axios';

import { type AuthContext, defaultAuthContext } from './context';
import { createRefresher, type RefreshAccessToken, type RefreshDependencies } from './refresh';

/**
 * Gắn access token vào request và tự refresh khi nhận 401. 403 được trả thẳng cho nơi gọi.
 * Trả về hàm refresh của client này và hàm gỡ interceptor.
 */
export function setupAuthInterceptors(
  client: AxiosInstance,
  dependencies: RefreshDependencies,
  context: AuthContext = defaultAuthContext,
): { refreshAccessToken: RefreshAccessToken; eject: () => void } {
  const refreshAccessToken = createRefresher(context, dependencies);

  const requestId = client.interceptors.request.use((config) => {
    const token = context.tokenStore.get();
    config._sentToken = token;
    if (token) config.headers.set('Authorization', `Bearer ${token}`);
    return config;
  });

  const responseId = client.interceptors.response.use(undefined, async (error: unknown) => {
    if (!isAxiosError(error)) throw error;

    const { config, response } = error;
    if (response?.status !== 401 || !config || config._retry || config.skipAuthRefresh) {
      throw error;
    }

    config._retry = true;
    await refreshAccessToken(config._sentToken ?? null);
    // Request interceptor sẽ gắn token mới
    return client(config);
  });

  return {
    refreshAccessToken,
    eject: () => {
      client.interceptors.request.eject(requestId);
      client.interceptors.response.eject(responseId);
    },
  };
}
