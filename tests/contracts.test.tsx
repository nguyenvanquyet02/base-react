/** Module hợp đồng chạy trên toàn bộ ứng dụng với backend giả. */
import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { format } from 'date-fns';
import { delay, http, HttpResponse } from 'msw';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { mockSession } from '@mocks/db/auth-session';
import { contractTable } from '@mocks/db/contracts';
import { server } from '@mocks/node';

import { cleanupApp, type DemoUser, renderApp } from './render-app';

afterEach(cleanupApp);

/** jsdom không tải file thật: ghi lại tên các file được yêu cầu lưu. */
function captureDownloads() {
  const names: string[] = [];
  vi.stubGlobal(
    'URL',
    Object.assign(class extends URL {}, {
      createObjectURL: () => 'blob:test',
      revokeObjectURL: () => undefined,
    }),
  );
  vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (
    this: HTMLAnchorElement,
  ) {
    if (this.download) names.push(this.download);
  });
  return names;
}

const text = (value: string) => screen.findByText(value);
const heading = (name: string | RegExp) => screen.findByRole('heading', { name });
const button = (name: string | RegExp) => screen.getByRole('button', { name });
/** Mã của hợp đồng ký gần nhất trong dữ liệu gốc */
const NEWEST = 'HD-2026-064';

async function openList(path = '/contracts', as: DemoUser = 'admin') {
  const app = renderApp({ path, as });
  await screen.findByRole('table', { name: 'Hợp đồng' });
  await screen.findByText(/trên \d+$/);
  return app;
}

const firstRow = () => within(screen.getAllByRole('row')[1] ?? document.body);

describe('danh sách hợp đồng', () => {
  it('mặc định: ngày ký mới nhất trước, URL sạch', async () => {
    const app = await openList();

    expect(await text('1–20 trên 64')).toBeInTheDocument();
    expect(firstRow().getByText(NEWEST)).toBeInTheDocument();
    expect(app.location().searchStr).toBe('');
  });

  it('mở URL đã copy thì ra đúng bộ lọc, sort và trang', async () => {
    const app = await openList(
      '/contracts?status=pending&sortBy=value&sortOrder=desc&pageSize=10&page=2',
    );

    expect(await text('11–20 trên 37')).toBeInTheDocument();
    expect(screen.getByRole('combobox', { name: 'Trạng thái' })).toHaveTextContent('Chờ duyệt');
    expect(screen.getByRole('columnheader', { name: 'Giá trị' })).toHaveAttribute(
      'aria-sort',
      'descending',
    );
    expect(app.location().searchStr).toContain('page=2');
  });

  it('tìm không cần gõ dấu, kết quả nằm trên URL', async () => {
    const app = await openList('/contracts?page=2');

    await app.user.type(
      screen.getByRole('searchbox', { name: 'Tìm theo mã, tên hoặc đối tác' }),
      'dai duong',
    );

    expect(await text('1–8 trên 8')).toBeInTheDocument();
    expect(app.location().searchStr).toBe('?q=dai+duong');
  });

  it('lọc theo trạng thái về trang 1', async () => {
    const app = await openList('/contracts?page=2');

    await app.user.click(screen.getByRole('combobox', { name: 'Trạng thái' }));
    await app.user.click(await screen.findByRole('option', { name: 'Đã huỷ' }));

    expect(await text('1–9 trên 9')).toBeInTheDocument();
    expect(app.location().searchStr).toBe('?status=cancelled');
  });

  it('khoảng ngày ký trên URL: hiện trên nút lọc, tính cả hai đầu', async () => {
    await openList('/contracts?signedFrom=2025-01-01&signedTo=2025-01-19');

    expect(await text('1–3 trên 3')).toBeInTheDocument();
    expect(button('Khoảng ngày ký: 01/01/2025 – 19/01/2025')).toBeInTheDocument();
  });

  it('khoảng ngày ngược thứ tự trên URL vẫn lọc đúng', async () => {
    await openList('/contracts?signedFrom=2025-01-19&signedTo=2025-01-01');

    expect(await text('1–3 trên 3')).toBeInTheDocument();
  });

  it('chọn khoảng ngày trên lịch cập nhật URL; xoá thì bỏ lọc', async () => {
    const app = await openList('/contracts?signedFrom=2025-01-01&signedTo=2025-01-31&page=1');

    await app.user.click(button(/^Khoảng ngày ký:/));
    await app.user.click(screen.getByRole('button', { name: /ngày 10 tháng 01.*2025/i }));
    await app.user.click(screen.getByRole('button', { name: /ngày 2 tháng 01.*2025/i }));

    expect(await text('1–1 trên 1')).toBeInTheDocument();
    expect(app.location().search).toMatchObject({
      signedFrom: '2025-01-02',
      signedTo: '2025-01-10',
    });

    await app.user.click(button('Xoá Khoảng ngày ký'));
    expect(await text('1–20 trên 64')).toBeInTheDocument();
    expect(app.location().searchStr).toBe('');
  });

  it('không có kết quả thì nói rõ và đặt lại được cả khoảng ngày', async () => {
    const app = await openList('/contracts?signedFrom=2030-01-01');
    expect(await text('Không tìm thấy hợp đồng phù hợp')).toBeInTheDocument();

    await app.user.click(button('Đặt lại'));

    expect(await text('1–20 trên 64')).toBeInTheDocument();
    expect(app.location().searchStr).toBe('');
  });

  it('đổi sang trang khác và sort theo ngày ký', async () => {
    const app = await openList();

    await app.user.click(button('Ngày ký'));

    await waitFor(() => {
      expect(firstRow().getByText('HD-2025-001')).toBeInTheDocument();
    });
    expect(app.location().search).toMatchObject({ sortBy: 'signedAt', sortOrder: 'asc' });
  });

  it('không có contract.read thì sang /403 và menu bị ẩn', async () => {
    const app = renderApp({ path: '/contracts', as: 'guest' });

    expect(await heading(/403/)).toBeInTheDocument();
    expect(app.location().pathname).toBe('/403');
    expect(screen.queryByRole('link', { name: 'Hợp đồng' })).not.toBeInTheDocument();
  });
});

const field = (name: string) => screen.getByLabelText(name);

type App = ReturnType<typeof renderApp>;

async function openNew(as: DemoUser = 'admin') {
  const app = renderApp({ path: '/contracts/new', as });
  await heading('Thêm hợp đồng');
  return app;
}

async function openEdit(id = 'contract-1') {
  const app = renderApp({ path: `/contracts/${id}/edit`, as: 'admin' });
  await heading('Sửa hợp đồng');
  return app;
}

/** Chọn ngày trong tháng hiện tại, là tháng lịch mở ra khi ô còn trống. */
async function pickDay(app: App, label: string, day: number) {
  await app.user.click(button(label));
  const monthYear = format(new Date(), "'tháng' MM 'năm' yyyy");
  await app.user.click(
    screen.getByRole('button', { name: new RegExp(`ngày ${day} ${monthYear}`) }),
  );
}

const dayOfThisMonth = (day: number, hour = 0, minute = 0) => {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), day, hour, minute);
};

const next = (app: App) => app.user.click(button('Tiếp tục'));
const stepHeading = (name: string) => screen.findByRole('heading', { level: 2, name });
const currentStep = () =>
  within(screen.getByRole('navigation', { name: 'Các bước nhập hợp đồng' })).getByRole('button', {
    current: 'step',
  });

async function choose(app: App, label: string, option: string) {
  await app.user.click(screen.getByRole('combobox', { name: label }));
  await app.user.click(await screen.findByRole('option', { name: option }));
}

async function fillGeneral(app: App, code: string) {
  await app.user.type(field('Mã hợp đồng'), code);
  await choose(app, 'Loại hợp đồng', 'Dịch vụ');
  await app.user.type(field('Tên hợp đồng'), 'Hợp đồng kiểm thử');
}

async function fillPartner(app: App) {
  await stepHeading('Thông tin đối tác');
  await app.user.type(field('Đối tác'), 'Công ty Thử');
  await app.user.type(field('Mã số thuế'), '0101234567');
  await app.user.type(field('Người đại diện'), 'Nguyễn Thử');
  await app.user.type(field('Email đối tác'), 'thu@example.com');
  await app.user.type(field('Số điện thoại'), '0901 234 567');
  await app.user.type(field('Địa chỉ'), 'Số 1 Đường Thử');
}

async function fillTerms(app: App) {
  await stepHeading('Giá trị và thời hạn');
  await app.user.type(field('Giá trị'), '25000000');
  await choose(app, 'Phương thức thanh toán', 'Tiền mặt');
  await app.user.type(field('Hạn thanh toán (ngày)'), '30');
  await pickDay(app, 'Ngày ký', 10);
  await pickDay(app, 'Hiệu lực từ', 12);
  fireEvent.change(field('Giờ của Hiệu lực từ'), { target: { value: '08:30' } });
}

const pdf = (name: string) => new File(['%PDF-1.4 thu'], name, { type: 'application/pdf' });

async function uploadMainFile(app: App) {
  await stepHeading('Tài liệu');
  await app.user.upload(field('File hợp đồng'), pdf('hop-dong-thu.pdf'));
  await screen.findByRole('button', { name: 'Tải xuống hop-dong-thu.pdf' });
}

/** Điền cả bốn bước, dừng ở bước cuối. */
async function fillContract(app: App, code: string) {
  await fillGeneral(app, code);
  await next(app);
  await fillPartner(app);
  await next(app);
  await fillTerms(app);
  await next(app);
  await uploadMainFile(app);
}

describe('tạo hợp đồng', () => {
  it('bước còn trống thì báo bắt buộc và không cho đi tiếp', async () => {
    const app = await openNew();

    await next(app);

    expect(await screen.findAllByText('Trường này là bắt buộc')).toHaveLength(3);
    expect(currentStep()).toHaveTextContent('Thông tin chung');
    expect(button(/Tài liệu/)).toBeDisabled();
  });

  it('quay lại bước trước vẫn còn dữ liệu đã nhập', async () => {
    const app = await openNew();
    await fillGeneral(app, 'HD-TEST-0');
    await next(app);
    await stepHeading('Thông tin đối tác');

    await app.user.click(button('Bước trước'));

    expect(field('Mã hợp đồng')).toHaveValue('HD-TEST-0');
  });

  it('thiếu file hợp đồng thì không tạo', async () => {
    const app = await openNew();
    await fillGeneral(app, 'HD-TEST-4');
    await next(app);
    await fillPartner(app);
    await next(app);
    await fillTerms(app);
    await next(app);
    await stepHeading('Tài liệu');

    await app.user.click(button('Tạo mới'));

    expect(await text('Trường này là bắt buộc')).toBeInTheDocument();
    expect(contractTable.all()).toHaveLength(64);
  });

  it('kết thúc trước lúc bắt đầu thì báo ở ô kết thúc', async () => {
    const app = await openNew();
    await fillGeneral(app, 'hd-test-1');
    await next(app);
    await fillPartner(app);
    await next(app);
    await fillTerms(app);
    await pickDay(app, 'Hiệu lực đến', 11);

    await next(app);

    expect(await text('Thời điểm kết thúc phải sau lúc bắt đầu')).toBeInTheDocument();
    expect(currentStep()).toHaveTextContent('Giá trị và thời hạn');
  });

  it('mã trùng: quay về đúng bước của ô lỗi; sửa xong tạo được, không bị hỏi', async () => {
    const app = await openNew('sales');
    await fillContract(app, 'hd-2025-001');
    await app.user.upload(field('Phụ lục'), [pdf('phu-luc-1.pdf'), pdf('phu-luc-2.pdf')]);
    await screen.findByRole('button', { name: 'Tải xuống phu-luc-2.pdf' });

    await app.user.click(button('Tạo mới'));
    expect(await text('Mã hợp đồng đã tồn tại')).toBeInTheDocument();
    expect(field('Mã hợp đồng')).toHaveAttribute('aria-invalid', 'true');

    await app.user.clear(field('Mã hợp đồng'));
    await app.user.type(field('Mã hợp đồng'), 'HD-TEST-2');
    await app.user.click(button(/Tài liệu/));
    await stepHeading('Tài liệu');
    await app.user.click(button('Tạo mới'));

    expect(await heading('HD-TEST-2')).toBeInTheDocument();
    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
    expect(app.location().pathname).toMatch(/^\/contracts\/contract-/);
    expect(contractTable.all().at(-1)).toMatchObject({
      type: 'service',
      partnerPhone: '0901234567',
      value: 25_000_000,
      paymentMethod: 'cash',
      paymentTermDays: 30,
      status: 'pending',
      signedAt: format(dayOfThisMonth(10), 'yyyy-MM-dd'),
      startsAt: dayOfThisMonth(12, 8, 30).toISOString(),
      endsAt: null,
      mainFile: { name: 'hop-dong-thu.pdf' },
      appendices: [{ name: 'phu-luc-1.pdf' }, { name: 'phu-luc-2.pdf' }],
      note: null,
    });
  });

  it('bấm nút hai lần chỉ gửi một request', async () => {
    let posts = 0;
    server.use(
      http.post('/api/contracts', async () => {
        posts += 1;
        await delay(100);
        return HttpResponse.json({ code: 'X', message: 'Lỗi thử' }, { status: 500 });
      }),
    );
    const app = await openNew();
    await fillContract(app, 'HD-TEST-3');

    await app.user.dblClick(button('Tạo mới'));

    expect(await screen.findByRole('alert')).toHaveTextContent(/.+/);
    expect(posts).toBe(1);
  });

  it('không có contract.create thì sang /403', async () => {
    const app = renderApp({ path: '/contracts/new', as: 'staff' });

    expect(await heading(/403/)).toBeInTheDocument();
    expect(app.location().pathname).toBe('/403');
  });
});

describe('file đính kèm', () => {
  it('file sai định dạng bị từ chối ngay, không gửi lên server', async () => {
    const app = await openEdit();
    await app.user.click(button(/Tài liệu/));
    await stepHeading('Tài liệu');
    // Bỏ qua thuộc tính accept để tới được bước kiểm tra của form
    const user = userEvent.setup({ applyAccept: false });

    await user.upload(field('Phụ lục'), new File(['x'], 'ma-doc.exe'));

    expect(await text('Định dạng file không được hỗ trợ')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /ma-doc/ })).not.toBeInTheDocument();
  });

  it('gỡ file hợp đồng thì phải chọn file khác mới lưu được', async () => {
    const app = await openEdit();
    await app.user.click(button(/Tài liệu/));
    await stepHeading('Tài liệu');

    await app.user.click(button('Gỡ hop-dong-001.pdf'));
    await app.user.click(button('Lưu'));
    expect(await text('Trường này là bắt buộc')).toBeInTheDocument();

    await uploadMainFile(app);
    await app.user.click(button('Lưu'));

    expect(await text('Đã cập nhật hợp đồng')).toBeInTheDocument();
    expect(contractTable.find('contract-1')?.mainFile.name).toBe('hop-dong-thu.pdf');
  });

  it('tải file về từ trang chi tiết với đúng tên', async () => {
    const saved = captureDownloads();
    const app = await openDetail();

    await app.user.click(button('Tải xuống hop-dong-001.pdf'));

    await waitFor(() => {
      expect(saved).toEqual(['hop-dong-001.pdf']);
    });
  });
});

describe('xuất Excel', () => {
  it('tải về file .xlsx', async () => {
    const saved = captureDownloads();
    const app = await openList();

    await app.user.click(button('Xuất Excel'));

    await waitFor(() => {
      expect(saved).toEqual([`hop-dong-${format(new Date(), 'yyyy-MM-dd')}.xlsx`]);
    });
  });

  it('danh sách rỗng thì không xuất được', async () => {
    renderApp({ path: '/contracts?signedFrom=2030-01-01', as: 'admin' });
    await text('Không tìm thấy hợp đồng phù hợp');

    expect(button('Xuất Excel')).toBeDisabled();
  });
});

const menuLink = () => screen.getByRole('link', { name: 'Design system' });

describe('cảnh báo rời trang chưa lưu', () => {
  it('chưa sửa gì thì đi ngay', async () => {
    const app = await openEdit();

    await app.user.click(menuLink());

    expect(await heading('Design system')).toBeInTheDocument();
    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
  });

  it('đang sửa dở: ở lại thì giữ dữ liệu, rời trang thì đi và không lưu', async () => {
    const app = await openEdit();
    const title = field('Tên hợp đồng');
    await app.user.type(title, ' sửa dở');

    await app.user.click(menuLink());
    await app.user.click(await screen.findByRole('button', { name: 'Ở lại' }));
    expect(title).toHaveValue('Cung cấp thiết bị văn phòng 01 sửa dở');
    expect(app.location().pathname).toBe('/contracts/contract-1/edit');

    await app.user.click(menuLink());
    await app.user.click(await screen.findByRole('button', { name: 'Rời trang' }));

    expect(await heading('Design system')).toBeInTheDocument();
    expect(contractTable.find('contract-1')?.title).toBe('Cung cấp thiết bị văn phòng 01');
  });

  // Nút Back của trình duyệt chỉ kiểm được ở E2E: history trong memory không chặn Back
  it('nút Huỷ trong form cũng bị hỏi', async () => {
    const app = await openEdit();
    await app.user.type(field('Tên hợp đồng'), ' x');

    await app.user.click(button('Huỷ'));

    expect(await screen.findByRole('alertdialog')).toBeInTheDocument();
    expect(app.location().pathname).toBe('/contracts/contract-1/edit');
  });

  it('phiên hết hạn khi đang sửa dở: về trang đăng nhập, không hỏi', async () => {
    const app = await openEdit();
    await app.user.type(field('Tên hợp đồng'), ' x');

    mockSession.end();
    server.use(http.get('/api/me', () => new HttpResponse(null, { status: 401 })));
    await app.queryClient.invalidateQueries();

    expect(await heading('Đăng nhập')).toBeInTheDocument();
    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
    expect(app.location().search).toEqual({ redirect: '/contracts/contract-1/edit' });
  });
});

/** Form sửa mở khoá mọi bước: nhảy tới bước cuối rồi lưu. */
async function saveFromLastStep(app: App) {
  await app.user.click(button(/Tài liệu/));
  await stepHeading('Tài liệu');
  await app.user.click(button('Lưu'));
}

describe('sửa hợp đồng', () => {
  it('form có sẵn dữ liệu; lưu xong về trang chi tiết, không bị hỏi', async () => {
    const app = await openEdit();
    expect(field('Mã hợp đồng')).toHaveValue('HD-2025-001');
    await app.user.clear(field('Tên hợp đồng'));
    await app.user.type(field('Tên hợp đồng'), 'Tên mới');

    await saveFromLastStep(app);

    expect(await text('Đã cập nhật hợp đồng')).toBeInTheDocument();
    await waitFor(() => {
      expect(app.location().pathname).toBe('/contracts/contract-1');
    });
    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
    expect(contractTable.find('contract-1')).toMatchObject({
      title: 'Tên mới',
      signedAt: '2025-01-01',
      startsAt: '2025-01-08T01:00:00.000Z',
      mainFile: { id: 'file-seed-1' },
    });
  });

  it.each([
    ['contract-3', 'Đã duyệt'],
    ['contract-7', 'Đã huỷ'],
  ])('%s (%s) không sửa được', async (id, status) => {
    renderApp({ path: `/contracts/${id}/edit`, as: 'admin' });

    expect(await heading(`Hợp đồng ở trạng thái "${status}", không thể sửa`)).toBeInTheDocument();
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Về trang chi tiết' })).toBeInTheDocument();
  });

  it('người khác duyệt trong lúc đang sửa: server trả 409, form giữ nguyên và báo lỗi', async () => {
    const app = await openEdit();
    await app.user.type(field('Tên hợp đồng'), ' x');
    contractTable.approve('contract-1', 'Người khác');

    await saveFromLastStep(app);

    expect(await screen.findByRole('alert')).toHaveTextContent('Trạng thái hợp đồng đã thay đổi');
    await app.user.click(button(/Thông tin chung/));
    expect(field('Tên hợp đồng')).toHaveValue('Cung cấp thiết bị văn phòng 01 x');
  });

  it('không có contract.update thì sang /403', async () => {
    renderApp({ path: '/contracts/contract-1/edit', as: 'staff' });

    expect(await heading(/403/)).toBeInTheDocument();
  });
});

const queryButton = (name: string) => screen.queryByRole('button', { name });
const queryEditLink = () => screen.queryByRole('link', { name: 'Sửa' });

async function openDetail(id = 'contract-1', as: DemoUser = 'admin') {
  const app = renderApp({ path: `/contracts/${id}`, as });
  await heading(/^HD-/);
  return app;
}

describe('chi tiết hợp đồng: nút theo quyền và trạng thái', () => {
  it.each([
    // [tài khoản, hợp đồng, sửa, duyệt, huỷ]
    ['admin', 'contract-1', true, true, true],
    ['admin', 'contract-3', false, false, true],
    ['admin', 'contract-7', false, false, false],
    ['sales', 'contract-1', true, false, false],
    ['sales', 'contract-3', false, false, false],
    ['staff', 'contract-1', false, false, false],
  ] as const)('%s xem %s', async (who, id, edit, approve, cancel) => {
    await openDetail(id, who);

    expect(queryEditLink() !== null).toBe(edit);
    expect(queryButton('Duyệt') !== null).toBe(approve);
    expect(queryButton('Huỷ hợp đồng') !== null).toBe(cancel);
  });

  it('đi từ danh sách sang chi tiết bằng mã hợp đồng', async () => {
    const app = await openList();

    await app.user.click(screen.getByRole('link', { name: NEWEST }));

    expect(await heading(NEWEST)).toBeInTheDocument();
    expect(app.location().pathname).toBe('/contracts/contract-64');
  });

  it('id không tồn tại thì hiện trang 404, không kèm toast', async () => {
    renderApp({ path: '/contracts/khong-co', as: 'admin' });

    expect(await heading(/404/)).toBeInTheDocument();
    expect(screen.queryByText('Không tìm thấy hợp đồng')).not.toBeInTheDocument();
  });

  it('không có contract.read thì sang /403', async () => {
    renderApp({ path: '/contracts/contract-1', as: 'guest' });

    expect(await heading(/403/)).toBeInTheDocument();
  });
});

describe('duyệt hợp đồng', () => {
  async function confirmApprove(app: App) {
    await app.user.click(button('Duyệt'));
    const dialog = await screen.findByRole('alertdialog', { name: 'Duyệt hợp đồng?' });
    expect(dialog).toHaveTextContent('HD-2025-001');
    await app.user.click(within(dialog).getByRole('button', { name: 'Duyệt hợp đồng' }));
  }

  it('xác nhận xong: trạng thái đổi, hết nút Duyệt và Sửa, lịch sử ghi người duyệt', async () => {
    const app = await openDetail();

    await confirmApprove(app);

    expect(await text('Đã duyệt hợp đồng')).toBeInTheDocument();
    await waitFor(() => {
      expect(queryButton('Duyệt')).not.toBeInTheDocument();
    });
    expect(queryEditLink()).not.toBeInTheDocument();
    expect(button('Huỷ hợp đồng')).toBeInTheDocument();
    expect(screen.getByText(/^Quản Trị Viên, /)).toBeInTheDocument();
    expect(contractTable.find('contract-1')?.status).toBe('approved');
  });

  it('đóng hộp thoại thì không duyệt', async () => {
    const app = await openDetail();

    await app.user.click(button('Duyệt'));
    await app.user.click(await screen.findByRole('button', { name: 'Đóng' }));

    await waitFor(() => {
      expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
    });
    expect(contractTable.find('contract-1')?.status).toBe('pending');
  });

  it('người khác huỷ trước: báo lỗi 409 và hiện trạng thái thật', async () => {
    const app = await openDetail();
    contractTable.cancel('contract-1', 'Người khác', 'Lý do khác');

    await confirmApprove(app);

    expect(await text('Trạng thái hợp đồng đã thay đổi, không thực hiện được')).toBeInTheDocument();
    expect(await text('Lý do khác')).toBeInTheDocument();
    expect(queryButton('Duyệt')).not.toBeInTheDocument();
  });
});

describe('huỷ hợp đồng', () => {
  async function openCancel(app: App) {
    await app.user.click(button('Huỷ hợp đồng'));
    const dialog = await screen.findByRole('dialog', { name: 'Huỷ hợp đồng' });
    return {
      dialog,
      reason: within(dialog).getByLabelText('Lý do huỷ'),
      confirm: within(dialog).getByRole('button', { name: 'Xác nhận huỷ' }),
    };
  }
  const dialogGone = () =>
    waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });

  it('bắt buộc có lý do; huỷ xong hiện lý do và hết mọi nút', async () => {
    const app = await openDetail('contract-3');
    const { reason, confirm } = await openCancel(app);

    await app.user.click(confirm);
    expect(await text('Trường này là bắt buộc')).toBeInTheDocument();
    await app.user.type(reason, 'ngắn');
    await app.user.click(confirm);
    expect(await text('Tối thiểu 5 ký tự')).toBeInTheDocument();
    expect(contractTable.find('contract-3')?.status).toBe('approved');

    await app.user.type(reason, ' quá, đổi đối tác');
    await app.user.click(confirm);

    await dialogGone();
    expect(await text('Đã huỷ hợp đồng')).toBeInTheDocument();
    expect(await text('ngắn quá, đổi đối tác')).toBeInTheDocument();
    expect(queryButton('Huỷ hợp đồng')).not.toBeInTheDocument();
  });

  it('đóng khi đang gõ dở thì hỏi lại; mở lại là form sạch', async () => {
    const app = await openDetail();
    const first = await openCancel(app);
    await app.user.type(first.reason, 'đang gõ');

    await app.user.keyboard('{Escape}');
    await app.user.click(await screen.findByRole('button', { name: 'Nhập tiếp' }));
    expect(first.reason).toHaveValue('đang gõ');

    await app.user.click(within(first.dialog).getByRole('button', { name: 'Đóng' }));
    await app.user.click(await screen.findByRole('button', { name: 'Bỏ nội dung' }));
    await dialogGone();

    expect((await openCancel(app)).reason).toHaveValue('');
  });

  it('server từ chối lý do thì gắn lỗi vào ô, dialog vẫn mở', async () => {
    server.use(
      http.post('/api/contracts/:id/cancel', () =>
        HttpResponse.json(
          { code: 'VALIDATION_ERROR', message: 'x', fieldErrors: { reason: 'Lý do chưa rõ' } },
          { status: 422 },
        ),
      ),
    );
    const app = await openDetail();
    const { reason, confirm } = await openCancel(app);
    await app.user.type(reason, 'lý do nào đó');

    await app.user.click(confirm);

    expect(await text('Lý do chưa rõ')).toBeInTheDocument();
    expect(reason).toHaveAttribute('aria-invalid', 'true');
  });

  it('người khác huỷ trước: đóng dialog, báo lỗi và hiện trạng thái thật', async () => {
    const app = await openDetail();
    const { reason, confirm } = await openCancel(app);
    await app.user.type(reason, 'lý do của tôi');
    contractTable.cancel('contract-1', 'Người khác', 'Lý do khác');

    await app.user.click(confirm);

    await dialogGone();
    expect(await text('Trạng thái hợp đồng đã thay đổi, không thực hiện được')).toBeInTheDocument();
    expect(await text('Lý do khác')).toBeInTheDocument();
  });
});

describe('quay lại màn trước', () => {
  it('từ chi tiết về danh sách, giữ nguyên bộ lọc', async () => {
    const app = await openList('/contracts?status=pending&page=2');
    await app.user.click(firstRow().getByRole('link'));
    await app.user.click(await screen.findByRole('button', { name: 'Quay lại' }));

    expect(await text('21–37 trên 37')).toBeInTheDocument();
    expect(app.location().searchStr).toBe('?status=pending&page=2');
  });

  it('huỷ sửa rồi quay lại thì về danh sách, không trở vào form', async () => {
    const app = await openList('/contracts?status=pending');
    await app.user.click(firstRow().getByRole('link'));
    await app.user.click(await screen.findByRole('link', { name: 'Sửa' }));
    await heading('Sửa hợp đồng');
    await app.user.click(button('Huỷ'));
    await screen.findByRole('link', { name: 'Sửa' });

    await app.user.click(button('Quay lại'));

    expect(await text('1–20 trên 37')).toBeInTheDocument();
    expect(app.location().pathname).toBe('/contracts');
  });

  it('mở thẳng bằng link thì về danh sách', async () => {
    const app = renderApp({ path: '/contracts/new', as: 'admin' });

    await app.user.click(await screen.findByRole('button', { name: 'Quay lại' }));

    expect(await screen.findByRole('table', { name: 'Hợp đồng' })).toBeInTheDocument();
  });
});
