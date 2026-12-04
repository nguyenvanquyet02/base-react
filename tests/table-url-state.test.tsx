/**
 * Trang danh sách thu nhỏ chạy trên router thật, để kiểm tra cả chuỗi
 * URL → validate → DataTable/SearchInput → URL.
 */
import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  Outlet,
  RouterProvider,
  stripSearchParams,
} from '@tanstack/react-router';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import * as z from 'zod';

import { tableSearchDefaults, tableSearchShape, useTableSearch } from '@/shared/lib/url-state';
import { createDataTableColumnHelper, DataTable } from '@/shared/ui/data-table';
import { SearchInput } from '@/shared/ui/search-input';

type Item = { id: string; name: string; code: number };

const ITEMS: Item[] = Array.from({ length: 45 }, (_, index) => ({
  id: String(index + 1),
  name: `Mục ${String(index + 1).padStart(2, '0')}`,
  code: index + 1,
}));

const column = createDataTableColumnHelper<Item>();
const columns = column.columns([
  column.accessor('name', { header: 'Tên', enableSorting: true }),
  column.accessor('code', { header: 'Mã' }),
]);

const searchSchema = z.object({
  ...tableSearchShape,
  sortBy: z.enum(['name']).optional().catch(undefined),
});

type Search = z.output<typeof searchSchema>;
type Navigate = Parameters<typeof useTableSearch<Search>>[0]['navigate'];

function renderList(url = '/items') {
  const rootRoute = createRootRoute({ component: Outlet });
  const itemsRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: '/items',
    validateSearch: searchSchema,
    search: { middlewares: [stripSearchParams(tableSearchDefaults)] },
    component: ItemsPage,
  });

  function ItemsPage() {
    // Router thử này không được đăng ký toàn cục (app đã đăng ký router của nó), nên khai
    // type bằng tay. Ở các trang trong src, tsc tự kiểm tra `search` và `navigate`.
    const search: Search = itemsRoute.useSearch();
    const navigate = itemsRoute.useNavigate() as unknown as Navigate;

    const matched = ITEMS.filter((item) => item.name.includes(search.q ?? ''));
    if (search.sortOrder === 'desc') matched.reverse();
    const start = (search.page - 1) * search.pageSize;
    const table = useTableSearch({ search, navigate, total: matched.length });

    return (
      <>
        <SearchInput label="Tìm mục" value={table.keyword} onChange={table.setKeyword} />
        <button type="button" onClick={table.resetFilters}>
          Đặt lại
        </button>
        <DataTable
          label="Danh sách mục"
          columns={columns}
          data={matched.slice(start, start + search.pageSize)}
          getRowId={(item) => item.id}
          sort={table.sort}
          onSortChange={table.setSort}
          pagination={{
            page: table.page,
            pageSize: table.pageSize,
            total: matched.length,
            onPageChange: table.setPage,
            onPageSizeChange: table.setPageSize,
          }}
        />
      </>
    );
  }

  const router = createRouter({
    routeTree: rootRoute.addChildren([itemsRoute]),
    history: createMemoryHistory({ initialEntries: [url] }),
  });
  render(<RouterProvider router={router} />);

  return {
    router,
    user: userEvent.setup(),
    query: () => new URLSearchParams(router.state.location.searchStr),
    searchStr: () => router.state.location.searchStr,
  };
}

const searchBox = () => screen.getByRole('searchbox', { name: 'Tìm mục' });
const bodyRows = () => screen.getAllByRole('row').slice(1);
const button = (name: string) => screen.getByRole('button', { name });

describe('phân trang trên URL', () => {
  it('URL mặc định không chứa page và pageSize', async () => {
    const app = renderList();
    await screen.findByText('Trang 1 / 3');
    expect(bodyRows()).toHaveLength(20);

    await app.user.click(button('Trang sau'));
    await screen.findByText('Trang 2 / 3');
    expect(app.searchStr()).toBe('?page=2');

    await app.user.click(button('Trang trước'));
    await screen.findByText('Trang 1 / 3');
    expect(app.searchStr()).toBe('');
  });

  it('copy URL ra đúng trạng thái', async () => {
    renderList('/items?page=3&pageSize=10&sortBy=name&sortOrder=desc');

    await screen.findByText('Trang 3 / 5');
    expect(bodyRows()[0]).toHaveTextContent('Mục 25');
    expect(screen.getByRole('columnheader', { name: 'Tên' })).toHaveAttribute(
      'aria-sort',
      'descending',
    );
  });

  it('giá trị sai trên URL rơi về mặc định', async () => {
    renderList('/items?page=abc&pageSize=33&sortBy=hack&sortOrder=up');

    await screen.findByText('Trang 1 / 3');
    expect(bodyRows()).toHaveLength(20);
    expect(screen.getByRole('columnheader', { name: 'Tên' })).toHaveAttribute('aria-sort', 'none');
  });

  it('trang vượt quá trang cuối thì lùi về trang cuối, không thêm lịch sử', async () => {
    const app = renderList('/items?page=99');

    await screen.findByText('Trang 3 / 3');
    expect(app.searchStr()).toBe('?page=3');
    expect(app.router.history.length).toBe(1);
  });

  it('đổi số dòng mỗi trang thì về trang 1', async () => {
    const app = renderList('/items?page=2');
    await screen.findByText('Trang 2 / 3');

    await app.user.click(screen.getByRole('combobox', { name: 'Số dòng mỗi trang' }));
    await app.user.click(screen.getByRole('option', { name: '50' }));

    await screen.findByText('Trang 1 / 1');
    expect(app.searchStr()).toBe('?pageSize=50');
  });
});

describe('sort trên URL', () => {
  it('bấm tiêu đề cột đi qua tăng → giảm → bỏ sort, và về trang 1', async () => {
    const app = renderList('/items?page=2');
    await screen.findByText('Trang 2 / 3');

    await app.user.click(button('Tên'));
    await screen.findByText('Trang 1 / 3');
    expect(app.searchStr()).toBe('?sortBy=name&sortOrder=asc');

    await app.user.click(button('Tên'));
    await waitFor(() => {
      expect(app.query().get('sortOrder')).toBe('desc');
    });

    await app.user.click(button('Tên'));
    await waitFor(() => {
      expect(app.searchStr()).toBe('');
    });
  });

  it('cột không bật enableSorting thì không bấm được', async () => {
    renderList();
    await screen.findByText('Trang 1 / 3');

    expect(screen.queryByRole('button', { name: 'Mã' })).not.toBeInTheDocument();
  });
});

describe('tìm kiếm trên URL', () => {
  it('chỉ ghi URL sau khi ngừng gõ, về trang 1 và thay thế lịch sử', async () => {
    const app = renderList('/items?page=2');
    await screen.findByText('Trang 2 / 3');
    const visited: string[] = [];
    app.router.history.subscribe(({ location }) => visited.push(location.search));

    await app.user.type(searchBox(), 'Mục 4');

    await screen.findByText('Trang 1 / 1');
    expect(app.query().get('q')).toBe('Mục 4');
    expect(app.query().has('page')).toBe(false);
    expect(visited).toHaveLength(1);
    expect(app.router.history.length).toBe(1);
  });

  it('giữ khoảng trắng đang gõ dù URL đã được trim', async () => {
    const app = renderList();
    await screen.findByText('Trang 1 / 3');

    await app.user.type(searchBox(), 'Mục ');
    await waitFor(() => {
      expect(app.query().get('q')).toBe('Mục');
    });

    expect(searchBox()).toHaveValue('Mục ');
  });

  it('q là số trên URL vẫn được hiểu là chuỗi', async () => {
    renderList('/items?q=45');

    await screen.findByText('Trang 1 / 1');
    expect(searchBox()).toHaveValue('45');
    expect(bodyRows()).toHaveLength(1);
  });

  it('URL đổi từ bên ngoài thì ô tìm kiếm đồng bộ lại', async () => {
    const app = renderList('/items?q=45');
    await screen.findByText('Trang 1 / 1');

    await app.user.click(button('Đặt lại'));

    await screen.findByText('Trang 1 / 3');
    expect(searchBox()).toHaveValue('');
    expect(app.searchStr()).toBe('');
  });

  it('nút xoá áp dụng ngay và trả focus về ô tìm kiếm', async () => {
    const app = renderList('/items?q=45');
    await screen.findByText('Trang 1 / 1');

    await app.user.click(button('Xoá từ khoá'));

    await screen.findByText('Trang 1 / 3');
    expect(app.searchStr()).toBe('');
    expect(searchBox()).toHaveFocus();
  });

  it('không có kết quả thì hiện trạng thái rỗng', async () => {
    renderList('/items?q=zzz');

    expect(await screen.findByText('Không có dữ liệu')).toBeInTheDocument();
    expect(screen.getByText('0–0 trên 0')).toBeInTheDocument();
  });
});
