import type { QueryClient } from '@tanstack/react-query';
import { type MakeRouteMatchUnion, type ParsedLocation, redirect } from '@tanstack/react-router';

import { hasPermission, sessionQueries } from '@/entities/session';

import { toAppError, tokenStore } from '@/shared/api';
import { ROUTES } from '@/shared/config';

type GuardArgs = {
  context: { queryClient: QueryClient };
  location: ParsedLocation;
  /** Mọi route đang khớp, gồm cả route con */
  matches: MakeRouteMatchUnion[];
};

async function loadCurrentUser({ context, location }: GuardArgs) {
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

/**
 * Guard chung của khu vực đã đăng nhập: chưa có phiên thì sang trang đăng nhập; route con
 * khai báo `staticData.permission` mà tài khoản không có thì sang /403.
 */
export async function requireSession(args: GuardArgs) {
  const user = await loadCurrentUser(args);
  const required = args.matches.flatMap((match) => match.staticData.permission ?? []);

  if (!hasPermission(user.permissions, required)) {
    throw redirect({ to: ROUTES.forbidden, replace: true });
  }
  return user;
}

/** Trang đăng nhập: đã có phiên thì đi thẳng vào trong. */
export function redirectIfSignedIn(target: string | undefined): void {
  if (tokenStore.get()) throw redirect({ href: target ?? ROUTES.home, replace: true });
}
