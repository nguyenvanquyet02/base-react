import { createFileRoute, stripSearchParams } from '@tanstack/react-router';

import {
  ContractListPage,
  contractListSearchSchema,
  toContractListParams,
} from '@/pages/contract-list';

import { contractQueries } from '@/entities/contract';

import { tableSearchDefaults } from '@/shared/lib/url-state';

export const Route = createFileRoute('/_app/contracts/')({
  validateSearch: contractListSearchSchema,
  search: { middlewares: [stripSearchParams(tableSearchDefaults)] },
  loaderDeps: ({ search }) => toContractListParams(search),
  // Không await: đổi filter không bị chặn điều hướng, trang tự hiển thị trạng thái tải
  loader: ({ context, deps }) => {
    void context.queryClient.query(contractQueries.list(deps)).catch(() => undefined);
  },
  staticData: { permission: 'contract.read' },
  component: ContractListPage,
});
