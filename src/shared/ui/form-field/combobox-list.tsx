import { useTranslation } from 'react-i18next';

import { SEARCH_MAX_LENGTH } from '@/shared/config';
import { useDebouncedInput } from '@/shared/lib/hooks';
import { Command, CommandInput, CommandItem, CommandList } from '@/shared/ui/command';
import { Spinner } from '@/shared/ui/spinner';

import type { FieldOption } from './types';

export type ComboboxSearchProps = {
  /** Từ khoá đang áp dụng; nơi gọi đưa vào query */
  search: string;
  /** Được gọi sau khi người dùng ngừng gõ */
  onSearchChange: (search: string) => void;
  /** Kết quả server trả về cho `search` */
  options: readonly FieldOption[] | undefined;
  isFetching?: boolean | undefined;
  isError?: boolean | undefined;
};

type ComboboxListProps = ComboboxSearchProps & {
  label: string;
  value: string | null;
  onSelect: (option: FieldOption) => void;
};

/** Nội dung popover của combobox. Server lọc nên tắt bộ lọc của cmdk. */
export function ComboboxList({
  search,
  onSearchChange,
  options,
  isFetching = false,
  isError = false,
  label,
  value,
  onSelect,
}: ComboboxListProps) {
  const { t } = useTranslation('common');
  const input = useDebouncedInput({ value: search, onCommit: onSearchChange });

  const message = () => {
    if (isFetching) return <Spinner className="mx-auto" aria-label={t('states.loading')} />;
    if (isError) return t('form.loadError');
    return options?.length === 0 ? t('form.noResults') : null;
  };
  const status = message();

  return (
    <Command shouldFilter={false} label={label}>
      <CommandInput
        value={input.draft}
        onValueChange={input.setDraft}
        maxLength={SEARCH_MAX_LENGTH}
        placeholder={t('form.search')}
      />
      <CommandList>
        {status ? (
          <div role="status" className="py-3 text-center text-sm text-muted-foreground">
            {status}
          </div>
        ) : null}
        {options?.map((option) => (
          <CommandItem
            key={option.value}
            value={option.value}
            disabled={option.disabled ?? false}
            data-checked={option.value === value}
            onSelect={() => {
              onSelect(option);
            }}
          >
            {option.label}
          </CommandItem>
        ))}
      </CommandList>
    </Command>
  );
}
