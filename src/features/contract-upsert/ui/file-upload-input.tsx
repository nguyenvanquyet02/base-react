import { XIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { type ContractFile, ContractFileLink } from '@/entities/contract';

import { Button } from '@/shared/ui/button';
import { FieldError } from '@/shared/ui/field';
import { Input } from '@/shared/ui/input';
import { Spinner } from '@/shared/ui/spinner';

import { FILE_ACCEPT } from '../model/check-file';
import { useUploadFiles } from '../model/use-upload-files';

type FileUploadInputProps = {
  id: string;
  'aria-invalid': boolean;
  'aria-describedby': string | undefined;
  ref: (element: HTMLInputElement | null) => void;
  onBlur: () => void;
  files: ContractFile[];
  /** 1 thì file mới thay file cũ */
  maxFiles: number;
  onFilesChange: (files: ContractFile[]) => void;
};

export function FileUploadInput({
  files,
  maxFiles,
  onFilesChange,
  ...field
}: FileUploadInputProps) {
  const { t } = useTranslation('contractUpsert');
  const isSingle = maxFiles === 1;
  const room = isSingle ? 1 : maxFiles - files.length;
  const { upload, error, isUploading } = useUploadFiles({
    room,
    onUploaded: (uploaded) => {
      onFilesChange(isSingle ? uploaded : [...files, ...uploaded]);
    },
  });

  return (
    <div className="flex flex-col gap-2">
      <Input
        {...field}
        type="file"
        accept={FILE_ACCEPT}
        multiple={!isSingle}
        disabled={isUploading || room === 0}
        onChange={(event) => {
          const selected = Array.from(event.target.files ?? []);
          // Cho phép chọn lại đúng file vừa chọn
          event.target.value = '';
          void upload(selected);
        }}
      />
      {isUploading ? (
        <p role="status" className="flex items-center gap-2 text-muted-foreground">
          <Spinner />
          {t('upload.uploading')}
        </p>
      ) : null}
      {error ? <FieldError>{error}</FieldError> : null}
      {files.length > 0 ? (
        <ul className="flex flex-col gap-1">
          {files.map((file) => (
            <li key={file.id} className="flex items-center justify-between gap-2">
              <ContractFileLink file={file} />
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                aria-label={t('upload.remove', { name: file.name })}
                disabled={isUploading}
                onClick={() => {
                  onFilesChange(files.filter((item) => item.id !== file.id));
                }}
              >
                <XIcon />
              </Button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
