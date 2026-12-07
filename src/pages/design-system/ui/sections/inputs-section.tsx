import { useState } from 'react';
import { SearchIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { Calendar } from '@/shared/ui/calendar';
import { Checkbox } from '@/shared/ui/checkbox';
import { Command, CommandInput, CommandItem, CommandList } from '@/shared/ui/command';
import { DateRangePicker, type DateRangeValue } from '@/shared/ui/date-range-picker';
import { Field, FieldDescription, FieldLabel } from '@/shared/ui/field';
import { Input } from '@/shared/ui/input';
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/shared/ui/input-group';
import { Label } from '@/shared/ui/label';
import { SearchInput } from '@/shared/ui/search-input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/ui/select';
import { Switch } from '@/shared/ui/switch';
import { Textarea } from '@/shared/ui/textarea';

import { Demo, Section } from '../showcase';

export function InputsSection() {
  const { t } = useTranslation('designSystem');
  const [keyword, setKeyword] = useState('');
  const [date, setDate] = useState<Date | undefined>();
  const [range, setRange] = useState<DateRangeValue>({ from: undefined, to: undefined });

  return (
    <Section id="inputs">
      <Demo id="input">
        <Input aria-label={t('items.input')} placeholder={t('sample.content')} />
      </Demo>
      <Demo id="textarea">
        <Textarea aria-label={t('items.textarea')} placeholder={t('sample.content')} />
      </Demo>
      <Demo id="inputGroup">
        <InputGroup>
          <InputGroupAddon>
            <SearchIcon aria-hidden />
          </InputGroupAddon>
          <InputGroupInput aria-label={t('items.inputGroup')} placeholder={t('sample.content')} />
        </InputGroup>
      </Demo>
      <Demo id="field">
        <Field>
          <FieldLabel htmlFor="demo-field">{t('sample.title')}</FieldLabel>
          <Input id="demo-field" />
          <FieldDescription>{t('sample.hint')}</FieldDescription>
        </Field>
      </Demo>
      <Demo id="checkbox">
        <Checkbox id="demo-checkbox" />
        <Label htmlFor="demo-checkbox">{t('sample.agree')}</Label>
      </Demo>
      <Demo id="label">
        <Label>{t('sample.title')}</Label>
      </Demo>
      <Demo id="switch">
        <Switch id="demo-switch" />
        <Label htmlFor="demo-switch">{t('sample.enabled')}</Label>
      </Demo>
      <Demo id="select">
        <Select>
          <SelectTrigger aria-label={t('items.select')} className="w-48">
            <SelectValue placeholder={t('sample.category')} />
          </SelectTrigger>
          <SelectContent position="popper">
            <SelectItem value="a">{t('sample.optionA')}</SelectItem>
            <SelectItem value="b">{t('sample.optionB')}</SelectItem>
          </SelectContent>
        </Select>
      </Demo>
      <Demo id="searchInput">
        <SearchInput
          value={keyword}
          onChange={setKeyword}
          label={t('sample.search')}
          className="w-full"
        />
        <code className="text-xs">{JSON.stringify(keyword)}</code>
      </Demo>
      <Demo id="command">
        <Command label={t('items.command')} className="border">
          <CommandInput placeholder={t('sample.action')} />
          <CommandList>
            <CommandItem>{t('sample.edit')}</CommandItem>
            <CommandItem>{t('sample.remove')}</CommandItem>
          </CommandList>
        </Command>
      </Demo>
      <Demo id="dateRangePicker">
        <DateRangePicker label={t('sample.date')} value={range} onValueChange={setRange} />
      </Demo>
      <Demo id="calendar">
        <Calendar mode="single" selected={date} onSelect={setDate} className="rounded-md border" />
      </Demo>
    </Section>
  );
}
