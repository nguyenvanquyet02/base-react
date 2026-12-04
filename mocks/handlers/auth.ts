import { type AnyHandler, http, HttpResponse } from 'msw';

import type { ApiSchemas } from '@/shared/api';

import { MOCK_ACCOUNTS, MOCK_PASSWORD } from '../db/accounts';
import { issueAccessToken, mockSession } from '../db/auth-session';
import { requireAccount } from '../lib/require-account';
import { apiPath, errorResponse, networkDelay } from '../lib/respond';

export const authHandlers: AnyHandler[] = [
  http.post(apiPath('/auth/login'), async ({ request }) => {
    await networkDelay();
    const body = (await request.json()) as ApiSchemas['LoginRequest'];
    const account = MOCK_ACCOUNTS.find((item) => item.email === body.email);

    if (!account || body.password !== MOCK_PASSWORD) {
      return errorResponse(request, {
        status: 401,
        code: 'INVALID_CREDENTIALS',
        message: { vi: 'Email hoặc mật khẩu không đúng', en: 'Incorrect email or password' },
      });
    }
    mockSession.start(account.id);
    return HttpResponse.json(issueAccessToken(account.id));
  }),

  http.post(apiPath('/auth/refresh'), async ({ request }) => {
    mockSession.countRefresh();
    await networkDelay();
    const account = mockSession.account();

    if (!account || !request.headers.has('x-requested-with')) {
      return errorResponse(request, {
        status: 401,
        code: 'SESSION_EXPIRED',
        message: { vi: 'Phiên đã hết hạn', en: 'Session expired' },
      });
    }
    return HttpResponse.json(issueAccessToken(account.id));
  }),

  http.post(apiPath('/auth/logout'), async () => {
    await networkDelay();
    mockSession.end();
    return new HttpResponse(null, { status: 204 });
  }),

  http.get(apiPath('/me'), async ({ request }) => {
    await networkDelay();
    const { account, denied } = requireAccount(request);
    return denied ?? HttpResponse.json(account);
  }),
];
