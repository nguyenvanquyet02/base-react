import { useMutation, useQueryClient } from '@tanstack/react-query';

import { type User, userApi, userKeys } from '@/entities/user';

export function useDeleteUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (user: User) => userApi.remove(user.id),
    // Cả khi lỗi (ví dụ người khác đã xoá trước) danh sách cũng cần tải lại
    onSettled: () => queryClient.invalidateQueries({ queryKey: userKeys.lists() }),
  });
}
