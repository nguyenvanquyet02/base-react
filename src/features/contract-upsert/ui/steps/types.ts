import type { Control } from 'react-hook-form';

import type { ContractFormInput, ContractFormValues } from '../../model/contract-form-schema';

export type StepProps = {
  control: Control<ContractFormInput, unknown, ContractFormValues>;
};
