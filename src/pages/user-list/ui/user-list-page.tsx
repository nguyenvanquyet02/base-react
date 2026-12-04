import { useCallback, useState } from 'react';
import { getRouteApi, Link } from '@tanstack/react-router';
import { PlusIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { DeleteUserDialog } from '@/features/user-delete';
import { UserFormDialog } from '@/features/user-upsert';

import { Can } from '@/entities/session';
import type { User } from '@/entities/user';

import { Button } from '@/shared/ui/button';
import { DataTable } from '@/shared/ui/data-table';
import { PageHeader } from '@/shared/ui/page-header';
import { StatusView } from '@/shared/ui/status-view';

import { useUserList } from '../model/use-user-list';
import { useUserColumns } from './use-user-columns';
import { UserFilters } from './user-filters';

const route = getRouteApi('/_app/users/');

export function UserListPage() {
  const { t } = useTranslation('userList');
  const search = route.useSearch();
  const { query, table, total } = useUserList(search, route.useNavigate());
  // Trạng thái dialog là local UI state, không đưa lên URL
  const [editing, setEditing] = useState<{ user: User; open: boolean } | null>(null);
  const [deleting, setDeleting] = useState<User | null>(null);
  const columns = useUserColumns({
    onEdit: useCallback((user: User) => {
      setEditing({ user, open: true });
    }, []),
    onDelete: setDeleting,
  });
  const isFiltered = Boolean(search.q ?? search.status);

  return (
    <>
      <PageHeader
        title={t('title')}
        description={t('description')}
        actions={
          <Can permission="user.create">
            <Button asChild>
              <Link to="/users/new">
                <PlusIcon />
                {t('addUser')}
              </Link>
            </Button>
          </Can>
        }
      />
      <UserFilters
        keyword={table.keyword}
        status={search.status}
        onKeywordChange={table.setKeyword}
        onStatusChange={(status) => {
          table.setFilter({ status });
        }}
        onReset={table.resetFilters}
      />
      <DataTable
        label={t('title')}
        columns={columns}
        data={query.data?.data}
        getRowId={(user) => user.id}
        isFetching={query.isFetching}
        isError={query.isError}
        onRetry={() => void query.refetch()}
        sort={table.sort}
        onSortChange={table.setSort}
        pagination={{
          page: table.page,
          pageSize: table.pageSize,
          total,
          onPageChange: table.setPage,
          onPageSizeChange: table.setPageSize,
        }}
        emptyState={isFiltered ? <StatusView title={t('noMatches')} /> : undefined}
      />
      <UserFormDialog
        open={editing?.open ?? false}
        user={editing?.user}
        onOpenChange={(open) => {
          setEditing((current) => (current ? { ...current, open } : current));
        }}
      />
      <DeleteUserDialog
        user={deleting}
        onClose={() => {
          setDeleting(null);
        }}
      />
    </>
  );
}
