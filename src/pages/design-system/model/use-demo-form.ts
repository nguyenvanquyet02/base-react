import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';

export const demoFormSchema = z.object({
  name: z.string().trim().min(1),
  category: z.string().min(1),
  quantity: z.number().nullable().pipe(z.number().int().min(1)),
  date: z.date().nullable().pipe(z.date()),
  startsAt: z.date().nullable(),
  owner: z.string().nullable().pipe(z.string()),
  tags: z.array(z.string()).min(1),
  note: z.string().max(200),
});

type DemoFormInput = z.input<typeof demoFormSchema>;
type DemoFormValues = z.output<typeof demoFormSchema>;

const DEFAULT_VALUES: DemoFormInput = {
  name: '',
  category: '',
  quantity: null,
  date: null,
  startsAt: null,
  owner: null,
  tags: [],
  note: '',
};

/** Form chạy thử: không gọi API, chỉ hiện lại giá trị đã qua schema. */
export function useDemoForm() {
  const form = useForm<DemoFormInput, unknown, DemoFormValues>({
    resolver: zodResolver(demoFormSchema),
    defaultValues: DEFAULT_VALUES,
  });
  const [search, setSearch] = useState('');
  const [submitted, setSubmitted] = useState<DemoFormValues | null>(null);

  return {
    form,
    search,
    setSearch,
    submitted,
    submit: form.handleSubmit(setSubmitted),
    reset: () => {
      setSubmitted(null);
      form.reset();
    },
  };
}
