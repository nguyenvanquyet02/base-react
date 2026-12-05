import { type ReactNode, useId } from 'react';
import {
  type Control,
  Controller,
  type ControllerRenderProps,
  type FieldPath,
  type FieldValues,
} from 'react-hook-form';

import { Field, FieldDescription, FieldError, FieldLabel } from '@/shared/ui/field';

/** Props cần gắn vào control (Input, SelectTrigger...) để label và lỗi được liên kết đúng. */
export type FormControlProps<
  TValues extends FieldValues,
  TName extends FieldPath<TValues>,
> = ControllerRenderProps<TValues, TName> & {
  id: string;
  'aria-invalid': boolean;
  'aria-describedby': string | undefined;
};

type FormFieldProps<TValues extends FieldValues, TName extends FieldPath<TValues>, TOutput> = {
  control: Control<TValues, unknown, TOutput>;
  name: TName;
  label: string;
  description?: string | undefined;
  children: (field: FormControlProps<TValues, TName>) => ReactNode;
};

/** Một ô nhập của React Hook Form: label, mô tả và lỗi hiển thị thống nhất. */
export function FormField<TValues extends FieldValues, TName extends FieldPath<TValues>, TOutput>({
  control,
  name,
  label,
  description,
  children,
}: FormFieldProps<TValues, TName, TOutput>) {
  const id = useId();
  const descriptionId = `${id}-description`;
  const errorId = `${id}-error`;

  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => {
        const describedBy = [description && descriptionId, fieldState.error && errorId]
          .filter(Boolean)
          .join(' ');

        return (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor={id}>{label}</FieldLabel>
            {children({
              ...field,
              id,
              'aria-invalid': fieldState.invalid,
              'aria-describedby': describedBy || undefined,
            })}
            {description ? (
              <FieldDescription id={descriptionId}>{description}</FieldDescription>
            ) : null}
            {fieldState.error ? (
              <FieldError id={errorId}>{fieldState.error.message}</FieldError>
            ) : null}
          </Field>
        );
      }}
    />
  );
}
