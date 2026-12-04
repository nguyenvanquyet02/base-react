import type { QueryClient } from '@tanstack/react-query';
import { type ParsedLocation, redirect } from '@tanstack/react-router';

import { sessionQueries } from '@/entities/session';

import { toAppError, tokenStore } from '@/shared/api';
import { ROUTES } from '@/shared/config';

type GuardArgs = {
  context: { queryClient: QueryClient };
  location: ParsedLocation;
};

/** Khu vực đã đăng nhập: chưa có phiên thì sang trang đăng nhập, kèm đường quay lại. */
export async function requireSession({ context, location }: GuardArgs) {
  const toLogin = () =>
    redirect({
      to: ROUTES.login,
      search: location.href === ROUTES.home ? {} : { redirect: location.href },
      replace: true,
    });

  if (!tokenStore.get()) throw toLogin();

  try {
    // staleTime static: có trong cache thì dùng luôn, không chặn mỗi lần chuyển trang
    return await context.queryClient.query({ ...sessionQueries.me(), staleTime: 'static' });
  } catch (error) {
    if (toAppError(error).status === 401) throw toLogin();
    throw error;
  }
}

/** Trang đăng nhập: đã có phiên thì đi thẳng vào trong. */
export function redirectIfSignedIn(target: string | undefined): void {
  if (tokenStore.get()) throw redirect({ href: target ?? ROUTES.home, replace: true });
}
