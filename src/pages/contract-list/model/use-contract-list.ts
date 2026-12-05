import { useQuery } from '@tanstack/react-query';

import { contractQueries } from '@/entities/contract';

import { useTableSearch } from '@/shared/lib/url-state';

import { type ContractListSearch, toContractListParams } from './search-schema';

type Navigate = Parameters<typeof useTableSearch<ContractListSearch>>[0]['navigate'];

/** Nối search params trên URL với query danh sách. */
export function useContractList(search: ContractListSearch, navigate: Navigate) {
  const query = useQuery(contractQueries.list(toContractListParams(search)));
  const total = query.data?.meta.total;
  const table = useTableSearch({
    search,
    navigate,
    // Dữ liệu đang giữ của bộ lọc cũ không được dùng để kéo trang về
    total: query.isPlaceholderData ? undefined : total,
  });

  return { query, table, total };
}
