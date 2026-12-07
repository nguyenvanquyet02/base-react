import { createMemoryHistory, RouterProvider } from '@tanstack/react-router';
import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { SessionGate } from '@/app/layouts/session-gate';
import { AppProviders } from '@/app/providers/app-providers';
import { createQueryClient } from '@/app/providers/query-client';
import { createAppRouter } from '@/app/providers/router';
import { setupApiClient } from '@/app/setup/setup-api-client';
import { setupAuthSync } from '@/app/setup/setup-auth-sync';

import { tokenStore } from '@/shared/api';

import { MOCK_ACCOUNTS } from '@mocks/db/accounts';
import { mockSession } from '@mocks/db/auth-session';

export type DemoUser = 'admin' | 'staff' | 'sales' | 'guest';

/** Giả lập trình duyệt đang có cookie refresh token của tài khoản này. */
export function haveSessionCookie(who: DemoUser): void {
  const account = MOCK_ACCOUNTS.find((item) => item.email === `${who}@example.com`);
  if (!account) throw new Error(`Không có tài khoản mock ${who}`);
  mockSession.start(account.id);
}

const stops: (() => void)[] = [];

/** Khởi động ứng dụng giống main.tsx nhưng dùng history trong memory. */
export function renderApp({ path = '/', as }: { path?: string; as?: DemoUser } = {}) {
  if (as) haveSessionCookie(as);

  const queryClient = createQueryClient();
  const router = createAppRouter({
    queryClient,
    history: createMemoryHistory({ initialEntries: [path] }),
  });
  setupApiClient({ queryClient, router });
  stops.push(setupAuthSync({ queryClient, router }), () => {
    queryClient.clear();
  });

  render(
    <AppProviders queryClient={queryClient}>
      <SessionGate>
        <RouterProvider router={router} />
      </SessionGate>
    </AppProviders>,
  );

  return {
    router,
    queryClient,
    user: userEvent.setup(),
    location: () => router.state.location,
  };
}

export function cleanupApp(): void {
  for (const stop of stops.splice(0)) stop();
  tokenStore.clear();
}
