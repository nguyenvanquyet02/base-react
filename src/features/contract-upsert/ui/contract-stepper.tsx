import { useTranslation } from 'react-i18next';

import { Button } from '@/shared/ui/button';

import { CONTRACT_STEPS } from '../model/contract-steps';

type ContractStepperProps = {
  step: number;
  /** Bước xa nhất đã mở khoá */
  furthest: number;
  disabled: boolean;
  onSelect: (index: number) => void;
};

export function ContractStepper({ step, furthest, disabled, onSelect }: ContractStepperProps) {
  const { t } = useTranslation('contractUpsert');

  return (
    <nav aria-label={t('stepsLabel')}>
      <ol className="grid gap-2 sm:grid-cols-4">
        {CONTRACT_STEPS.map(({ id }, index) => (
          <li key={id}>
            <Button
              type="button"
              variant={index === step ? 'default' : 'outline'}
              className="h-auto w-full justify-start py-2 whitespace-normal"
              aria-current={index === step ? 'step' : undefined}
              disabled={disabled || index > furthest}
              onClick={() => {
                onSelect(index);
              }}
            >
              <span className="tabular-nums">{index + 1}.</span>
              <span className="text-left">{t(`steps.${id}`)}</span>
            </Button>
          </li>
        ))}
      </ol>
    </nav>
  );
}
