import { expect, test } from '@playwright/test';

import { heading, login } from './support';

test('copy URL đang lọc sang tab mới thì ra đúng kết quả', async ({ context, page }) => {
  await login(page);
  await page.getByRole('button', { name: 'Mã hợp đồng' }).click();
  await page.getByRole('searchbox').fill('dai duong');
  await expect(page).toHaveURL(/q=dai/);
  const total = page.getByText(/^1–\d+ trên \d+$/);
  await expect(total).toHaveText('1–8 trên 8');

  const copy = await context.newPage();
  await copy.goto(page.url());

  await expect(copy.getByRole('searchbox')).toHaveValue('dai duong');
  await expect(copy.getByRole('columnheader', { name: 'Mã hợp đồng' })).toHaveAttribute(
    'aria-sort',
    'ascending',
  );
  await expect(copy.getByText(/^1–\d+ trên \d+$/)).toHaveText('1–8 trên 8');
});

test('dark mode được áp trước khi JavaScript của ứng dụng chạy', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('theme', 'dark');
  });
  // Chặn bundle: class `dark` chỉ có thể do đoạn script inline trong index.html gắn vào
  await page.route('**/assets/*.js', (route) => route.abort());

  await page.goto('/', { waitUntil: 'domcontentloaded' });

  await expect(page.locator('html')).toHaveClass(/\bdark\b/);
});

test('không có quyền thì menu bị ẩn và URL trực tiếp bị chuyển sang /403', async ({ page }) => {
  await login(page, 'guest');
  await expect(page.getByRole('link', { name: 'Hợp đồng' })).toHaveCount(0);

  await page.goto('/contracts');

  await expect(page).toHaveURL('/403');
  await expect(heading(page, /403/)).toBeVisible();
});
