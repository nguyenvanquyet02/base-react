import type { QueryClient } from '@tanstack/react-query';
import { createRouter, type RouterHistory } from '@tanstack/react-router';

import { NotFoundPage } from '@/pages/errors';

import { PageLoader } from '@/shared/ui/page-loader';

import { RouteError } from '../layouts/route-error';
import { routeTree } from '../routeTree.gen';

type CreateAppRouterOptions = {
  queryClient: QueryClient;
  /** Test truyền memory history */
  history?: RouterHistory;
};

export function createAppRouter({ queryClient, history }: CreateAppRouterOptions) {
  return createRouter({
    routeTree,
    ...(history ? { history } : {}),
    context: { queryClient },
    defaultPreload: 'intent',
    // Để TanStack Query quyết định dữ liệu còn mới hay không
    defaultPreloadStaleTime: 0,
    scrollRestoration: true,
    defaultErrorComponent: RouteError,
    defaultNotFoundComponent: NotFoundPage,
    defaultPendingComponent: PageLoader,
  });
}

export type AppRouter = ReturnType<typeof createAppRouter>;
