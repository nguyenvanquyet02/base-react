import { useTranslation } from 'react-i18next';

import { type Contract, ContractFileLink } from '@/entities/contract';

import { DescriptionList } from './description-list';

export function ContractDocuments({ contract }: { contract: Contract }) {
  const { t } = useTranslation(['contract', 'contractDetail']);

  return (
    <DescriptionList
      rows={[
        [t('contract:fields.mainFile'), <ContractFileLink key="main" file={contract.mainFile} />],
        [
          t('contract:fields.appendices'),
          contract.appendices.length === 0 ? (
            t('contractDetail:none')
          ) : (
            <ul key="appendices" className="flex flex-col gap-1">
              {contract.appendices.map((file) => (
                <li key={file.id}>
                  <ContractFileLink file={file} />
                </li>
              ))}
            </ul>
          ),
        ],
      ]}
    />
  );
}
