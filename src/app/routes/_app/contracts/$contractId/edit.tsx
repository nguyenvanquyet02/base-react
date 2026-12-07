import { createFileRoute } from '@tanstack/react-router';
import i18n from 'i18next';

import { ContractEditPage } from '@/pages/contract-edit';

export const Route = createFileRoute('/_app/contracts/$contractId/edit')({
  staticData: { permission: 'contract.update', title: () => i18n.t('contractEdit:title') },
  component: ContractEditPage,
});
