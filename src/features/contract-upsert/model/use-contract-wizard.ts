import { useState } from 'react';
import type { UseFormTrigger } from 'react-hook-form';

import type { ContractFormInput } from './contract-form-schema';
import { CONTRACT_STEPS, LAST_STEP } from './contract-steps';

type Options = {
  trigger: UseFormTrigger<ContractFormInput>;
  /** Form sửa đã có đủ dữ liệu nên được nhảy tới bước bất kỳ */
  allUnlocked: boolean;
};

export function useContractWizard({ trigger, allUnlocked }: Options) {
  const [step, setStep] = useState(0);
  const [furthest, setFurthest] = useState(allUnlocked ? LAST_STEP : 0);

  const show = (index: number) => {
    setStep(index);
    setFurthest((current) => Math.max(current, index));
  };

  /** Lùi thì đi ngay; tiến thì bước hiện tại phải hợp lệ. */
  const goTo = async (index: number) => {
    const current = CONTRACT_STEPS[step];
    if (index > step && current && !(await trigger(current.fields, { shouldFocus: true }))) return;
    show(index);
  };

  return { step, furthest, isLast: step === LAST_STEP, goTo, show };
}
