import { useMutation, useQueryClient } from '@tanstack/react-query';

import { sessionApi, sessionQueries } from '@/entities/session';

import { authChannel, startSession } from '@/shared/api';

import type { LoginFormValues } from './login-schema';

export function useLogin() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (credentials: LoginFormValues) => {
      await startSession(() => sessionApi.login(credentials));
      // Dữ liệu của phiên trước (có thể là người khác) không được dùng lại
      queryClient.clear();
      const user = await queryClient.query(sessionQueries.me());
      authChannel.post({ type: 'LOGIN', userId: user.id });
      return user;
    },
    // Form tự hiển thị lỗi
    meta: { silent: true },
  });
}
