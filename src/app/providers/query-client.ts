import { MutationCache, QueryCache, QueryClient } from '@tanstack/react-query';

import { isAppError } from '@/shared/api';

import { notifyError } from './notify-error';

const MAX_RETRIES = 2;

/** Lỗi 4xx gửi lại cũng vẫn lỗi: chỉ retry lỗi mạng và lỗi server. */
export function shouldRetry(failureCount: number, error: unknown): boolean {
  const isClientError = isAppError(error) && error.status >= 400 && error.status < 500;
  return !isClientError && failureCount < MAX_RETRIES;
}

export function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 30_000,
        // Hệ thống quản trị: tránh refetch gây nháy giao diện khi chuyển cửa sổ
        refetchOnWindowFocus: false,
        retry: shouldRetry,
      },
      mutations: { retry: false },
    },
    queryCache: new QueryCache({
      onError: (error, query) => {
        if (!query.meta?.silent) notifyError(error);
      },
    }),
    mutationCache: new MutationCache({
      onError: (error, _variables, _onMutateResult, mutation) => {
        if (!mutation.meta?.silent) notifyError(error);
      },
    }),
  });
}

export const queryClient = createQueryClient();
