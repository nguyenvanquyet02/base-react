import { expect, test } from '@playwright/test';

import { heading, login, logout, refreshCount, revokeAccessTokens, submitLogin } from './support';

test('đăng nhập rồi quay về đúng trang đã định vào, tải lại vẫn còn phiên', async ({ page }) => {
  await page.goto('/users?status=inactive');
  await expect(page).toHaveURL(/\/login\?redirect=/);

  await submitLogin(page);

  await expect(page).toHaveURL('/users?status=inactive');
  await page.reload();
  await expect(heading(page, 'Người dùng')).toBeVisible();
  await expect(page).toHaveURL('/users?status=inactive');
});

test('đăng xuất ở tab A thì tab B về trang đăng nhập', async ({ context, page: tabA }) => {
  await login(tabA);
  const tabB = await context.newPage();
  await tabB.goto('/users');
  await expect(heading(tabB, 'Người dùng')).toBeVisible();

  await logout(tabA);

  await expect(tabA).toHaveURL('/login');
  await expect(tabB).toHaveURL(/\/login/);
  await expect(heading(tabB, 'Đăng nhập')).toBeVisible();
});

test('ba tab cùng nhận 401 chỉ refresh một lần', async ({ context, page }) => {
  await login(page);
  const others = [await context.newPage(), await context.newPage()];
  for (const tab of others) {
    await tab.goto('/');
    await expect(heading(tab, 'Tổng quan')).toBeVisible();
  }
  const tabs = [page, ...others];
  const before = await refreshCount(page);

  await revokeAccessTokens(page);
  await Promise.all(tabs.map((tab) => tab.getByRole('link', { name: 'Người dùng' }).click()));

  for (const tab of tabs) {
    await expect(tab.getByRole('link', { name: 'Nguyễn Minh 57' })).toBeVisible();
  }
  expect((await refreshCount(page)) - before).toBe(1);
});
