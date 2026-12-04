import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { DataTable } from './data-table';
import { createDataTableColumnHelper } from './features';

type Row = { id: string; name: string };

const column = createDataTableColumnHelper<Row>();
const columns = column.columns([column.accessor('name', { header: 'Tên' })]);

function renderTable(props: { data?: Row[]; isError?: boolean; isFetching?: boolean }) {
  const onRetry = vi.fn();
  render(
    <DataTable
      label="Bảng thử"
      columns={columns}
      data={props.data}
      getRowId={(row) => row.id}
      isError={props.isError ?? false}
      isFetching={props.isFetching ?? false}
      onRetry={onRetry}
    />,
  );
  return { onRetry };
}

describe('DataTable', () => {
  it('chưa có dữ liệu thì hiện khung chờ', () => {
    renderTable({ isFetching: true });

    expect(screen.getAllByTestId('data-table-skeleton')).toHaveLength(5);
    expect(screen.getByRole('table', { name: 'Bảng thử' })).toHaveAttribute('aria-busy', 'true');
  });

  it('lỗi thì hiện thông báo và cho thử lại', async () => {
    const { onRetry } = renderTable({ isError: true });

    await userEvent.click(screen.getByRole('button', { name: 'Thử lại' }));

    expect(screen.getByText('Không tải được dữ liệu')).toBeInTheDocument();
    expect(onRetry).toHaveBeenCalledOnce();
  });

  it('đang tải lại vẫn giữ dữ liệu cũ', () => {
    renderTable({ data: [{ id: '1', name: 'Dữ liệu cũ' }], isFetching: true });

    expect(screen.getByRole('cell', { name: 'Dữ liệu cũ' })).toBeInTheDocument();
    expect(screen.queryByTestId('data-table-skeleton')).not.toBeInTheDocument();
  });

  it('refetch lỗi khi đã có dữ liệu thì không xoá bảng', () => {
    renderTable({ data: [{ id: '1', name: 'Dữ liệu cũ' }], isError: true });

    expect(screen.getByRole('cell', { name: 'Dữ liệu cũ' })).toBeInTheDocument();
  });

  it('danh sách rỗng', () => {
    renderTable({ data: [] });

    expect(screen.getByText('Không có dữ liệu')).toBeInTheDocument();
  });
});
