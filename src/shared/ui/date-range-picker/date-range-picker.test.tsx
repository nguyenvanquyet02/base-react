import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { pickRangeDay } from './date-range';
import { DateRangePicker } from './date-range-picker';

const day = (date: number) => new Date(2026, 0, date);

describe('pickRangeDay', () => {
  it('lần đầu chỉ nhớ ngày bắt đầu', () => {
    expect(pickRangeDay(null, day(10))).toEqual({ start: day(10) });
  });

  it.each([
    [15, { from: day(10), to: day(15) }],
    [5, { from: day(5), to: day(10) }],
    [10, { from: day(10), to: day(10) }],
  ])('lần hai chọn ngày %i cho khoảng đúng thứ tự', (second, range) => {
    expect(pickRangeDay(day(10), day(second))).toEqual({ start: null, range });
  });
});

const dayButton = (date: number) =>
  screen.getByRole('button', {
    name: new RegExp(`ngày ${date} tháng 01`, 'i'),
  });

describe('DateRangePicker', () => {
  const open = async (onValueChange = vi.fn()) => {
    const user = userEvent.setup();
    render(
      <DateRangePicker
        label="Ngày ký"
        value={{ from: day(2), to: day(3) }}
        onValueChange={onValueChange}
      />,
    );
    await user.click(screen.getByRole('button', { name: /^Ngày ký:/ }));
    return { user, onValueChange };
  };

  it('chỉ báo ra ngoài khi đã chọn đủ hai ngày', async () => {
    const { user, onValueChange } = await open();

    await user.click(dayButton(20));
    expect(onValueChange).not.toHaveBeenCalled();

    await user.click(dayButton(12));
    expect(onValueChange).toHaveBeenCalledExactlyOnceWith({ from: day(12), to: day(20) });
    expect(screen.queryByRole('grid')).not.toBeInTheDocument();
  });

  it('đóng giữa chừng thì không đổi giá trị', async () => {
    const { user, onValueChange } = await open();

    await user.click(dayButton(20));
    await user.keyboard('{Escape}');

    expect(onValueChange).not.toHaveBeenCalled();
  });

  it('nút xoá bỏ cả hai đầu', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <DateRangePicker
        label="Ngày ký"
        value={{ from: day(2), to: undefined }}
        onValueChange={onValueChange}
      />,
    );
    expect(screen.getByRole('button', { name: 'Ngày ký: Từ 02/01/2026' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Xoá Ngày ký' }));

    expect(onValueChange).toHaveBeenCalledWith({ from: undefined, to: undefined });
  });
});
