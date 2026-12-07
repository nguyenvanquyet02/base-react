import { type ComponentProps, useState } from 'react';

import { Input } from '@/shared/ui/input';

import { DatePickerInput } from './date-picker-input';
import { toTimeText, withDay, withTime } from './date-time';

type DateTimePickerInputProps = Omit<
  ComponentProps<typeof DatePickerInput>,
  'value' | 'onValueChange' | 'onBlur'
> & {
  value: Date | null;
  onBlur?: (() => void) | undefined;
  onValueChange: (value: Date | null) => void;
  /** Tên của ô giờ cho trình đọc màn hình */
  timeLabel: string;
};

/**
 * Chọn ngày bằng lịch, nhập giờ bằng ô `time`. Ô giờ giữ riêng chuỗi đang gõ: khi xoá dở một
 * phần, trình duyệt trả chuỗi rỗng và giá trị cũ không được ghi đè lên chỗ đang sửa.
 */
export function DateTimePickerInput({
  value,
  onValueChange,
  timeLabel,
  disabled,
  onBlur,
  ...dateProps
}: DateTimePickerInputProps) {
  const time = toTimeText(value);
  const [draft, setDraft] = useState(() => ({ source: time, text: time }));

  // Giá trị bị đổi từ bên ngoài (chọn ngày, form.reset)
  if (time !== draft.source) setDraft({ source: time, text: time });

  return (
    <div className="flex gap-2">
      <DatePickerInput
        {...dateProps}
        className="min-w-0 flex-1"
        disabled={disabled}
        onBlur={onBlur}
        value={value}
        onValueChange={(day) => {
          onValueChange(day ? withDay(value, day) : null);
        }}
      />
      <Input
        type="time"
        aria-label={timeLabel}
        aria-invalid={dateProps['aria-invalid']}
        className="w-28"
        disabled={Boolean(disabled) || !value}
        value={draft.text}
        onChange={(event) => {
          const text = event.target.value;
          setDraft({ source: time, text });
          const next = value ? withTime(value, text) : undefined;
          if (next) onValueChange(next);
        }}
        onBlur={(event) => {
          if (!event.target.value) setDraft({ source: time, text: time });
          onBlur?.();
        }}
      />
    </div>
  );
}
