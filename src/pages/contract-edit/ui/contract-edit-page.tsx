import { useSuspenseQuery } from '@tanstack/react-query';
import { getRouteApi, Link, useNavigate } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';

import { ContractForm } from '@/features/contract-upsert';

import { contractQueries, isContractEditable } from '@/entities/contract';

import { useGoBack } from '@/shared/lib/hooks';
import { BackButton } from '@/shared/ui/back-button';
import { Button } from '@/shared/ui/button';
import { Card, CardContent } from '@/shared/ui/card';
import { PageHeader } from '@/shared/ui/page-header';
import { StatusView } from '@/shared/ui/status-view';

const route = getRouteApi('/_app/contracts/$contractId/edit');

export function ContractEditPage() {
  const { t } = useTranslation(['contractEdit', 'contract']);
  const { contractId } = route.useParams();
  const { data: contract } = useSuspenseQuery(contractQueries.detail(contractId));
  const navigate = useNavigate();
  // Lùi lịch sử thay vì mở trang chi tiết mới, để "Quay lại" ở đó không trở về form
  const goBack = useGoBack(
    (options) =>
      void navigate({
        to: '/contracts/$contractId',
        params: { contractId },
        replace: true,
        ...options,
      }),
  );

  if (!isContractEditable(contract)) {
    return (
      <StatusView
        title={t('contractEdit:locked', {
          status: t(`contract:statuses.${contract.status}`),
        })}
        description={t('contractEdit:lockedDescription')}
        action={
          <Button asChild>
            <Link to="/contracts/$contractId" params={{ contractId }}>
              {t('contractEdit:backToDetail')}
            </Link>
          </Button>
        }
      />
    );
  }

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
        title={t('contractEdit:title')}
        description={contract.code}
      />
      <Card>
        <CardContent>
          <ContractForm
            key={contract.id}
            contract={contract}
            onSaved={() => {
              goBack({ ignoreBlocker: true });
            }}
            onCancel={() => {
              goBack();
            }}
          />
        </CardContent>
      </Card>
    </>
  );
}
