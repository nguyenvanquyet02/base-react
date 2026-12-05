import { useId } from 'react';
import { Controller, type FieldPathByValue, type FieldValues } from 'react-hook-form';

import { Checkbox } from '@/shared/ui/checkbox';
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from '@/shared/ui/field';

import type { BaseFieldProps, FieldOption } from './types';

type FormCheckboxGroupProps<
  TValues extends FieldValues,
  TName extends FieldPathByValue<TValues, readonly string[] | undefined>,
  TOutput,
> = BaseFieldProps<TValues, TName, TOutput> & { options: readonly FieldOption[] };

/** Chọn nhiều giá trị; giá trị trong form là mảng, giữ theo thứ tự của `options`. */
export function FormCheckboxGroup<
  TValues extends FieldValues,
  TName extends FieldPathByValue<TValues, readonly string[] | undefined>,
  TOutput,
>({
  control,
  name,
  label,
  description,
  disabled,
  options,
}: FormCheckboxGroupProps<TValues, TName, TOutput>) {
  const id = useId();
  const descriptionId = `${id}-description`;
  const errorId = `${id}-error`;

  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => {
        const selected: readonly string[] = Array.isArray(field.value) ? field.value : [];
        const describedBy = [description && descriptionId, fieldState.error && errorId]
          .filter(Boolean)
          .join(' ');
        const toggle = (value: string, checked: boolean) => {
          field.onChange(
            options
              .map((option) => option.value)
              .filter((item) => (item === value ? checked : selected.includes(item))),
          );
        };

        return (
          <FieldSet
            aria-describedby={describedBy || undefined}
            disabled={Boolean(disabled ?? field.disabled)}
            data-invalid={fieldState.invalid}
          >
            <FieldLegend variant="label">{label}</FieldLegend>
            {description ? (
              <FieldDescription id={descriptionId}>{description}</FieldDescription>
            ) : null}
            <div data-slot="checkbox-group" className="flex flex-col gap-3">
              {options.map((option, index) => (
                <Field key={option.value} orientation="horizontal">
                  <Checkbox
                    id={`${id}-${option.value}`}
                    // Focus ô đầu tiên khi submit bị lỗi
                    ref={index === 0 ? field.ref : undefined}
                    checked={selected.includes(option.value)}
                    disabled={option.disabled ?? false}
                    aria-invalid={fieldState.invalid}
                    onBlur={field.onBlur}
                    onCheckedChange={(checked) => {
                      toggle(option.value, checked === true);
                    }}
                  />
                  <FieldLabel htmlFor={`${id}-${option.value}`} className="font-normal">
                    {option.label}
                  </FieldLabel>
                </Field>
              ))}
            </div>
            {fieldState.error ? (
              <FieldError id={errorId}>{fieldState.error.message}</FieldError>
            ) : null}
          </FieldSet>
        );
      }}
    />
  );
}
