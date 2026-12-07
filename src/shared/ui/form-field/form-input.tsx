import type { ComponentProps } from 'react';
import type { FieldPathByValue, FieldValues } from 'react-hook-form';

import { Input } from '@/shared/ui/input';

import { FormField } from './form-field';
import type { BaseFieldProps } from './types';

type FormInputProps<
  TValues extends FieldValues,
  TName extends FieldPathByValue<TValues, string | undefined>,
  TOutput,
> = BaseFieldProps<TValues, TName, TOutput> &
  Pick<ComponentProps<'input'>, 'type' | 'placeholder' | 'autoComplete' | 'maxLength'> & {
    /** Biến đổi giá trị chuỗi trước khi lưu vào form (ví dụ `v => v.toUpperCase()`). */
    transform?: (value: string) => string;
  };

export function FormInput<
  TValues extends FieldValues,
  TName extends FieldPathByValue<TValues, string | undefined>,
  TOutput,
>({
  control,
  name,
  label,
  description,
  disabled,
  transform,
  ...inputProps
}: FormInputProps<TValues, TName, TOutput>) {
  return (
    <FormField control={control} name={name} label={label} description={description}>
      {({ value, disabled: fieldDisabled, onChange, ...field }) => (
        <Input
          {...inputProps}
          {...field}
          value={value ?? ''}
          disabled={Boolean(disabled ?? fieldDisabled)}
          onChange={(event) => {
            const next = event.target.value;
            onChange(transform ? transform(next) : next);
          }}
        />
      )}
    </FormField>
  );
}
