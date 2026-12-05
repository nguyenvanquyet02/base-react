import { useTranslation } from 'react-i18next';

import type { Contract } from '@/entities/contract';

import { formatCurrency, formatDate, formatDateTime } from '@/shared/lib/format';

import { DescriptionList } from './description-list';

export function ContractSummary({ contract }: { contract: Contract }) {
  const { t } = useTranslation(['contract', 'contractDetail']);
  const empty = t('contractDetail:none');

  return (
    <DescriptionList
      rows={[
        [t('contract:fields.code'), contract.code],
        [t('contract:fields.title'), contract.title],
        [t('contract:fields.type'), t(`contract:types.${contract.type}`)],
        [t('contract:fields.partnerName'), contract.partnerName],
        [t('contract:fields.partnerTaxCode'), contract.partnerTaxCode],
        [t('contract:fields.partnerRepresentative'), contract.partnerRepresentative],
        [t('contract:fields.partnerEmail'), contract.partnerEmail],
        [t('contract:fields.partnerPhone'), contract.partnerPhone],
        [t('contract:fields.partnerAddress'), contract.partnerAddress],
        [t('contract:fields.value'), formatCurrency(contract.value)],
        [
          t('contract:fields.paymentMethod'),
          t(`contract:paymentMethods.${contract.paymentMethod}`),
        ],
        [t('contract:fields.paymentTermDays'), contract.paymentTermDays],
        [t('contract:fields.signedAt'), formatDate(contract.signedAt)],
        [t('contract:fields.startsAt'), formatDateTime(contract.startsAt)],
        [t('contract:fields.endsAt'), contract.endsAt ? formatDateTime(contract.endsAt) : empty],
        [t('contract:fields.note'), contract.note ?? empty],
      ]}
    />
  );
}
