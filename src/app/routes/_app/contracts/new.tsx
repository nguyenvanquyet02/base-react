import { createFileRoute } from '@tanstack/react-router';
import i18n from 'i18next';

import { ContractNewPage } from '@/pages/contract-new';

export const Route = createFileRoute('/_app/contracts/new')({
  staticData: { permission: 'contract.create', title: () => i18n.t('contractNew:title') },
  component: ContractNewPage,
});
