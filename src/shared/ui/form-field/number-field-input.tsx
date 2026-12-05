import { type ComponentProps, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { Input } from '@/shared/ui/input';

import { formatNumberText, isNumberDraft, parseNumberText } from './number-text';

type NumberFieldInputProps = Omit<ComponentProps<typeof Input>, 'value' | 'onChange' | 'type'> & {
  value: number | null;
  onValueChange: (value: number | null) => void;
  integer?: boolean | undefined;
};

/**
 * Không dùng `type="number"`: trình duyệt trả chuỗi rỗng khi đang gõ dở, đổi số khi lăn chuột
 * và không nhận dấu phẩy thập phân. Giữ riêng chuỗi đang gõ, báo ra ngoài là số.
 */
export function NumberFieldInput({
  value,
  onValueChange,
  integer = false,
  ...props
}: NumberFieldInputProps) {
  const { i18n } = useTranslation();
  const format = (next: number | null) => formatNumberText(next, i18n.language);
  const [state, setState] = useState(() => ({ value, text: format(value) }));

  // Giá trị bị đổi từ bên ngoài (form.reset, setValue)
  if (value !== state.value) setState({ value, text: format(value) });

  return (
    <Input
      {...props}
      type="text"
      inputMode={integer ? 'numeric' : 'decimal'}
      value={state.text}
      onChange={(event) => {
        const text = event.target.value.trim();
        if (!isNumberDraft(text, integer)) return;
        const next = parseNumberText(text);
        setState({ value: next, text });
        onValueChange(next);
      }}
    />
  );
}
