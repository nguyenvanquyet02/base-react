import { useTranslation } from 'react-i18next';

import { Button } from '@/shared/ui/button';
import { FieldGroup } from '@/shared/ui/field';
import {
  FormCheckboxGroup,
  FormCombobox,
  FormDatePicker,
  FormDateTimePicker,
  FormField,
  FormNumberInput,
  FormRootError,
  FormSelect,
  FormTextarea,
} from '@/shared/ui/form-field';
import { Input } from '@/shared/ui/input';

import { useDemoForm } from '../model/use-demo-form';

export function DemoForm() {
  const { t } = useTranslation('designSystem');
  const { form, search, setSearch, submitted, submit, reset } = useDemoForm();
  const { control } = form;
  const options = [
    { value: 'a', label: t('sample.optionA') },
    { value: 'b', label: t('sample.optionB') },
  ];
  // Giả lập server lọc theo từ khoá
  const found = options.filter((item) => item.label.toLowerCase().includes(search.toLowerCase()));

  return (
    <form noValidate className="w-full" onSubmit={(event) => void submit(event)}>
      <FieldGroup>
        <div className="grid items-start gap-4 md:grid-cols-2">
          <FormField control={control} name="name" label={t('sample.name')}>
            {(field) => <Input {...field} />}
          </FormField>
          <FormSelect
            control={control}
            name="category"
            label={t('sample.category')}
            options={options}
          />
          <FormNumberInput control={control} name="quantity" label={t('sample.quantity')} integer />
          <FormDatePicker control={control} name="date" label={t('sample.date')} />
          <FormDateTimePicker control={control} name="startsAt" label={t('sample.dateTime')} />
          <FormCombobox
            control={control}
            name="owner"
            label={t('sample.owner')}
            search={search}
            onSearchChange={setSearch}
            options={found}
          />
          <FormCheckboxGroup
            control={control}
            name="tags"
            label={t('sample.tags')}
            options={options}
          />
        </div>
        <FormTextarea
          control={control}
          name="note"
          label={t('sample.note')}
          description={t('sample.hint')}
        />
        <FormRootError errors={form.formState.errors} />
        <div className="flex flex-wrap gap-2">
          <Button type="submit">{t('sample.submit')}</Button>
          <Button type="button" variant="outline" onClick={reset}>
            {t('sample.reset')}
          </Button>
          <Button
            type="button"
            variant="ghost"
            onClick={() => {
              form.setError('root.server', { message: t('sample.serverErrorMessage') });
            }}
          >
            {t('sample.serverError')}
          </Button>
        </div>
        {submitted ? (
          <figure className="flex flex-col gap-1">
            <figcaption className="text-sm font-medium">{t('sample.result')}</figcaption>
            <pre className="overflow-x-auto rounded-md bg-muted p-3 text-xs">
              {JSON.stringify(submitted, null, 2)}
            </pre>
          </figure>
        ) : null}
      </FieldGroup>
    </form>
  );
}
