import { useMutation, useQueryClient } from '@tanstack/react-query';

import { type User, userApi, userKeys } from '@/entities/user';

import type { UserFormValues } from './user-form-schema';

/** Có `user` thì sửa, không có thì tạo mới. */
export function useSaveUser(user?: User) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (values: UserFormValues) =>
      user ? userApi.update(user.id, values) : userApi.create(values),
    onSuccess: (saved) => {
      queryClient.setQueryData(userKeys.detail(saved.id), saved);
      // Trả promise: form giữ trạng thái đang lưu tới khi danh sách đã mới
      return queryClient.invalidateQueries({ queryKey: userKeys.lists() });
    },
    // Form tự hiển thị lỗi
    meta: { silent: true },
  });
}
