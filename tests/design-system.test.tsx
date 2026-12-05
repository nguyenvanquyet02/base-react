/** Trang danh mục component: mọi mục trong danh mục đều hiển thị, form mẫu hoạt động. */
import { screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';

import { CATALOG } from '@/pages/design-system';

import { cleanupApp, renderApp } from './render-app';

afterEach(() => {
  cleanupApp();
});

const title = () => screen.findByRole('heading', { level: 1, name: 'Design system' });

describe('trang design system', () => {
  it('hiển thị mọi mục trong danh mục, không cần quyền', async () => {
    renderApp({ path: '/design-system', as: 'guest' });

    expect(await title()).toBeInTheDocument();
    const shown = new Set(
      screen.getAllByRole('heading', { level: 3 }).map((heading) => heading.textContent),
    );
    expect(Object.values(CATALOG).filter((entry) => !shown.has(entry.name))).toEqual([]);
  });

  it('form mẫu báo lỗi khi gửi rỗng', async () => {
    const app = renderApp({ path: '/design-system', as: 'guest' });

    await app.user.click(await screen.findByRole('button', { name: 'Gửi' }));

    expect((await screen.findAllByRole('alert')).length).toBeGreaterThan(0);
  });
});
