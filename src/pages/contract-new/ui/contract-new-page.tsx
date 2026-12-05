import { useNavigate } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';

import { ContractForm } from '@/features/contract-upsert';

import { Card, CardContent } from '@/shared/ui/card';
import { PageHeader } from '@/shared/ui/page-header';

export function ContractNewPage() {
  const { t } = useTranslation('contractNew');
  const navigate = useNavigate();

  return (
    <>
      <PageHeader title={t('title')} description={t('description')} />
      <Card className="max-w-3xl">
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
            onCancel={() => void navigate({ to: '/contracts' })}
          />
        </CardContent>
      </Card>
    </>
  );
}
