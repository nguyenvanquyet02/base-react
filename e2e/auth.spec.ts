import { expect, test } from '@playwright/test';

import { heading, login, logout, refreshCount, revokeAccessTokens, submitLogin } from './support';

test('đăng nhập rồi quay về đúng trang đã định vào, tải lại vẫn còn phiên', async ({ page }) => {
  await page.goto('/contracts?status=pending');
  await expect(page).toHaveURL(/\/login\?redirect=/);

  await submitLogin(page);

  await expect(page).toHaveURL('/contracts?status=pending');
  await page.reload();
  await expect(heading(page, 'Hợp đồng')).toBeVisible();
  await expect(page).toHaveURL('/contracts?status=pending');
});

test('đăng xuất ở tab A thì tab B về trang đăng nhập', async ({ context, page: tabA }) => {
  await login(tabA);
  const tabB = await context.newPage();
  await tabB.goto('/contracts');
  await expect(heading(tabB, 'Hợp đồng')).toBeVisible();

  await logout(tabA);

  await expect(tabA).toHaveURL('/login');
  await expect(tabB).toHaveURL(/\/login/);
  await expect(heading(tabB, 'Đăng nhập')).toBeVisible();
});

test('ba tab cùng nhận 401 chỉ refresh một lần', async ({ context, page }) => {
  await login(page);
  const others = [await context.newPage(), await context.newPage()];
  for (const tab of others) {
    await tab.goto('/contracts/new');
    await expect(heading(tab, 'Thêm hợp đồng')).toBeVisible();
  }
  await page.goto('/contracts/new');
  await expect(heading(page, 'Thêm hợp đồng')).toBeVisible();
  const tabs = [page, ...others];
  const before = await refreshCount(page);

  await revokeAccessTokens(page);
  await Promise.all(
    tabs.map((tab) =>
      tab.locator('[data-sidebar="menu"]').getByRole('link', { name: 'Hợp đồng' }).click(),
    ),
  );

  for (const tab of tabs) {
    await expect(tab.getByRole('link', { name: 'HD-2026-064' })).toBeVisible();
  }
  expect((await refreshCount(page)) - before).toBe(1);
});
