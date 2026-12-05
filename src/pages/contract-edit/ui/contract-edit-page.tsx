import { useSuspenseQuery } from '@tanstack/react-query';
import { getRouteApi, Link, useNavigate } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';

import { ContractForm } from '@/features/contract-upsert';

import { contractQueries, isContractEditable } from '@/entities/contract';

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
  const toDetail = (options: { ignoreBlocker?: boolean; replace?: boolean } = {}) =>
    void navigate({ to: '/contracts/$contractId', params: { contractId }, ...options });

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
      <PageHeader title={t('contractEdit:title')} description={contract.code} />
      <Card className="max-w-3xl">
        <CardContent>
          <ContractForm
            key={contract.id}
            contract={contract}
            onSaved={() => {
              toDetail({ ignoreBlocker: true, replace: true });
            }}
            onCancel={() => {
              toDetail();
            }}
          />
        </CardContent>
      </Card>
    </>
  );
}
