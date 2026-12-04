import { defineMessages } from '../define-messages';

export const dataTableMessages = defineMessages(
  {
    loadError: 'Không tải được dữ liệu',
    pagination: {
      label: 'Phân trang',
      rowsPerPage: 'Số dòng mỗi trang',
      range: '{{from}}–{{to}} trên {{total}}',
      page: 'Trang {{page}} / {{pageCount}}',
      first: 'Trang đầu',
      previous: 'Trang trước',
      next: 'Trang sau',
      last: 'Trang cuối',
    },
  },
  {
    loadError: 'Could not load data',
    pagination: {
      label: 'Pagination',
      rowsPerPage: 'Rows per page',
      range: '{{from}}–{{to}} of {{total}}',
      page: 'Page {{page}} of {{pageCount}}',
      first: 'First page',
      previous: 'Previous page',
      next: 'Next page',
      last: 'Last page',
    },
  },
);
