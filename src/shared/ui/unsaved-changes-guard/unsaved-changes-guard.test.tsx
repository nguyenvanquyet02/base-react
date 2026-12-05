import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  Outlet,
  RouterProvider,
} from '@tanstack/react-router';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';

import { UnsavedChangesGuard } from './unsaved-changes-guard';

async function renderGuard(when: boolean) {
  const root = createRootRoute({ component: Outlet });
  const form = createRoute({
    getParentRoute: () => root,
    path: '/',
    component: () => (
      <>
        <h1>Form</h1>
        <UnsavedChangesGuard when={when} />
      </>
    ),
  });
  const other = createRoute({
    getParentRoute: () => root,
    path: '/other',
    component: () => <h1>Trang khác</h1>,
  });
  const router = createRouter({
    routeTree: root.addChildren([form, other]),
    history: createMemoryHistory({ initialEntries: ['/'] }),
  });
  // Router của test khác router đã đăng ký của app nên cần ép kiểu
  render(<RouterProvider router={router as never} />);
  await screen.findByRole('heading', { name: 'Form' });
  const leave = (options: { ignoreBlocker?: boolean } = {}) =>
    void router.navigate({ to: '/other' as never, ...options });
  return { leave, user: userEvent.setup() };
}

const otherPage = () => screen.findByRole('heading', { name: 'Trang khác' });

describe('UnsavedChangesGuard', () => {
  it('không có thay đổi thì đi ngay', async () => {
    const { leave } = await renderGuard(false);
    leave();

    expect(await otherPage()).toBeInTheDocument();
  });

  it('đang sửa dở: ở lại thì giữ trang', async () => {
    const { leave, user } = await renderGuard(true);
    leave();

    await user.click(await screen.findByRole('button', { name: 'Ở lại' }));

    await waitFor(() => {
      expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
    });
    expect(screen.getByRole('heading', { name: 'Form' })).toBeInTheDocument();
  });

  it('đang sửa dở: chọn rời trang thì đi', async () => {
    const { leave, user } = await renderGuard(true);
    leave();

    await user.click(await screen.findByRole('button', { name: 'Rời trang' }));

    expect(await otherPage()).toBeInTheDocument();
  });

  it('ignoreBlocker bỏ qua câu hỏi', async () => {
    const { leave } = await renderGuard(true);
    leave({ ignoreBlocker: true });

    expect(await otherPage()).toBeInTheDocument();
    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
  });
});
