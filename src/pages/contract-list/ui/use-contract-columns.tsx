import { useMemo } from 'react';
import { Link } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';

import { type Contract, ContractStatusBadge } from '@/entities/contract';

import { formatCurrency, formatDate } from '@/shared/lib/format';
import { createDataTableColumnHelper } from '@/shared/ui/data-table';

const column = createDataTableColumnHelper<Contract>();

/** `id` của cột sort được trùng với giá trị `sortBy` của API. */
export function useContractColumns() {
  const { t } = useTranslation('contract');

  return useMemo(
    () =>
      column.columns([
        column.accessor('code', {
          header: t('fields.code'),
          enableSorting: true,
          cell: ({ row: { original: contract } }) => (
            <Link
              to="/contracts/$contractId"
              params={{ contractId: contract.id }}
              className="font-medium underline-offset-4 hover:underline"
            >
              {contract.code}
            </Link>
          ),
        }),
        column.accessor('title', { header: t('fields.title') }),
        column.accessor('partnerName', { header: t('fields.partnerName') }),
        column.accessor('type', {
          header: t('fields.type'),
          cell: ({ row }) => t(`types.${row.original.type}`),
        }),
        column.accessor('value', {
          header: t('fields.value'),
          enableSorting: true,
          meta: { className: 'text-right tabular-nums' },
          cell: ({ row }) => formatCurrency(row.original.value),
        }),
        column.accessor('signedAt', {
          header: t('fields.signedAt'),
          enableSorting: true,
          cell: ({ row }) => formatDate(row.original.signedAt),
        }),
        column.accessor('status', {
          header: t('fields.status'),
          cell: ({ row }) => <ContractStatusBadge status={row.original.status} />,
        }),
      ]),
    [t],
  );
}
