import { useState } from 'react';
import { CalendarIcon, XIcon } from 'lucide-react';
import { enUS, vi } from 'react-day-picker/locale';
import { useTranslation } from 'react-i18next';

import { formatDate } from '@/shared/lib/format';
import { useIsMobile } from '@/shared/lib/hooks';
import { cn } from '@/shared/lib/utils';
import { Button } from '@/shared/ui/button';
import { Calendar } from '@/shared/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/shared/ui/popover';

import { type DateRangeValue, pickRangeDay } from './date-range';

type DateRangePickerProps = {
  value: DateRangeValue;
  onValueChange: (value: DateRangeValue) => void;
  /** Tên của bộ lọc, hiện khi chưa chọn và đọc cho trình đọc màn hình */
  label: string;
  className?: string;
};

/** Khoảng năm của ô chọn năm */
const YEARS_BACK = 100;
const YEARS_AHEAD = 20;

/**
 * Chọn khoảng ngày bằng hai lần bấm: ngày đầu rồi ngày cuối (bấm sớm hơn thì tự đổi chỗ).
 * Chỉ báo ra ngoài khi đủ hai đầu; đóng giữa chừng thì giữ nguyên giá trị cũ.
 */
export function DateRangePicker({ value, onValueChange, label, className }: DateRangePickerProps) {
  const { t, i18n } = useTranslation('common');
  const isMobile = useIsMobile();
  const [open, setOpen] = useState(false);
  const [start, setStart] = useState<Date | null>(null);
  const { from, to } = value;
  const hasValue = Boolean(from ?? to);
  const year = new Date().getFullYear();

  const text = () => {
    if (from && to) return `${formatDate(from)} – ${formatDate(to)}`;
    if (from) return t('range.from', { date: formatDate(from) });
    if (to) return t('range.to', { date: formatDate(to) });
    return label;
  };

  return (
    <div className={cn('flex items-center gap-1', className)}>
      <Popover
        open={open}
        onOpenChange={(next) => {
          setStart(null);
          setOpen(next);
        }}
      >
        <PopoverTrigger asChild>
          <Button
            type="button"
            variant="outline"
            aria-label={hasValue ? `${label}: ${text()}` : label}
            className={cn(
              'min-w-56 flex-1 justify-between font-normal',
              !hasValue && 'text-muted-foreground',
            )}
          >
            {text()}
            <CalendarIcon aria-hidden />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="start">
          <Calendar
            mode="range"
            // Ô rộng hơn mặc định để tên thứ tiếng Việt ("Th 2") không dính nhau
            className="[--cell-size:--spacing(9)]"
            autoFocus
            numberOfMonths={isMobile ? 1 : 2}
            captionLayout="dropdown"
            locale={i18n.language === 'en' ? enUS : vi}
            startMonth={new Date(year - YEARS_BACK, 0)}
            endMonth={new Date(year + YEARS_AHEAD, 11)}
            defaultMonth={from ?? to ?? new Date()}
            selected={start ? { from: start, to: undefined } : { from, to }}
            onSelect={(_range, day) => {
              const picked = pickRangeDay(start, day);
              setStart(picked.start);
              if (picked.range) {
                onValueChange(picked.range);
                setOpen(false);
              }
            }}
          />
        </PopoverContent>
      </Popover>
      {hasValue ? (
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          aria-label={t('range.clear', { label })}
          onClick={() => {
            onValueChange({ from: undefined, to: undefined });
          }}
        >
          <XIcon />
        </Button>
      ) : null}
    </div>
  );
}
