import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';

import { type ContractFile, contractFileApi } from '@/entities/contract';

import { getErrorMessage, toAppError } from '@/shared/api';

import { checkFile } from './check-file';

export const UPLOAD_MUTATION_KEY = ['contract-file-upload'] as const;

type Options = {
  /** Số file còn được thêm */
  room: number;
  onUploaded: (files: ContractFile[]) => void;
};

export function useUploadFiles({ room, onUploaded }: Options) {
  const { t } = useTranslation('contractUpsert');
  const [error, setError] = useState<string>();
  const mutation = useMutation({
    mutationKey: UPLOAD_MUTATION_KEY,
    mutationFn: (files: File[]) => Promise.all(files.map((file) => contractFileApi.upload(file))),
    // Lỗi hiện ngay dưới ô chọn file
    meta: { silent: true },
  });

  const upload = async (files: File[]) => {
    if (files.length === 0) return;
    const problem =
      files.length > room ? 'tooManyFiles' : files.map(checkFile).find((result) => result);
    setError(problem && t(`upload.${problem}`));
    if (problem) return;
    try {
      onUploaded(await mutation.mutateAsync(files));
    } catch (failure) {
      setError(toAppError(failure).fieldErrors?.file ?? getErrorMessage(failure));
    }
  };

  return { upload, error, isUploading: mutation.isPending };
}
