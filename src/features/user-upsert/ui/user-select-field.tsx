import type { Control } from 'react-hook-form';

import { FormField } from '@/shared/ui/form-field';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/ui/select';

import type { UserFormInput, UserFormValues } from '../model/user-form-schema';

type UserSelectFieldProps = {
  control: Control<UserFormInput, unknown, UserFormValues>;
  name: 'role' | 'status';
  label: string;
  options: readonly { value: string; label: string }[];
};

export function UserSelectField({ control, name, label, options }: UserSelectFieldProps) {
  return (
    <FormField control={control} name={name} label={label}>
      {({ ref, value, onChange, onBlur, disabled, ...aria }) => (
        <Select
          value={value}
          // Radix có thể bắn chuỗi rỗng khi giá trị bị đổi từ code (form.reset)
          onValueChange={(next) => {
            if (next) onChange(next);
          }}
          {...(disabled === undefined ? {} : { disabled })}
        >
          <SelectTrigger {...aria} ref={ref} onBlur={onBlur} className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent position="popper">
            {options.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      )}
    </FormField>
  );
}
