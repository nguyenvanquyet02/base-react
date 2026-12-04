import { useRef } from 'react';
import { SearchIcon, XIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { SEARCH_MAX_LENGTH } from '@/shared/config';
import { useDebouncedInput } from '@/shared/lib/hooks';
import { cn } from '@/shared/lib/utils';
import { Button } from '@/shared/ui/button';
import { Input } from '@/shared/ui/input';

type SearchInputProps = {
  value: string | undefined;
  onChange: (value: string) => void;
  /** Tên của ô tìm kiếm cho trình đọc màn hình */
  label: string;
  placeholder?: string;
  delay?: number;
  className?: string;
};

/** Ô tìm kiếm có debounce, dùng cho filter nằm trên URL. */
export function SearchInput({
  value,
  onChange,
  label,
  placeholder,
  delay,
  className,
}: SearchInputProps) {
  const { t } = useTranslation('common');
  const inputRef = useRef<HTMLInputElement>(null);
  const input = useDebouncedInput({ value: value ?? '', onCommit: onChange, delay });

  return (
    <div className={cn('relative', className)}>
      <SearchIcon
        aria-hidden
        className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground"
      />
      <Input
        ref={inputRef}
        type="search"
        aria-label={label}
        placeholder={placeholder ?? label}
        maxLength={SEARCH_MAX_LENGTH}
        value={input.draft}
        onChange={(event) => {
          input.setDraft(event.target.value);
        }}
        onKeyDown={(event) => {
          if (event.key === 'Enter' && !event.nativeEvent.isComposing) input.flush();
        }}
        className="px-8 [&::-webkit-search-cancel-button]:hidden"
      />
      {input.draft ? (
        <Button
          type="button"
          variant="ghost"
          size="icon-xs"
          aria-label={t('actions.clearSearch')}
          className="absolute top-1/2 right-1 -translate-y-1/2"
          onClick={() => {
            input.clear();
            inputRef.current?.focus();
          }}
        >
          <XIcon />
        </Button>
      ) : null}
    </div>
  );
}
