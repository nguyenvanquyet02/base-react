import { createFileRoute } from '@tanstack/react-router';
import i18n from 'i18next';

import { UserDetailPage } from '@/pages/user-detail';

import { userQueries } from '@/entities/user';

export const Route = createFileRoute('/_app/users/$userId')({
  // Chờ có dữ liệu rồi mới hiện trang; lỗi 404 đi tới trang NotFound
  loader: async ({ context, params }) => {
    await context.queryClient.query({
      ...userQueries.detail(params.userId),
      staleTime: 'static',
    });
  },
  staticData: { permission: 'user.read', title: () => i18n.t('userList:detailTitle') },
  component: UserDetailPage,
});
