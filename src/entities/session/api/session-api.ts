import { type ApiSchemas, request, type TokenResponse } from '@/shared/api';

import { toCurrentUser } from '../model/mapper';
import type { CurrentUser } from '../model/types';

/** Endpoint auth dựa vào cookie refresh token: 401 ở đây không được kích hoạt refresh. */
const AUTH_REQUEST = { method: 'POST', skipAuthRefresh: true } as const;

export const sessionApi = {
  login: (credentials: ApiSchemas['LoginRequest']): Promise<TokenResponse> =>
    request({ ...AUTH_REQUEST, url: '/auth/login', data: credentials }),

  refresh: (): Promise<TokenResponse> => request({ ...AUTH_REQUEST, url: '/auth/refresh' }),

  logout: (): Promise<void> => request({ ...AUTH_REQUEST, url: '/auth/logout' }),

  getMe: async ({ signal }: { signal?: AbortSignal } = {}): Promise<CurrentUser> => {
    const dto = await request<ApiSchemas['CurrentUser']>({
      url: '/me',
      ...(signal ? { signal } : {}),
    });
    return toCurrentUser(dto);
  },
};
