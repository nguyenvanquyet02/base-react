import { getRouteApi, Link } from '@tanstack/react-router';
import { PlusIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { Can } from '@/entities/session';

import { Button } from '@/shared/ui/button';
import { DataTable } from '@/shared/ui/data-table';
import { PageHeader } from '@/shared/ui/page-header';
import { StatusView } from '@/shared/ui/status-view';

import { useContractList } from '../model/use-contract-list';
import { ContractFilters } from './contract-filters';
import { ExportContractsButton } from './export-contracts-button';
import { useContractColumns } from './use-contract-columns';

const route = getRouteApi('/_app/contracts/');

export function ContractListPage() {
  const { t } = useTranslation('contractList');
  const search = route.useSearch();
  const navigate = route.useNavigate();
  const { query, table, total } = useContractList(search, navigate);
  const columns = useContractColumns();
  const isFiltered = Boolean(search.q ?? search.status ?? search.signedFrom ?? search.signedTo);

  return (
    <>
      <PageHeader
        title={t('title')}
        description={t('description')}
        actions={
          <>
            <ExportContractsButton
              // Đang giữ dữ liệu của bộ lọc cũ thì chưa cho xuất
              contracts={query.isPlaceholderData ? undefined : query.data?.data}
            />
            <Can permission="contract.create">
              <Button asChild>
                <Link to="/contracts/new">
                  <PlusIcon />
                  {t('addContract')}
                </Link>
              </Button>
            </Can>
          </>
        }
      />
      <ContractFilters
        keyword={table.keyword}
        isFiltered={isFiltered}
        status={search.status}
        signedFrom={search.signedFrom}
        signedTo={search.signedTo}
        onKeywordChange={table.setKeyword}
        onFilterChange={table.setFilter}
        onReset={table.resetFilters}
      />
      <DataTable
        label={t('title')}
        columns={columns}
        data={query.data?.data}
        getRowId={(contract) => contract.id}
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
        onRowClick={(contract) =>
          void navigate({ to: '/contracts/$contractId', params: { contractId: contract.id } })
        }
      />
    </>
  );
}
