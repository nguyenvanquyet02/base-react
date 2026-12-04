import {
  type ColumnDef,
  createColumnHelper,
  type RowData,
  rowSortingFeature,
  tableFeatures,
} from '@tanstack/react-table';

export type DataTableColumnMeta = {
  /** Áp cho cả ô tiêu đề và ô dữ liệu: căn lề, độ rộng, ẩn trên màn hình nhỏ... */
  className?: string;
};

// TanStack Table chỉ lấy type của giá trị này để suy ra `columnDef.meta`
const columnMeta: DataTableColumnMeta = {};

/** Chỉ đăng ký tính năng đang dùng; phân trang do server làm nên không cần row model. */
export const dataTableFeatures = tableFeatures({ rowSortingFeature, columnMeta });

export type DataTableFeatures = typeof dataTableFeatures;

// TanStack Table khai báo mảng cột với TValue bất kỳ: mỗi cột một kiểu giá trị khác nhau
export type DataTableColumns<TData extends RowData> = ReturnType<
  ReturnType<typeof createDataTableColumnHelper<TData>>['columns']
>;

export type DataTableColumn<TData extends RowData> = ColumnDef<DataTableFeatures, TData>;

/**
 * Khai báo cột. Cột chỉ sort được khi đặt `enableSorting: true`, và `id` của cột phải là
 * giá trị `sortBy` mà API chấp nhận.
 */
export function createDataTableColumnHelper<TData extends RowData>() {
  return createColumnHelper<DataTableFeatures, TData>();
}
