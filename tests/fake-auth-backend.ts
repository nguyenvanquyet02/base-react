import { http, HttpResponse } from 'msw';

import { server } from '@mocks/node';

export function createGate() {
  let open: () => void = () => undefined;
  const opened = new Promise<void>((resolve) => {
    open = resolve;
  });
  return { opened, open: () => open() };
}

type RefreshBehaviour = 'ok' | 'rejected' | 'network-error' | 'server-error';

/** Backend tối giản để kiểm soát chính xác thời điểm và kết quả của từng request. */
export function useFakeAuthBackend() {
  let issued = 1;
  const state = {
    validToken: 'token-1',
    refreshCalls: 0,
    dataCalls: 0,
    refreshBehaviour: 'ok' as RefreshBehaviour,
    refreshGate: Promise.resolve(),
    slowGate: Promise.resolve(),
    bodies: [] as unknown[],
  };
  const isAuthorized = (request: Request) =>
    request.headers.get('authorization') === `Bearer ${state.validToken}`;
  const unauthorized = () => new HttpResponse(null, { status: 401 });

  server.use(
    http.get('/api/data', ({ request }) => {
      state.dataCalls += 1;
      return isAuthorized(request) ? HttpResponse.json({ ok: true }) : unauthorized();
    }),
    http.get('/api/slow', async ({ request }) => {
      const authorized = isAuthorized(request);
      await state.slowGate;
      return authorized || isAuthorized(request) ? HttpResponse.json({ ok: true }) : unauthorized();
    }),
    http.post('/api/data', async ({ request }) => {
      if (!isAuthorized(request)) return unauthorized();
      state.bodies.push(await request.json());
      return HttpResponse.json({ ok: true });
    }),
    http.get('/api/admin', () => new HttpResponse(null, { status: 403 })),
    http.get('/api/always-401', unauthorized),
    http.post('/api/auth/refresh', async () => {
      state.refreshCalls += 1;
      await state.refreshGate;
      if (state.refreshBehaviour === 'network-error') return HttpResponse.error();
      if (state.refreshBehaviour === 'server-error') return new HttpResponse(null, { status: 503 });
      if (state.refreshBehaviour === 'rejected') return unauthorized();
      issued += 1;
      state.validToken = `token-${issued}`;
      return HttpResponse.json({ accessToken: state.validToken, expiresIn: 900 });
    }),
  );

  return state;
}
