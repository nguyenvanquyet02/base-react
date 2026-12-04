import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';

import { type User, userKeys } from '@/entities/user';

import { ConfirmDialog } from '@/shared/ui/confirm-dialog';

import { useDeleteUser } from '../model/use-delete-user';

type DeleteUserDialogProps = {
  /** Người dùng sắp bị xoá; `null` thì dialog đóng */
  user: User | null;
  onClose: () => void;
  /** Chạy sau khi xoá xong, ví dụ rời khỏi trang chi tiết */
  onDeleted?: () => unknown;
};

export function DeleteUserDialog({ user, onClose, onDeleted }: DeleteUserDialogProps) {
  const { t } = useTranslation(['userDelete', 'common']);
  const queryClient = useQueryClient();
  const remove = useDeleteUser();
  // Giữ tên trong lúc dialog đang chạy hiệu ứng đóng
  const [shown, setShown] = useState(user);
  if (user && user !== shown) setShown(user);

  const confirm = async (target: User) => {
    try {
      await remove.mutateAsync(target);
    } catch {
      // Toast lỗi chung đã hiển thị
      onClose();
      return;
    }
    toast.success(t('userDelete:deleted', { name: target.name }));
    onClose();
    // Rời trang trước rồi mới xoá cache, nếu không trang chi tiết sẽ tải lại và gặp 404
    await onDeleted?.();
    queryClient.removeQueries({ queryKey: userKeys.detail(target.id) });
  };

  return (
    <ConfirmDialog
      open={user !== null}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
      title={t('userDelete:title')}
      description={t('userDelete:description', { name: shown?.name ?? '' })}
      confirmLabel={t('common:actions.delete')}
      destructive
      pending={remove.isPending}
      onConfirm={() => {
        if (user) void confirm(user);
      }}
    />
  );
}
