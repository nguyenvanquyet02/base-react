import { useMutation } from '@tanstack/react-query';
import { DownloadIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { saveBlob } from '@/shared/lib/download';
import { formatFileSize } from '@/shared/lib/format';
import { Button } from '@/shared/ui/button';
import { Spinner } from '@/shared/ui/spinner';

import { contractFileApi } from '../api/contract-file-api';
import type { ContractFile } from '../model/types';

/** Tên file kèm nút tải về. */
export function ContractFileLink({ file }: { file: ContractFile }) {
  const { t } = useTranslation('contract');
  const download = useMutation({
    mutationFn: async () => {
      saveBlob(await contractFileApi.download(file.id), file.name);
    },
  });

  return (
    <span className="flex min-w-0 items-center gap-2">
      <span className="min-w-0 truncate">{file.name}</span>
      <span className="shrink-0 text-muted-foreground">{formatFileSize(file.size)}</span>
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        aria-label={t('downloadFile', { name: file.name })}
        disabled={download.isPending}
        onClick={() => {
          download.mutate();
        }}
      >
        {download.isPending ? <Spinner /> : <DownloadIcon />}
      </Button>
    </span>
  );
}
