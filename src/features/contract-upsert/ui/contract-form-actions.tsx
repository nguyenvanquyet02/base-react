import { useTranslation } from 'react-i18next';

import { Button } from '@/shared/ui/button';
import { Spinner } from '@/shared/ui/spinner';

type ContractFormActionsProps = {
  isEdit: boolean;
  isFirst: boolean;
  isLast: boolean;
  isBusy: boolean;
  isUploading: boolean;
  onBack: () => void;
  onCancel: () => void;
};

export function ContractFormActions(props: ContractFormActionsProps) {
  const { isEdit, isFirst, isLast, isBusy, isUploading, onBack, onCancel } = props;
  const { t } = useTranslation(['common', 'contractUpsert']);
  const finish = isEdit ? t('common:actions.save') : t('common:actions.create');

  return (
    <div className="flex flex-wrap justify-between gap-2">
      <Button type="button" variant="outline" onClick={onCancel}>
        {t('common:actions.cancel')}
      </Button>
      <div className="flex gap-2">
        {isFirst ? null : (
          <Button type="button" variant="outline" disabled={isBusy} onClick={onBack}>
            {t('contractUpsert:back')}
          </Button>
        )}
        <Button
          type="submit"
          disabled={isBusy}
          onClick={(event) => {
            // Nháy đúp ở "Tiếp tục" của bước 3 không được bấm luôn nút lưu hiện ra tại chỗ đó
            if (event.detail > 1) event.preventDefault();
          }}
        >
          {isBusy && !isUploading ? <Spinner /> : null}
          {isLast ? finish : t('contractUpsert:next')}
        </Button>
      </div>
    </div>
  );
}
