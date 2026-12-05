import type { FieldPathByValue, FieldValues } from 'react-hook-form';

import { ComboboxInput, type ComboboxInputProps } from './combobox-input';
import { FormField } from './form-field';
import type { BaseFieldProps } from './types';

type FormComboboxProps<
  TValues extends FieldValues,
  TName extends FieldPathByValue<TValues, string | null>,
  TOutput,
> = BaseFieldProps<TValues, TName, TOutput> &
  Pick<
    ComboboxInputProps,
    | 'search'
    | 'onSearchChange'
    | 'options'
    | 'isFetching'
    | 'isError'
    | 'selectedLabel'
    | 'placeholder'
  >;

/**
 * Chọn một giá trị bằng cách tìm qua API. Component không tự gọi API: nơi dùng giữ `search`,
 * chạy `useQuery` của entity rồi truyền kết quả vào. Giá trị trong form là `string | null`.
 */
export function FormCombobox<
  TValues extends FieldValues,
  TName extends FieldPathByValue<TValues, string | null>,
  TOutput,
>({
  control,
  name,
  label,
  description,
  disabled,
  ...comboboxProps
}: FormComboboxProps<TValues, TName, TOutput>) {
  return (
    <FormField control={control} name={name} label={label} description={description}>
      {({ value, onChange, disabled: fieldDisabled, ...field }) => (
        <ComboboxInput
          {...comboboxProps}
          {...field}
          label={label}
          value={typeof value === 'string' && value !== '' ? value : null}
          onValueChange={onChange}
          disabled={Boolean(disabled ?? fieldDisabled)}
        />
      )}
    </FormField>
  );
}
