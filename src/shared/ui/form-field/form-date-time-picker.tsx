import type { FieldPathByValue, FieldValues } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { DateTimePickerInput } from './date-time-picker-input';
import { FormField } from './form-field';
import type { BaseFieldProps } from './types';

type FormDateTimePickerProps<
  TValues extends FieldValues,
  TName extends FieldPathByValue<TValues, Date | null>,
  TOutput,
> = BaseFieldProps<TValues, TName, TOutput> & {
  min?: Date;
  max?: Date;
  placeholder?: string;
};

/** Giá trị trong form là `Date | null` (giờ địa phương). Mapper đổi sang chuỗi của API. */
export function FormDateTimePicker<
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
}: FormDateTimePickerProps<TValues, TName, TOutput>) {
  const { t } = useTranslation('common');

  return (
    <FormField control={control} name={name} label={label} description={description}>
      {({ value, onChange, disabled: fieldDisabled, ...field }) => (
        <DateTimePickerInput
          {...field}
          value={value ?? null}
          onValueChange={onChange}
          timeLabel={t('form.timeOf', { label })}
          min={min}
          max={max}
          placeholder={placeholder}
          disabled={Boolean(disabled ?? fieldDisabled)}
        />
      )}
    </FormField>
  );
}
