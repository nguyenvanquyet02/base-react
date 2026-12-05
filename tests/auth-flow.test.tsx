import { screen, waitFor } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { afterEach, describe, expect, it } from 'vitest';

import { tokenStore } from '@/shared/api';

import { MOCK_KEYS, mockSession } from '@mocks/db/auth-session';
import { server } from '@mocks/node';

import { cleanupApp, renderApp } from './render-app';

afterEach(() => {
  cleanupApp();
});

const homeHeading = () => screen.findByRole('heading', { name: 'Hợp đồng' });
const loginHeading = () => screen.findByRole('heading', { name: 'Đăng nhập' });

describe('luồng đăng nhập', () => {
  it('chưa đăng nhập thì bị chuyển sang trang đăng nhập, nhớ đường quay lại', async () => {
    const app = renderApp({ path: '/403' });

    await loginHeading();
    expect(app.location().search).toEqual({ redirect: '/403' });
  });

  it('đăng nhập xong quay về trang đã định vào', async () => {
    const app = renderApp({ path: '/403' });
    await loginHeading();

    await app.user.type(screen.getByLabelText('Email'), 'admin@example.com');
    await app.user.type(screen.getByLabelText('Mật khẩu'), 'Password123');
    await app.user.click(screen.getByRole('button', { name: 'Đăng nhập' }));

    expect(await screen.findByRole('heading', { name: /403/ })).toBeInTheDocument();
    expect(app.location().pathname).toBe('/403');
  });

  it('validate trên client và hiển thị lỗi server', async () => {
    const app = renderApp({ path: '/login' });
    await loginHeading();

    await app.user.click(screen.getByRole('button', { name: 'Đăng nhập' }));
    expect(await screen.findAllByText('Trường này là bắt buộc')).toHaveLength(2);

    await app.user.type(screen.getByLabelText('Email'), 'admin@example.com');
    await app.user.type(screen.getByLabelText('Mật khẩu'), 'sai-mat-khau');
    await app.user.click(screen.getByRole('button', { name: 'Đăng nhập' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Email hoặc mật khẩu không đúng');
  });

  it('quay về đúng trang đã định vào, còn đủ bộ lọc trên URL', async () => {
    const target = '/contracts?status=pending&signedFrom=2025-01-01&signedTo=2025-03-31';
    const app = renderApp({ path: target });
    await loginHeading();

    await app.user.type(screen.getByLabelText('Email'), 'admin@example.com');
    await app.user.type(screen.getByLabelText('Mật khẩu'), 'Password123');
    await app.user.click(screen.getByRole('button', { name: 'Đăng nhập' }));

    expect(await screen.findByRole('heading', { name: 'Hợp đồng' })).toBeInTheDocument();
    expect(app.location().pathname).toBe('/contracts');
    expect(app.location().search).toMatchObject({
      status: 'pending',
      signedFrom: '2025-01-01',
      signedTo: '2025-03-31',
    });
  });

  it('định vào trang không đủ quyền: đăng nhập xong sang /403', async () => {
    const app = renderApp({ path: '/contracts/new' });
    await loginHeading();

    await app.user.type(screen.getByLabelText('Email'), 'staff@example.com');
    await app.user.type(screen.getByLabelText('Mật khẩu'), 'Password123');
    await app.user.click(screen.getByRole('button', { name: 'Đăng nhập' }));

    expect(await screen.findByRole('heading', { name: /403/ })).toBeInTheDocument();
    expect(app.location().pathname).toBe('/403');
  });

  it.each([
    ['lỗi 500', () => new HttpResponse(null, { status: 500 }), /Máy chủ đang gặp sự cố/],
    ['mất mạng', () => HttpResponse.error(), /kết nối/i],
  ])('%s: hiện lỗi chung và cho bấm lại', async (_name, respond, message) => {
    server.use(http.post('/api/auth/login', respond));
    const app = renderApp({ path: '/login' });
    await loginHeading();

    await app.user.type(screen.getByLabelText('Email'), 'admin@example.com');
    await app.user.type(screen.getByLabelText('Mật khẩu'), 'Password123');
    await app.user.click(screen.getByRole('button', { name: 'Đăng nhập' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(message);
    expect(screen.getByRole('button', { name: 'Đăng nhập' })).toBeEnabled();
  });

  it.each(['https://evil.example', '//evil.example', '/\\evil.example'])(
    'không chấp nhận redirect ra ngoài: %s',
    async (target) => {
      const app = renderApp({ path: `/login?redirect=${encodeURIComponent(target)}` });
      await loginHeading();

      expect(app.location().search).toEqual({});
    },
  );

  it('còn cookie phiên thì vào thẳng, kể cả khi mở trang đăng nhập', async () => {
    const app = renderApp({ path: '/login', as: 'admin' });

    expect(await homeHeading()).toBeInTheDocument();
    expect(app.location().pathname).toBe('/contracts');
  });

  it('không hỏi được server lúc khởi động thì cho thử lại, không coi là đã đăng xuất', async () => {
    server.use(http.post('/api/auth/refresh', () => HttpResponse.error(), { once: true }));
    const app = renderApp({ as: 'admin' });

    await app.user.click(await screen.findByRole('button', { name: 'Thử lại' }));

    expect(await homeHeading()).toBeInTheDocument();
  });
});

describe('kết thúc phiên', () => {
  it('đăng xuất: thu hồi phiên, xoá cache, về trang đăng nhập không kèm redirect', async () => {
    const app = renderApp({ as: 'admin' });
    await homeHeading();

    await app.user.click(screen.getByRole('button', { name: 'Tài khoản' }));
    await app.user.click(await screen.findByRole('menuitem', { name: 'Đăng xuất' }));

    await loginHeading();
    expect(app.location().search).toEqual({});
    expect(tokenStore.get()).toBeNull();
    expect(mockSession.account()).toBeUndefined();
    await waitFor(() => {
      expect(app.queryClient.getQueryCache().getAll()).toHaveLength(0);
    });
  });

  it('phiên hết hạn giữa chừng: báo cho người dùng và nhớ trang đang mở', async () => {
    const app = renderApp({ path: '/403', as: 'admin' });
    await screen.findByRole('heading', { name: /403/ });

    mockSession.end();
    server.use(http.get('/api/me', () => new HttpResponse(null, { status: 401 })));
    await app.queryClient.invalidateQueries();

    await loginHeading();
    expect(app.location().search).toEqual({ redirect: '/403' });
    expect(await screen.findByText(/Phiên đăng nhập đã hết hạn/)).toBeInTheDocument();
  });

  it('access token hết hạn thì tự refresh, người dùng không nhận ra', async () => {
    const app = renderApp({ as: 'admin' });
    await homeHeading();
    const refreshesBefore = Number(localStorage.getItem(MOCK_KEYS.refreshCount));
    tokenStore.set('token-da-het-han', 900);

    await app.queryClient.invalidateQueries();

    await waitFor(() => {
      expect(tokenStore.get()).not.toBe('token-da-het-han');
    });
    expect(Number(localStorage.getItem(MOCK_KEYS.refreshCount))).toBe(refreshesBefore + 1);
    expect(app.location().pathname).toBe('/contracts');
  });
});
