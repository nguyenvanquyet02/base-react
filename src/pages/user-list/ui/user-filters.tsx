import { useTranslation } from 'react-i18next';

import { USER_STATUSES, type UserStatus } from '@/entities/user';

import { Button } from '@/shared/ui/button';
import { SearchInput } from '@/shared/ui/search-input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/ui/select';

const ALL = 'all';

type UserFiltersProps = {
  keyword: string | undefined;
  status: UserStatus | undefined;
  onKeywordChange: (keyword: string) => void;
  onStatusChange: (status: UserStatus | undefined) => void;
  onReset: () => void;
};

export function UserFilters({
  keyword,
  status,
  onKeywordChange,
  onStatusChange,
  onReset,
}: UserFiltersProps) {
  const { t } = useTranslation(['userList', 'user', 'common']);

  return (
    <div className="flex flex-wrap items-center gap-2">
      <SearchInput
        label={t('userList:searchLabel')}
        value={keyword}
        onChange={onKeywordChange}
        className="w-full sm:w-72"
      />
      <Select
        value={status ?? ALL}
        onValueChange={(value) => {
          onStatusChange(USER_STATUSES.find((item) => item === value));
        }}
      >
        <SelectTrigger aria-label={t('user:fields.status')} className="min-w-44">
          <SelectValue />
        </SelectTrigger>
        <SelectContent position="popper">
          <SelectItem value={ALL}>{t('userList:allStatuses')}</SelectItem>
          {USER_STATUSES.map((item) => (
            <SelectItem key={item} value={item}>
              {t(`user:statuses.${item}`)}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {keyword || status ? (
        <Button type="button" variant="ghost" onClick={onReset}>
          {t('common:actions.reset')}
        </Button>
      ) : null}
    </div>
  );
}
