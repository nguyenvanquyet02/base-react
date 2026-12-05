import { useBlocker } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';

import { ConfirmDialog } from '@/shared/ui/confirm-dialog';

type UnsavedChangesGuardProps = {
  /** Đang có thay đổi chưa lưu */
  when: boolean;
};

/**
 * Hỏi lại trước khi rời trang: chuyển trang trong app hiện hộp thoại, tải lại hoặc đóng tab
 * dùng cảnh báo của trình duyệt. Chuyển trang sau khi lưu thì truyền `ignoreBlocker: true`.
 */
export function UnsavedChangesGuard({ when }: UnsavedChangesGuardProps) {
  const { t } = useTranslation('common');
  const blocker = useBlocker({
    shouldBlockFn: () => when,
    enableBeforeUnload: () => when,
    withResolver: true,
  });

  return (
    <ConfirmDialog
      open={blocker.status === 'blocked'}
      onOpenChange={(open) => {
        if (!open) blocker.reset?.();
      }}
      title={t('unsaved.title')}
      description={t('unsaved.description')}
      confirmLabel={t('unsaved.leave')}
      cancelLabel={t('unsaved.stay')}
      destructive
      onConfirm={() => blocker.proceed?.()}
    />
  );
}
