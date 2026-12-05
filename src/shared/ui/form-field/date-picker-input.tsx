import { type ComponentProps, useState } from 'react';
import { CalendarIcon } from 'lucide-react';
import { enUS, vi } from 'react-day-picker/locale';
import { useTranslation } from 'react-i18next';

import { formatDate } from '@/shared/lib/format';
import { cn } from '@/shared/lib/utils';
import { Button } from '@/shared/ui/button';
import { Calendar } from '@/shared/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/shared/ui/popover';

type DatePickerInputProps = Omit<ComponentProps<typeof Button>, 'value' | 'onChange'> & {
  value: Date | null;
  onValueChange: (value: Date | null) => void;
  min?: Date | undefined;
  max?: Date | undefined;
  placeholder?: string | undefined;
};

/** Khoảng năm mặc định của ô chọn năm khi không giới hạn bằng min/max */
const YEARS_BACK = 100;
const YEARS_AHEAD = 20;

export function DatePickerInput({
  value,
  onValueChange,
  min,
  max,
  placeholder,
  className,
  ...triggerProps
}: DatePickerInputProps) {
  const { t, i18n } = useTranslation('common');
  const [open, setOpen] = useState(false);
  const year = new Date().getFullYear();

  return (
    // modal: dùng được bên trong dialog
    <Popover modal open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          {...triggerProps}
          type="button"
          variant="outline"
          className={cn(
            'justify-between font-normal',
            !value && 'text-muted-foreground',
            className,
          )}
        >
          {value ? formatDate(value) : (placeholder ?? t('form.pickDate'))}
          <CalendarIcon aria-hidden />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0" align="start">
        <Calendar
          mode="single"
          // Ô rộng hơn mặc định để tên thứ tiếng Việt ("Th 2") không dính nhau
          className="[--cell-size:--spacing(9)]"
          autoFocus
          captionLayout="dropdown"
          locale={i18n.language === 'en' ? enUS : vi}
          startMonth={min ?? new Date(year - YEARS_BACK, 0)}
          endMonth={max ?? new Date(year + YEARS_AHEAD, 11)}
          defaultMonth={value ?? min ?? new Date()}
          selected={value ?? undefined}
          disabled={[...(min ? [{ before: min }] : []), ...(max ? [{ after: max }] : [])]}
          // Bấm lại ngày đang chọn thì bỏ chọn
          onSelect={(date: Date | undefined) => {
            onValueChange(date ?? null);
            setOpen(false);
          }}
        />
      </PopoverContent>
    </Popover>
  );
}
