import type { FieldPathByValue, FieldValues } from 'react-hook-form';

import { DatePickerInput } from './date-picker-input';
import { FormField } from './form-field';
import type { BaseFieldProps } from './types';

type FormDatePickerProps<
  TValues extends FieldValues,
  TName extends FieldPathByValue<TValues, Date | null>,
  TOutput,
> = BaseFieldProps<TValues, TName, TOutput> & {
  min?: Date;
  max?: Date;
  placeholder?: string;
};

/** Giá trị trong form là `Date | null` (nửa đêm giờ địa phương). Mapper đổi sang chuỗi của API. */
export function FormDatePicker<
  TValues extends FieldValues,
  TName extends FieldPathByValue<TValues, Date | null>,
  TOutput,
>({
  control,
  name,
  label,
  description,
  disabled,
  min,
  max,
  placeholder,
}: FormDatePickerProps<TValues, TName, TOutput>) {
  return (
    <FormField control={control} name={name} label={label} description={description}>
      {({ value, onChange, disabled: fieldDisabled, ...field }) => (
        <DatePickerInput
          {...field}
          value={value ?? null}
          onValueChange={onChange}
          min={min}
          max={max}
          placeholder={placeholder}
          disabled={Boolean(disabled ?? fieldDisabled)}
        />
      )}
    </FormField>
  );
}
