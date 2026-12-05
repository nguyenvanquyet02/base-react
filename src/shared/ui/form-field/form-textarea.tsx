import type { ComponentProps } from 'react';
import type { FieldPathByValue, FieldValues } from 'react-hook-form';

import { Textarea } from '@/shared/ui/textarea';

import { FormField } from './form-field';
import type { BaseFieldProps } from './types';

type FormTextareaProps<
  TValues extends FieldValues,
  TName extends FieldPathByValue<TValues, string | undefined>,
  TOutput,
> = BaseFieldProps<TValues, TName, TOutput> &
  Pick<ComponentProps<'textarea'>, 'placeholder' | 'rows' | 'maxLength'>;

export function FormTextarea<
  TValues extends FieldValues,
  TName extends FieldPathByValue<TValues, string | undefined>,
  TOutput,
>({
  control,
  name,
  label,
  description,
  disabled,
  ...textareaProps
}: FormTextareaProps<TValues, TName, TOutput>) {
  return (
    <FormField control={control} name={name} label={label} description={description}>
      {({ value, disabled: fieldDisabled, ...field }) => (
        <Textarea
          {...textareaProps}
          {...field}
          value={value ?? ''}
          disabled={Boolean(disabled ?? fieldDisabled)}
        />
      )}
    </FormField>
  );
}
