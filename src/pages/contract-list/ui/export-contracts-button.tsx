import { useMutation } from '@tanstack/react-query';
import { FileDownIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import type { Contract } from '@/entities/contract';

import { Button } from '@/shared/ui/button';
import { Spinner } from '@/shared/ui/spinner';

import { exportContracts } from '../model/export-contracts';

/** Xuất đúng những dòng đang thấy trên bảng. */
export function ExportContractsButton({ contracts }: { contracts: Contract[] | undefined }) {
  const { t } = useTranslation('contractList');
  const exporting = useMutation({ mutationFn: exportContracts });

  return (
    <Button
      type="button"
      variant="outline"
      disabled={!contracts?.length || exporting.isPending}
      onClick={() => {
        if (contracts) exporting.mutate(contracts);
      }}
    >
      {exporting.isPending ? <Spinner /> : <FileDownIcon />}
      {t('exportExcel')}
    </Button>
  );
}
