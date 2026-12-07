import { useSuspenseQuery } from '@tanstack/react-query';
import { getRouteApi, useNavigate } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';

import { contractQueries, ContractStatusBadge } from '@/entities/contract';

import { useGoBack } from '@/shared/lib/hooks';
import { BackButton } from '@/shared/ui/back-button';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/ui/card';
import { PageHeader } from '@/shared/ui/page-header';

import { ContractActions } from './contract-actions';
import { ContractDocuments } from './contract-documents';
import { ContractHistory } from './contract-history';
import { ContractSummary } from './contract-summary';

const route = getRouteApi('/_app/contracts/$contractId/');

export function ContractDetailPage() {
  const { t } = useTranslation('contractDetail');
  const { contractId } = route.useParams();
  const { data: contract } = useSuspenseQuery(contractQueries.detail(contractId));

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
        title={contract.code}
        description={contract.title}
        actions={<ContractActions key={contract.id} contract={contract} />}
      />
      <div>
        <ContractStatusBadge status={contract.status} />
      </div>
      <div className="grid max-w-5xl items-start gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>
              <h2>{t('info')}</h2>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ContractSummary contract={contract} />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>
              <h2>{t('documents')}</h2>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ContractDocuments contract={contract} />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>
              <h2>{t('history.title')}</h2>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ContractHistory contract={contract} />
          </CardContent>
        </Card>
      </div>
    </>
  );
}
