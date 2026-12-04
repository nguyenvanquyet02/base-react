import { useMutation } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';

import { sessionApi } from '@/entities/session';

import { logoutSession } from '@/shared/api';

/** Việc dọn cache và chuyển trang sau khi đăng xuất nằm ở app/setup. */
export function useLogout() {
  const { t } = useTranslation('auth');

  return useMutation({
    mutationFn: () => logoutSession(sessionApi.logout),
    onError: () => {
      toast.error(t('logoutFailed'));
    },
    meta: { silent: true },
  });
}
