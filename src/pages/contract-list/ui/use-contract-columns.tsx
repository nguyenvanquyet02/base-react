import { useMemo } from 'react';
import { Link } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';

import { type Contract, ContractStatusBadge } from '@/entities/contract';

import { formatCurrency, formatDate } from '@/shared/lib/format';
import { createDataTableColumnHelper } from '@/shared/ui/data-table';

import { ContractRowActions } from './contract-row-actions';

const column = createDataTableColumnHelper<Contract>();

/** `id` của cột sort được trùng với giá trị `sortBy` của API. */
export function useContractColumns() {
  const { t } = useTranslation(['contract', 'common']);

  return useMemo(
    () =>
      column.columns([
        column.accessor('code', {
          header: t('contract:fields.code'),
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
        column.accessor('title', { header: t('contract:fields.title') }),
        column.accessor('partnerName', {
          header: t('contract:fields.partnerName'),
        }),
        column.accessor('type', {
          header: t('contract:fields.type'),
          cell: ({ row }) => t(`contract:types.${row.original.type}`),
        }),
        column.accessor('value', {
          header: t('contract:fields.value'),
          enableSorting: true,
          meta: { className: 'text-right tabular-nums' },
          cell: ({ row }) => formatCurrency(row.original.value),
        }),
        column.accessor('signedAt', {
          header: t('contract:fields.signedAt'),
          enableSorting: true,
          cell: ({ row }) => formatDate(row.original.signedAt),
        }),
        column.accessor('status', {
          header: t('contract:fields.status'),
          cell: ({ row }) => <ContractStatusBadge status={row.original.status} />,
        }),
        column.display({
          id: 'actions',
          header: '',
          meta: { className: 'text-right' },
          cell: ({ row: { original: contract } }) => <ContractRowActions contract={contract} />,
        }),
      ]),
    [t],
  );
}
