import { type ComponentProps, useState } from 'react';
import { ChevronsUpDownIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { cn } from '@/shared/lib/utils';
import { Button } from '@/shared/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/shared/ui/popover';

import { ComboboxList, type ComboboxSearchProps } from './combobox-list';
import type { FieldOption } from './types';

export type ComboboxInputProps = Omit<ComponentProps<typeof Button>, 'value' | 'onChange'> &
  ComboboxSearchProps & {
    label: string;
    value: string | null;
    onValueChange: (value: string | null) => void;
    /** Nhãn của giá trị có sẵn khi nó không nằm trong `options` (ví dụ form sửa) */
    selectedLabel?: string | undefined;
    placeholder?: string | undefined;
  };

export function ComboboxInput({
  label,
  value,
  onValueChange,
  selectedLabel,
  placeholder,
  search,
  onSearchChange,
  options,
  isFetching,
  isError,
  className,
  ...triggerProps
}: ComboboxInputProps) {
  const { t } = useTranslation('common');
  const [open, setOpen] = useState(false);
  // Nhớ mục đã chọn: lượt tìm sau có thể không còn trả về nó
  const [picked, setPicked] = useState<FieldOption | null>(null);

  const currentLabel =
    value === null
      ? undefined
      : (options?.find((option) => option.value === value)?.label ??
        (picked?.value === value ? picked.label : selectedLabel) ??
        value);

  return (
    // modal: cuộn và gõ được khi nằm trong dialog
    <Popover modal open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          {...triggerProps}
          type="button"
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className={cn(
            'justify-between font-normal',
            !currentLabel && 'text-muted-foreground',
            className,
          )}
        >
          <span className="truncate">{currentLabel ?? placeholder ?? t('form.select')}</span>
          <ChevronsUpDownIcon aria-hidden className="opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-(--radix-popover-trigger-width) min-w-56 p-0" align="start">
        <ComboboxList
          label={label}
          search={search}
          onSearchChange={onSearchChange}
          options={options}
          isFetching={isFetching}
          isError={isError}
          value={value}
          // Chọn lại mục đang chọn thì bỏ chọn
          onSelect={(option) => {
            setPicked(option);
            onValueChange(option.value === value ? null : option.value);
            setOpen(false);
          }}
        />
      </PopoverContent>
    </Popover>
  );
}
