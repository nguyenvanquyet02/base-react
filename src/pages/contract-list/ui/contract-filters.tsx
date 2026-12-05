import { useTranslation } from 'react-i18next';

import { CONTRACT_STATUSES, type ContractStatus } from '@/entities/contract';

import { parseIsoDate, toIsoDate } from '@/shared/lib/date';
import { Button } from '@/shared/ui/button';
import { DateRangePicker } from '@/shared/ui/date-range-picker';
import { SearchInput } from '@/shared/ui/search-input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/ui/select';

const ALL = 'all';

export type ContractFilterValues = {
  status?: ContractStatus | undefined;
  signedFrom?: string | undefined;
  signedTo?: string | undefined;
};

type ContractFiltersProps = ContractFilterValues & {
  keyword: string | undefined;
  /** Đang có từ khoá hoặc bộ lọc: hiện nút đặt lại */
  isFiltered: boolean;
  onKeywordChange: (keyword: string) => void;
  onFilterChange: (filters: ContractFilterValues) => void;
  onReset: () => void;
};

export function ContractFilters({
  keyword,
  status,
  signedFrom,
  signedTo,
  isFiltered,
  onKeywordChange,
  onFilterChange,
  onReset,
}: ContractFiltersProps) {
  const { t } = useTranslation(['contractList', 'contract', 'common']);
  const toDate = (value: string | undefined) => (value ? parseIsoDate(value) : undefined);

  return (
    <div className="flex flex-wrap items-center gap-2">
      <SearchInput
        label={t('contractList:searchLabel')}
        value={keyword}
        onChange={onKeywordChange}
        className="w-full sm:w-80"
      />
      <Select
        value={status ?? ALL}
        onValueChange={(value) => {
          onFilterChange({ status: CONTRACT_STATUSES.find((item) => item === value) });
        }}
      >
        <SelectTrigger aria-label={t('contract:fields.status')} className="min-w-44">
          <SelectValue />
        </SelectTrigger>
        <SelectContent position="popper">
          <SelectItem value={ALL}>{t('contractList:allStatuses')}</SelectItem>
          {CONTRACT_STATUSES.map((item) => (
            <SelectItem key={item} value={item}>
              {t(`contract:statuses.${item}`)}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <DateRangePicker
        label={t('contractList:signedRange')}
        value={{ from: toDate(signedFrom), to: toDate(signedTo) }}
        onValueChange={({ from, to }) => {
          onFilterChange({
            signedFrom: from && toIsoDate(from),
            signedTo: to && toIsoDate(to),
          });
        }}
      />
      {isFiltered ? (
        <Button type="button" variant="ghost" onClick={onReset}>
          {t('common:actions.reset')}
        </Button>
      ) : null}
    </div>
  );
}
