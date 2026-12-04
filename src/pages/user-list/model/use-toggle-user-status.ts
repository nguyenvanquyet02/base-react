import { type QueryClient, useMutation, useQueryClient } from '@tanstack/react-query';

import { type User, userApi, userKeys, userQueries, type UserStatus } from '@/entities/user';

import type { Paginated } from '@/shared/api';

const MUTATION_KEY = ['users', 'toggle-status'] as const;

/** Ghi trạng thái mới vào mọi trang danh sách và trang chi tiết đang có trong cache. */
function writeStatus(queryClient: QueryClient, id: string, status: UserStatus): void {
  const apply = (user: User) => (user.id === id ? { ...user, status } : user);

  queryClient.setQueriesData<Paginated<User>>({ queryKey: userKeys.lists() }, (page) =>
    page ? { ...page, data: page.data.map(apply) } : page,
  );
  queryClient.setQueryData(userQueries.detail(id).queryKey, (user) => (user ? apply(user) : user));
}

/** Bật/tắt trạng thái với optimistic update: đổi ngay trên giao diện, lỗi thì trả lại. */
export function useToggleUserStatus(user: User) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: MUTATION_KEY,
    mutationFn: (status: UserStatus) => userApi.update(user.id, { status }),
    onMutate: async (status) => {
      // Request đang chạy dở không được ghi đè giá trị vừa đặt
      await queryClient.cancelQueries({ queryKey: userKeys.all });
      writeStatus(queryClient, user.id, status);
      return { previous: user.status };
    },
    onError: (_error, _status, context) => {
      // Chỉ trả lại đúng người này, không đè lên thay đổi khác đang chạy
      if (context) writeStatus(queryClient, user.id, context.previous);
    },
    onSettled: () => {
      // Còn thao tác khác đang chạy thì để lượt cuối cùng tải lại
      if (queryClient.isMutating({ mutationKey: MUTATION_KEY }) > 1) return undefined;
      return queryClient.invalidateQueries({ queryKey: userKeys.all });
    },
  });
}
