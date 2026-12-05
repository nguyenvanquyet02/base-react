import type { FieldPathByValue, FieldValues } from 'react-hook-form';

import { FormField } from './form-field';
import { NumberFieldInput } from './number-field-input';
import type { BaseFieldProps } from './types';

type FormNumberInputProps<
  TValues extends FieldValues,
  TName extends FieldPathByValue<TValues, number | null>,
  TOutput,
> = BaseFieldProps<TValues, TName, TOutput> & {
  integer?: boolean;
  placeholder?: string;
};

/** Giá trị trong form là `number | null` (ô trống là `null`). */
export function FormNumberInput<
  TValues extends FieldValues,
  TName extends FieldPathByValue<TValues, number | null>,
  TOutput,
>({
  control,
  name,
  label,
  description,
  disabled,
  integer,
  placeholder,
}: FormNumberInputProps<TValues, TName, TOutput>) {
  return (
    <FormField control={control} name={name} label={label} description={description}>
      {({ value, onChange, disabled: fieldDisabled, ...field }) => (
        <NumberFieldInput
          {...field}
          value={typeof value === 'number' ? value : null}
          onValueChange={onChange}
          integer={integer}
          placeholder={placeholder}
          disabled={Boolean(disabled ?? fieldDisabled)}
        />
      )}
    </FormField>
  );
}
