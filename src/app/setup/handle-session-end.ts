import type { QueryClient } from '@tanstack/react-query';
import i18n from 'i18next';
import { toast } from 'sonner';

import { ROUTES } from '@/shared/config';

import type { AppRouter } from '../providers/router';

export type SessionEndReason = 'logout' | 'expired' | 'remote';

export type SessionEndDependencies = {
  queryClient: QueryClient;
  router: AppRouter;
};

/** Dọn dẹp giao diện khi phiên kết thúc, dù do đâu. Token đã được shared/api xoá. */
export function createSessionEndHandler({ queryClient, router }: SessionEndDependencies) {
  return async (reason: SessionEndReason): Promise<void> => {
    if (reason === 'expired') {
      toast.info(i18n.t('auth:sessionExpired'), { id: 'session-expired', duration: 10_000 });
    }
    await queryClient.cancelQueries();

    const { pathname, href } = router.state.location;
    if (pathname !== ROUTES.login) {
      // Phiên mất ngoài ý muốn thì đăng nhập lại sẽ quay về đúng chỗ đang làm
      const search = reason === 'logout' || href === ROUTES.home ? {} : { redirect: href };
      // ignoreBlocker: phiên đã mất, hỏi "rời trang?" lúc này chỉ giữ người dùng ở lại trang hỏng
      await router.navigate({ to: ROUTES.login, search, replace: true, ignoreBlocker: true });
    }
    // Xoá sau khi đã rời trang được bảo vệ, để không component nào gọi lại API
    queryClient.clear();
  };
}
