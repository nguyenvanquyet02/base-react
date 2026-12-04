import { useMemo } from 'react';
import { Link } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';

import { usePermissionCheck } from '@/entities/session';
import { type User, UserAvatar } from '@/entities/user';

import { formatDate } from '@/shared/lib/format';
import { createDataTableColumnHelper } from '@/shared/ui/data-table';

import { UserRowActions, type UserRowHandlers } from './user-row-actions';
import { UserStatusCell } from './user-status-cell';

const column = createDataTableColumnHelper<User>();

/** `id` của cột sort được trùng với giá trị `sortBy` của API. */
export function useUserColumns({ onEdit, onDelete }: UserRowHandlers) {
  const { t } = useTranslation(['user', 'userList']);
  const can = usePermissionCheck();
  const hasActions = can('user.update') || can('user.delete');

  return useMemo(() => {
    const dataColumns = [
      column.accessor('name', {
        header: t('user:fields.name'),
        enableSorting: true,
        cell: ({ row: { original: user } }) => (
          <div className="flex items-center gap-2">
            <UserAvatar user={user} size="sm" />
            <Link
              to="/users/$userId"
              params={{ userId: user.id }}
              className="font-medium underline-offset-4 hover:underline"
            >
              {user.name}
            </Link>
          </div>
        ),
      }),
      column.accessor('email', { header: t('user:fields.email'), enableSorting: true }),
      column.accessor('role', {
        header: t('user:fields.role'),
        cell: ({ row }) => t(`user:roles.${row.original.role}`),
      }),
      column.accessor('status', {
        header: t('user:fields.status'),
        cell: ({ row }) => <UserStatusCell user={row.original} />,
      }),
      column.accessor('createdAt', {
        header: t('user:fields.createdAt'),
        enableSorting: true,
        cell: ({ row }) => formatDate(row.original.createdAt),
      }),
    ];
    if (!hasActions) return column.columns(dataColumns);

    return column.columns([
      ...dataColumns,
      column.display({
        id: 'actions',
        header: () => <span className="sr-only">{t('userList:actionsColumn')}</span>,
        meta: { className: 'w-px text-right' },
        cell: ({ row }) => (
          <UserRowActions user={row.original} onEdit={onEdit} onDelete={onDelete} />
        ),
      }),
    ]);
  }, [t, hasActions, onEdit, onDelete]);
}
