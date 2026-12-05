import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';

import { createDataTableColumnHelper, DataTable } from '@/shared/ui/data-table';

import { type DemoRow, useDemoTable } from '../model/use-demo-table';

const column = createDataTableColumnHelper<DemoRow>();

export function DemoTable() {
  const { t } = useTranslation('designSystem');
  const { rows, sort, setSort, pagination } = useDemoTable();
  const columns = useMemo(
    () =>
      column.columns([
        column.accessor('name', { header: t('sample.name') }),
        column.accessor('quantity', { header: t('sample.quantity'), enableSorting: true }),
      ]),
    [t],
  );

  return (
    <div className="w-full">
      <DataTable
        label={t('sample.tableLabel')}
        columns={columns}
        data={rows}
        getRowId={(row) => row.id}
        sort={sort}
        onSortChange={setSort}
        pagination={pagination}
      />
    </div>
  );
}
