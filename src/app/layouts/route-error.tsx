import { useEffect } from 'react';
import { useQueryErrorResetBoundary } from '@tanstack/react-query';
import { type ErrorComponentProps, useRouter } from '@tanstack/react-router';

import { ForbiddenPage, NotFoundPage, ServerErrorPage } from '@/pages/errors';

import { isAppError } from '@/shared/api';

/** Error boundary của route: chọn trang lỗi theo status. */
export function RouteError({ error }: ErrorComponentProps) {
  const router = useRouter();
  const queryErrors = useQueryErrorResetBoundary();

  useEffect(() => {
    // Cho phép useSuspenseQuery chạy lại sau khi người dùng bấm thử lại hoặc quay lại trang
    queryErrors.reset();
  }, [queryErrors]);

  if (isAppError(error) && error.status === 403) return <ForbiddenPage />;
  if (isAppError(error) && error.status === 404) return <NotFoundPage />;

  return (
    <ServerErrorPage
      error={error}
      onRetry={() => {
        void router.invalidate();
      }}
    />
  );
}
