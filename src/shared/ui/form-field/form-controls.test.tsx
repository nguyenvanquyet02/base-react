import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useForm } from 'react-hook-form';
import { describe, expect, it, vi } from 'vitest';
import * as z from 'zod';

import { FormCheckboxGroup } from './form-checkbox-group';
import { FormCombobox } from './form-combobox';
import { FormDatePicker } from './form-date-picker';
import { FormDateTimePicker } from './form-date-time-picker';
import { FormNumberInput } from './form-number-input';
import { FormSelect } from './form-select';
import { FormTextarea } from './form-textarea';

const schema = z.object({
  kind: z.string().min(1),
  note: z.string(),
  amount: z.number().nullable().pipe(z.number()),
  tags: z.array(z.string()).min(1),
  date: z.date().nullable().pipe(z.date()),
  owner: z.string().nullable().pipe(z.string()),
});

type Input = {
  kind: string;
  note: string;
  amount: number | null;
  tags: string[];
  date: Date | null;
  owner: string | null;
};

const EMPTY: Input = { kind: '', note: '', amount: null, tags: [], date: null, owner: null };
const PEOPLE = [
  { value: '1', label: 'An' },
  { value: '2', label: 'Bình' },
];

type HarnessProps = { onSubmit: (values: unknown) => void; values?: Partial<Input> };

function Harness({ onSubmit, values }: HarnessProps) {
  const form = useForm<Input, unknown, z.output<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: { ...EMPTY, ...values },
  });
  const [search, setSearch] = useState('');
  const { control } = form;

  return (
    <form noValidate onSubmit={(event) => void form.handleSubmit(onSubmit)(event)}>
      <FormSelect
        control={control}
        name="kind"
        label="Loại"
        options={[{ value: 'a', label: 'A' }]}
      />
      <FormTextarea control={control} name="note" label="Ghi chú" />
      <FormNumberInput control={control} name="amount" label="Số lượng" />
      <FormCheckboxGroup
        control={control}
        name="tags"
        label="Nhãn"
        options={[
          { value: 'x', label: 'X' },
          { value: 'y', label: 'Y' },
        ]}
      />
      <FormDatePicker control={control} name="date" label="Ngày" />
      <FormCombobox
        control={control}
        name="owner"
        label="Phụ trách"
        search={search}
        onSearchChange={setSearch}
        options={PEOPLE.filter((person) => person.label.includes(search))}
      />
      <button type="submit">Gửi</button>
    </form>
  );
}

describe('control dựng sẵn của form', () => {
  it('nhập các control rồi gửi đúng giá trị', async () => {
    const onSubmit = vi.fn();
    const user = userEvent.setup();
    render(<Harness onSubmit={onSubmit} values={{ date: new Date(2026, 0, 15) }} />);

    await user.click(screen.getByRole('combobox', { name: 'Loại' }));
    await user.click(screen.getByRole('option', { name: 'A' }));
    await user.type(screen.getByRole('textbox', { name: 'Ghi chú' }), 'abc');
    await user.type(screen.getByRole('textbox', { name: 'Số lượng' }), '-1x,5');
    await user.click(screen.getByRole('checkbox', { name: 'Y' }));
    await user.click(screen.getByRole('checkbox', { name: 'X' }));
    await user.click(screen.getByRole('combobox', { name: 'Phụ trách' }));
    await user.type(screen.getByPlaceholderText('Tìm kiếm...'), 'Bì');
    await waitFor(() => {
      expect(screen.queryByRole('option', { name: 'An' })).not.toBeInTheDocument();
    });
    await user.click(screen.getByRole('option', { name: 'Bình' }));
    await user.click(screen.getByRole('button', { name: 'Gửi' }));

    expect(onSubmit).toHaveBeenCalledWith(
      {
        kind: 'a',
        note: 'abc',
        amount: -1.5,
        tags: ['x', 'y'],
        date: new Date(2026, 0, 15),
        owner: '2',
      },
      expect.anything(),
    );
  });

  it('ô trống báo lỗi bắt buộc', async () => {
    const onSubmit = vi.fn();
    render(<Harness onSubmit={onSubmit} />);

    await userEvent.click(screen.getByRole('button', { name: 'Gửi' }));

    // kind, amount, tags, date, owner
    expect(await screen.findAllByRole('alert')).toHaveLength(5);
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('chọn ngày trên lịch', async () => {
    const user = userEvent.setup();
    render(<Harness onSubmit={vi.fn()} values={{ date: new Date(2026, 0, 15) }} />);

    await user.click(screen.getByRole('button', { name: 'Ngày' }));
    await user.click(screen.getByRole('button', { name: /ngày 20 tháng 01/i }));

    expect(screen.getByRole('button', { name: 'Ngày' })).toHaveTextContent('20/01/2026');
  });
});

function DateTimeHarness({
  onSubmit,
  at,
}: {
  onSubmit: (values: unknown) => void;
  at: Date | null;
}) {
  const form = useForm<{ at: Date | null }>({ defaultValues: { at } });

  return (
    <form noValidate onSubmit={(event) => void form.handleSubmit(onSubmit)(event)}>
      <FormDateTimePicker control={form.control} name="at" label="Bắt đầu" />
      <button type="submit">Gửi</button>
    </form>
  );
}

describe('FormDateTimePicker', () => {
  it('chưa chọn ngày thì ô giờ bị khoá', () => {
    render(<DateTimeHarness onSubmit={vi.fn()} at={null} />);

    expect(screen.getByLabelText('Giờ của Bắt đầu')).toBeDisabled();
  });

  it('đổi ngày giữ giờ, đổi giờ giữ ngày', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<DateTimeHarness onSubmit={onSubmit} at={new Date(2026, 0, 15, 9, 30)} />);
    const time = screen.getByLabelText('Giờ của Bắt đầu');
    expect(time).toHaveValue('09:30');

    await user.click(screen.getByRole('button', { name: 'Bắt đầu' }));
    await user.click(screen.getByRole('button', { name: /ngày 20 tháng 01/i }));
    expect(time).toHaveValue('09:30');
    fireEvent.change(time, { target: { value: '14:45' } });
    await user.click(screen.getByRole('button', { name: 'Gửi' }));

    expect(onSubmit).toHaveBeenCalledWith({ at: new Date(2026, 0, 20, 14, 45) }, expect.anything());
  });

  it('xoá dở ô giờ thì không đổi giá trị, rời ô thì hiện lại giờ cũ', async () => {
    const onSubmit = vi.fn();
    render(<DateTimeHarness onSubmit={onSubmit} at={new Date(2026, 0, 15, 9, 30)} />);
    const time = screen.getByLabelText('Giờ của Bắt đầu');

    fireEvent.change(time, { target: { value: '' } });
    expect(time).toHaveValue('');
    fireEvent.blur(time);
    expect(time).toHaveValue('09:30');
    await userEvent.click(screen.getByRole('button', { name: 'Gửi' }));

    expect(onSubmit).toHaveBeenCalledWith({ at: new Date(2026, 0, 15, 9, 30) }, expect.anything());
  });
});
