import { keepPreviousData, queryOptions } from '@tanstack/react-query';

import type { ContractListParams } from '../model/types';
import { contractApi } from './contract-api';

export const contractKeys = {
  all: ['contracts'] as const,
  lists: () => [...contractKeys.all, 'list'] as const,
  list: (params: ContractListParams) => [...contractKeys.lists(), params] as const,
  details: () => [...contractKeys.all, 'detail'] as const,
  detail: (id: string) => [...contractKeys.details(), id] as const,
};

export const contractQueries = {
  list: (params: ContractListParams) =>
    queryOptions({
      queryKey: contractKeys.list(params),
      // signal: huỷ request cũ khi filter đổi
      queryFn: ({ signal }) => contractApi.getList(params, { signal }),
      placeholderData: keepPreviousData,
    }),
  detail: (id: string) =>
    queryOptions({
      queryKey: contractKeys.detail(id),
      queryFn: ({ signal }) => contractApi.getById(id, { signal }),
      // Lỗi tải chi tiết do error boundary của route hiển thị (trang 404, 500)
      meta: { silent: true },
    }),
};
