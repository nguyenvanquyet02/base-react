import { expect, type Page } from '@playwright/test';

import { MOCK_KEYS } from '../mocks/db/keys';

export type DemoUser = 'admin' | 'staff' | 'sales' | 'guest';

const PASSWORD = 'Password123';

export const heading = (page: Page, name: string | RegExp) => page.getByRole('heading', { name });

/** Đăng nhập từ trang đang mở (trang đăng nhập). */
export async function submitLogin(page: Page, who: DemoUser = 'admin'): Promise<void> {
  await page.getByLabel('Email').fill(`${who}@example.com`);
  await page.getByLabel('Mật khẩu').fill(PASSWORD);
  await page.getByRole('button', { name: 'Đăng nhập', exact: true }).click();
}

export async function login(page: Page, who: DemoUser = 'admin'): Promise<void> {
  await page.goto('/login');
  await submitLogin(page, who);
  await expect(heading(page, who === 'guest' ? /403/ : 'Hợp đồng')).toBeVisible();
}

export async function logout(page: Page): Promise<void> {
  await page.getByRole('button', { name: 'Tài khoản' }).click();
  await page.getByRole('menuitem', { name: 'Đăng xuất' }).click();
}

export const refreshCount = (page: Page) =>
  page.evaluate((key) => Number(localStorage.getItem(key)), MOCK_KEYS.refreshCount);

/** Server thu hồi mọi access token đã cấp: request tiếp theo của mỗi tab nhận 401. */
export async function revokeAccessTokens(page: Page): Promise<void> {
  await page.evaluate((key) => {
    localStorage.setItem(key, String(Date.now()));
  }, MOCK_KEYS.tokenEpoch);
}
