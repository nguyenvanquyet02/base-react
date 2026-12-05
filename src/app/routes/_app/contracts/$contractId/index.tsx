import { createFileRoute } from '@tanstack/react-router';

import { ContractDetailPage } from '@/pages/contract-detail';

export const Route = createFileRoute('/_app/contracts/$contractId/')({
  staticData: { permission: 'contract.read' },
  component: ContractDetailPage,
});
