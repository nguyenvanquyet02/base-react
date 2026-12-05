/** Module users chạy trên toàn bộ ứng dụng với backend giả. */
import { screen, waitFor, within } from '@testing-library/react';
import { delay, http, HttpResponse } from 'msw';
import { afterEach, describe, expect, it } from 'vitest';

import { userTable } from '@mocks/db/users';
import { server } from '@mocks/node';

import { cleanupApp, type DemoUser, renderApp } from './render-app';

const requests: string[] = [];
server.events.on('request:start', ({ request }) => {
  requests.push(`${request.method} ${new URL(request.url).pathname}`);
});

afterEach(() => {
  cleanupApp();
  requests.length = 0;
});

const NEWEST = 'Nguyễn Minh 57';

const text = (value: string) => screen.findByText(value);
const heading = (name: string | RegExp) => screen.findByRole('heading', { name });
const button = (name: string) => screen.getByRole('button', { name });
const statusSwitch = (name: string) => screen.getByRole('switch', { name: `Kích hoạt ${name}` });
const countRequests = (entry: string) => requests.filter((item) => item === entry).length;

async function openList(path = '/users', as: DemoUser = 'admin') {
  const app = renderApp({ path, as });
  await screen.findByRole('table', { name: 'Người dùng' });
  await screen.findByText(/trên \d+$/);
  return app;
}

async function chooseRowAction(app: ReturnType<typeof renderApp>, name: string, action: string) {
  await app.user.click(button(`Thao tác với ${name}`));
  await app.user.click(await screen.findByRole('menuitem', { name: action }));
}

describe('danh sách người dùng', () => {
  it('mặc định: trang 1, mới nhất trước, URL sạch', async () => {
    const app = await openList();

    expect(await text('1–20 trên 57')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: NEWEST })).toBeInTheDocument();
    expect(app.location().searchStr).toBe('');
  });

  it('mở URL đã copy thì ra đúng filter, sort và trang', async () => {
    const app = await openList(
      '/users?status=inactive&sortBy=name&sortOrder=asc&pageSize=10&page=2',
    );

    expect(await text('11–14 trên 14')).toBeInTheDocument();
    expect(screen.getByRole('combobox', { name: 'Trạng thái' })).toHaveTextContent(
      'Ngưng hoạt động',
    );
    expect(screen.getByRole('columnheader', { name: 'Họ và tên' })).toHaveAttribute(
      'aria-sort',
      'ascending',
    );
    expect(app.location().searchStr).toContain('page=2');
  });

  it('tìm không cần gõ dấu, kết quả nằm trên URL', async () => {
    const app = await openList('/users?page=2');

    await app.user.type(
      screen.getByRole('searchbox', { name: 'Tìm theo tên hoặc email' }),
      'hoang giang 05',
    );

    expect(await text('1–1 trên 1')).toBeInTheDocument();
    expect(app.location().searchStr).toBe('?q=hoang+giang+05');
  });

  it('lọc theo trạng thái rồi chọn lại tất cả', async () => {
    const app = await openList('/users?page=2');
    const filter = screen.getByRole('combobox', { name: 'Trạng thái' });

    await app.user.click(filter);
    await app.user.click(await screen.findByRole('option', { name: 'Ngưng hoạt động' }));
    expect(await text('1–14 trên 14')).toBeInTheDocument();
    expect(app.location().searchStr).toBe('?status=inactive');

    await app.user.click(filter);
    await app.user.click(await screen.findByRole('option', { name: 'Tất cả trạng thái' }));
    expect(await text('1–20 trên 57')).toBeInTheDocument();
    expect(app.location().searchStr).toBe('');
  });

  it('không có kết quả thì nói rõ và cho đặt lại', async () => {
    const app = await openList('/users?q=khong-co-ai');
    expect(await text('Không tìm thấy người dùng phù hợp')).toBeInTheDocument();

    await app.user.click(button('Đặt lại'));

    expect(await text('1–20 trên 57')).toBeInTheDocument();
    expect(app.location().searchStr).toBe('');
  });
});

describe('phân quyền', () => {
  it('chỉ có user.read: xem được, không có nút thay đổi dữ liệu', async () => {
    await openList('/users', 'staff');
    await screen.findByRole('link', { name: NEWEST });

    expect(screen.queryByRole('link', { name: 'Thêm người dùng' })).not.toBeInTheDocument();
    expect(screen.queryByRole('switch')).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /^Thao tác với/ })).not.toBeInTheDocument();
  });

  it('chỉ có user.read: trang chi tiết ở dạng chỉ đọc', async () => {
    renderApp({ path: '/users/user-57', as: 'staff' });
    await heading(NEWEST);

    expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Xoá' })).not.toBeInTheDocument();
    expect(screen.getByText('Đang hoạt động', { selector: 'dd' })).toBeInTheDocument();
  });

  it.each([
    ['staff', '/users/new'],
    ['guest', '/users'],
    ['guest', '/users/user-1'],
  ] as const)('%s mở %s thì sang /403', async (who, path) => {
    const app = renderApp({ path, as: who });

    expect(await heading(/403/)).toBeInTheDocument();
    expect(app.location().pathname).toBe('/403');
  });

  it('không có quyền thì menu bị ẩn', async () => {
    renderApp({ as: 'guest' });
    await heading('Tổng quan');

    expect(screen.queryByRole('link', { name: 'Người dùng' })).not.toBeInTheDocument();
  });
});

describe('tạo người dùng', () => {
  it('validate trên client, hiện lỗi server đúng ô, tạo xong sang trang chi tiết', async () => {
    const app = renderApp({ path: '/users/new', as: 'admin' });
    await heading('Thêm người dùng');
    const name = screen.getByLabelText('Họ và tên');
    const email = screen.getByLabelText('Email');

    await app.user.click(button('Tạo mới'));
    expect(await screen.findAllByText('Trường này là bắt buộc')).toHaveLength(2);

    await app.user.type(name, 'Đỗ Thu');
    await app.user.type(email, 'user01@example.com');
    await app.user.click(button('Tạo mới'));
    expect(await text('Email đã được sử dụng')).toBeInTheDocument();
    expect(email).toHaveAttribute('aria-invalid', 'true');

    await app.user.clear(email);
    await app.user.type(email, 'thu@example.com');
    await app.user.click(button('Tạo mới'));

    expect(await heading('Đỗ Thu')).toBeInTheDocument();
    expect(app.location().pathname).toMatch(/^\/users\/user-/);
    expect(await text('Đã tạo người dùng')).toBeInTheDocument();
    expect(userTable.all()).toHaveLength(58);
  });

  it('gửi đúng vai trò và trạng thái đã chọn', async () => {
    const app = renderApp({ path: '/users/new', as: 'admin' });
    await heading('Thêm người dùng');
    await app.user.type(screen.getByLabelText('Họ và tên'), 'Đỗ Thu');
    await app.user.type(screen.getByLabelText('Email'), 'thu@example.com');
    await app.user.click(screen.getByRole('combobox', { name: 'Vai trò' }));
    await app.user.click(await screen.findByRole('option', { name: 'Quản lý' }));
    await app.user.click(screen.getByRole('combobox', { name: 'Trạng thái' }));
    await app.user.click(await screen.findByRole('option', { name: 'Ngưng hoạt động' }));

    await app.user.click(button('Tạo mới'));

    await heading('Đỗ Thu');
    expect(userTable.all().at(-1)).toMatchObject({ role: 'manager', status: 'inactive' });
  });

  it('bấm nút hai lần chỉ gửi một request', async () => {
    server.use(
      http.post('/api/users', async () => {
        await delay(100);
        return HttpResponse.json({ code: 'X', message: 'Lỗi thử' }, { status: 409 });
      }),
    );
    const app = renderApp({ path: '/users/new', as: 'admin' });
    await heading('Thêm người dùng');
    await app.user.type(screen.getByLabelText('Họ và tên'), 'Đỗ Thu');
    await app.user.type(screen.getByLabelText('Email'), 'thu@example.com');

    await app.user.dblClick(button('Tạo mới'));

    expect(await screen.findByRole('alert')).toHaveTextContent('Lỗi thử');
    expect(countRequests('POST /api/users')).toBe(1);
  });
});

describe('sửa trong dialog', () => {
  it('đóng khi đang sửa dở thì hỏi lại; mở lại là form sạch', async () => {
    const app = await openList();
    await chooseRowAction(app, NEWEST, 'Sửa');
    const dialog = await screen.findByRole('dialog', { name: 'Sửa người dùng' });
    const name = within(dialog).getByLabelText('Họ và tên');
    await app.user.type(name, ' sửa dở');

    await app.user.keyboard('{Escape}');
    await app.user.click(await screen.findByRole('button', { name: 'Sửa tiếp' }));
    expect(name).toHaveValue(`${NEWEST} sửa dở`);

    await app.user.click(within(dialog).getByRole('button', { name: 'Huỷ' }));
    await app.user.click(await screen.findByRole('button', { name: 'Bỏ thay đổi' }));
    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });

    await chooseRowAction(app, NEWEST, 'Sửa');
    expect(await screen.findByLabelText('Họ và tên')).toHaveValue(NEWEST);
  });

  it('chưa sửa gì thì đóng ngay', async () => {
    const app = await openList();
    await chooseRowAction(app, NEWEST, 'Sửa');
    await screen.findByRole('dialog');

    await app.user.keyboard('{Escape}');

    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });
    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
  });

  it('lưu xong thì đóng dialog và danh sách có tên mới', async () => {
    const app = await openList();
    await chooseRowAction(app, NEWEST, 'Sửa');
    const name = await screen.findByLabelText('Họ và tên');
    await app.user.clear(name);
    await app.user.type(name, 'Tên Mới');

    await app.user.click(button('Lưu'));

    expect(await screen.findByRole('link', { name: 'Tên Mới' })).toBeInTheDocument();
    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });
  });
});

describe('xoá', () => {
  it('xoá từ danh sách sau khi xác nhận', async () => {
    const app = await openList();
    await chooseRowAction(app, NEWEST, 'Xoá');
    const confirm = await screen.findByRole('alertdialog', { name: 'Xoá người dùng?' });
    expect(confirm).toHaveTextContent(NEWEST);

    await app.user.click(within(confirm).getByRole('button', { name: 'Xoá' }));

    expect(await text('1–20 trên 56')).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: NEWEST })).not.toBeInTheDocument();
    expect(await text(`Đã xoá ${NEWEST}`)).toBeInTheDocument();
  });

  it('xoá từ trang chi tiết thì về danh sách, không tải lại bản ghi đã xoá', async () => {
    const app = renderApp({ path: '/users/user-57', as: 'admin' });
    await heading(NEWEST);
    await app.user.click(button('Xoá'));
    const confirm = await screen.findByRole('alertdialog');
    requests.length = 0;

    await app.user.click(within(confirm).getByRole('button', { name: 'Xoá' }));

    expect(await text('1–20 trên 56')).toBeInTheDocument();
    expect(app.location().pathname).toBe('/users');
    expect(countRequests('GET /api/users/user-57')).toBe(0);
  });
});

describe('bật/tắt trạng thái (optimistic)', () => {
  it('đổi ngay trên giao diện rồi lưu xuống server', async () => {
    const app = await openList();
    await screen.findByRole('link', { name: NEWEST });

    await app.user.click(statusSwitch(NEWEST));

    expect(statusSwitch(NEWEST)).not.toBeChecked();
    await waitFor(() => {
      expect(userTable.find('user-57')?.status).toBe('inactive');
    });
    await waitFor(() => {
      expect(statusSwitch(NEWEST)).toBeEnabled();
    });
    expect(statusSwitch(NEWEST)).not.toBeChecked();
  });

  it('server từ chối thì trả lại trạng thái cũ và báo lỗi', async () => {
    server.use(
      http.patch('/api/users/:id', async () => {
        await delay(150);
        return HttpResponse.json({ code: 'X', message: 'Không đổi được' }, { status: 500 });
      }),
    );
    const app = await openList();
    await screen.findByRole('link', { name: NEWEST });

    await app.user.click(statusSwitch(NEWEST));
    // Chưa có phản hồi mà giao diện đã đổi
    expect(statusSwitch(NEWEST)).not.toBeChecked();

    await waitFor(() => {
      expect(statusSwitch(NEWEST)).toBeChecked();
    });
    expect(await text('Máy chủ đang gặp sự cố. Vui lòng thử lại sau.')).toBeInTheDocument();
  });
});

describe('trang chi tiết', () => {
  it('id không tồn tại thì hiện trang 404, không kèm toast', async () => {
    renderApp({ path: '/users/khong-co', as: 'admin' });

    expect(await heading(/404/)).toBeInTheDocument();
    expect(screen.queryByText('Không tìm thấy người dùng')).not.toBeInTheDocument();
  });

  it('sửa tại chỗ: tiêu đề cập nhật theo dữ liệu mới', async () => {
    const app = renderApp({ path: '/users/user-57', as: 'admin' });
    await heading(NEWEST);
    const name = screen.getByLabelText('Họ và tên');
    await app.user.clear(name);
    await app.user.type(name, 'Tên Mới');

    await app.user.click(button('Lưu'));

    expect(await heading('Tên Mới')).toBeInTheDocument();
    expect(name).toHaveValue('Tên Mới');
  });
});
