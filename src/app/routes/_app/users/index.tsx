import { createFileRoute, stripSearchParams } from '@tanstack/react-router';

import { toUserListParams, UserListPage, userListSearchSchema } from '@/pages/user-list';

import { userQueries } from '@/entities/user';

import { tableSearchDefaults } from '@/shared/lib/url-state';

export const Route = createFileRoute('/_app/users/')({
  validateSearch: userListSearchSchema,
  search: { middlewares: [stripSearchParams(tableSearchDefaults)] },
  loaderDeps: ({ search }) => toUserListParams(search),
  // Không await: đổi filter không bị chặn điều hướng, trang tự hiển thị trạng thái tải
  loader: ({ context, deps }) => {
    void context.queryClient.query(userQueries.list(deps)).catch(() => undefined);
  },
  staticData: { permission: 'user.read' },
  component: UserListPage,
});
