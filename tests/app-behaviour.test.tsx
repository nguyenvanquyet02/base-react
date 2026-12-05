/** Hành vi chung của ứng dụng: trang lỗi, đăng xuất thất bại, đổi ngôn ngữ. */
import { screen } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { afterEach, describe, expect, it } from 'vitest';

import { tokenStore } from '@/shared/api';

import { server } from '@mocks/node';

import { cleanupApp, renderApp } from './render-app';

afterEach(() => {
  cleanupApp();
});

const heading = (name: string | RegExp) => screen.findByRole('heading', { name });

const failWith = (status: number) => HttpResponse.json({ code: 'X', message: 'x' }, { status });

describe('lỗi khi tải trang', () => {
  it('lỗi server: hiện trang lỗi, bấm thử lại thì tải được', async () => {
    let broken = true;
    server.use(http.get('/api/users/:id', () => (broken ? failWith(500) : undefined)));
    const app = renderApp({ path: '/users/user-57', as: 'admin' });

    // Lỗi 5xx được retry hai lần (1s, 2s) trước khi hiện trang lỗi
    const retry = await screen.findByRole('button', { name: 'Thử lại' }, { timeout: 10_000 });
    expect(screen.getByText('Máy chủ đang gặp sự cố. Vui lòng thử lại sau.')).toBeInTheDocument();

    broken = false;
    await app.user.click(retry);

    expect(await heading('Nguyễn Minh 57')).toBeInTheDocument();
  });

  it('server trả 403: hiện trang không có quyền, vẫn còn phiên', async () => {
    server.use(http.get('/api/users/:id', () => failWith(403)));
    renderApp({ path: '/users/user-57', as: 'admin' });

    expect(await heading(/403/)).toBeInTheDocument();
    expect(tokenStore.get()).not.toBeNull();
  });
});

describe('đăng xuất', () => {
  it('không liên lạc được server thì giữ phiên và báo cho người dùng', async () => {
    server.use(http.post('/api/auth/logout', () => HttpResponse.error()));
    const app = renderApp({ as: 'admin' });
    await heading('Tổng quan');

    await app.user.click(screen.getByRole('button', { name: 'Tài khoản' }));
    await app.user.click(await screen.findByRole('menuitem', { name: 'Đăng xuất' }));

    expect(await screen.findByText(/Chưa đăng xuất được/)).toBeInTheDocument();
    expect(app.location().pathname).toBe('/');
    expect(tokenStore.get()).not.toBeNull();
  });
});

describe('đổi ngôn ngữ', () => {
  it('đổi sang tiếng Anh: menu, tiêu đề và bảng đổi theo ngay', async () => {
    const app = renderApp({ path: '/users', as: 'admin' });
    await screen.findByText('1–20 trên 57');

    await app.user.click(screen.getByRole('button', { name: 'Đổi ngôn ngữ' }));
    await app.user.click(await screen.findByRole('menuitemradio', { name: 'English' }));

    expect(await heading('Users')).toBeInTheDocument();
    expect(screen.getByText('1–20 of 57')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Dashboard' })).toBeInTheDocument();
    expect(screen.getByRole('columnheader', { name: 'Full name' })).toBeInTheDocument();
    expect(document.documentElement.lang).toBe('en');
  });
});
