import { keepPreviousData, queryOptions } from '@tanstack/react-query';

import type { UserListParams } from '../model/types';
import { userApi } from './user-api';

export const userKeys = {
  all: ['users'] as const,
  lists: () => [...userKeys.all, 'list'] as const,
  list: (params: UserListParams) => [...userKeys.lists(), params] as const,
  details: () => [...userKeys.all, 'detail'] as const,
  detail: (id: string) => [...userKeys.details(), id] as const,
};

export const userQueries = {
  list: (params: UserListParams) =>
    queryOptions({
      queryKey: userKeys.list(params),
      // signal: huỷ request cũ khi filter đổi
      queryFn: ({ signal }) => userApi.getList(params, { signal }),
      placeholderData: keepPreviousData,
    }),
  detail: (id: string) =>
    queryOptions({
      queryKey: userKeys.detail(id),
      queryFn: ({ signal }) => userApi.getById(id, { signal }),
      // Lỗi tải chi tiết do error boundary của route hiển thị (trang 404, 500)
      meta: { silent: true },
    }),
};
