import type { FieldPathByValue, FieldValues } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/ui/select';

import { FormField } from './form-field';
import type { BaseFieldProps, FieldOption } from './types';

type FormSelectProps<
  TValues extends FieldValues,
  TName extends FieldPathByValue<TValues, string | undefined>,
  TOutput,
> = BaseFieldProps<TValues, TName, TOutput> & {
  options: readonly FieldOption[];
  placeholder?: string;
};

/** Chọn một giá trị trong danh sách ngắn, cố định. Danh sách dài hoặc lấy từ API: FormCombobox. */
export function FormSelect<
  TValues extends FieldValues,
  TName extends FieldPathByValue<TValues, string | undefined>,
  TOutput,
>({ options, placeholder, disabled, ...props }: FormSelectProps<TValues, TName, TOutput>) {
  const { t } = useTranslation('common');

  return (
    <FormField {...props}>
      {({ ref, value, onChange, onBlur, disabled: fieldDisabled, name, ...aria }) => (
        <Select
          name={name}
          value={value ?? ''}
          // Radix có thể bắn chuỗi rỗng khi giá trị bị đổi từ code (form.reset)
          onValueChange={(next) => {
            if (next) onChange(next);
          }}
          disabled={Boolean(disabled ?? fieldDisabled)}
        >
          <SelectTrigger {...aria} ref={ref} onBlur={onBlur} className="w-full">
            <SelectValue placeholder={placeholder ?? t('form.select')} />
          </SelectTrigger>
          <SelectContent position="popper">
            {options.map((option) => (
              <SelectItem
                key={option.value}
                value={option.value}
                disabled={option.disabled ?? false}
              >
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      )}
    </FormField>
  );
}
