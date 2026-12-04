import { queryOptions } from '@tanstack/react-query';

import { sessionApi } from './session-api';

export const sessionKeys = {
  all: ['session'] as const,
  me: () => [...sessionKeys.all, 'me'] as const,
};

export const sessionQueries = {
  /** Người dùng hiện tại và quyền. Đây là server state: không copy vào store. */
  me: () =>
    queryOptions({
      queryKey: sessionKeys.me(),
      queryFn: ({ signal }) => sessionApi.getMe({ signal }),
      staleTime: 5 * 60_000,
    }),
};
