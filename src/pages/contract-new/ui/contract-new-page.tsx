import { useNavigate } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';

import { ContractForm } from '@/features/contract-upsert';

import { useGoBack } from '@/shared/lib/hooks';
import { BackButton } from '@/shared/ui/back-button';
import { Card, CardContent } from '@/shared/ui/card';
import { PageHeader } from '@/shared/ui/page-header';

export function ContractNewPage() {
  const { t } = useTranslation('contractNew');
  const navigate = useNavigate();
  const goBack = useGoBack(() => void navigate({ to: '/contracts' }));

  return (
    <>
      <PageHeader
        back={
          <BackButton
            onClick={() => {
              goBack();
            }}
          />
        }
        title={t('title')}
        description={t('description')}
      />
      <Card>
        <CardContent>
          <ContractForm
            // replace: Back từ trang chi tiết không quay lại form đã gửi
            onSaved={(contract) =>
              void navigate({
                to: '/contracts/$contractId',
                params: { contractId: contract.id },
                replace: true,
                ignoreBlocker: true,
              })
            }
            onCancel={() => {
              goBack();
            }}
          />
        </CardContent>
      </Card>
    </>
  );
}
