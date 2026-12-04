import { useQuery } from '@tanstack/react-query';

import { userQueries } from '@/entities/user';

import { useTableSearch } from '@/shared/lib/url-state';

import { toUserListParams, type UserListSearch } from './search-schema';

type Navigate = Parameters<typeof useTableSearch<UserListSearch>>[0]['navigate'];

/** Nối search params trên URL với query danh sách. */
export function useUserList(search: UserListSearch, navigate: Navigate) {
  const query = useQuery(userQueries.list(toUserListParams(search)));
  const total = query.data?.meta.total;
  const table = useTableSearch({
    search,
    navigate,
    // Dữ liệu đang giữ của bộ lọc cũ không được dùng để kéo trang về
    total: query.isPlaceholderData ? undefined : total,
  });

  return { query, table, total };
}
