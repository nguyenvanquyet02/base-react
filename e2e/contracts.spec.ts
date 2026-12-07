import { readFile } from 'node:fs/promises';
import { expect, type Page, test } from '@playwright/test';

import { heading, login, submitLogin } from './support';

const NEWEST = 'HD-2026-064';

/** Mở form sửa bằng cách bấm trong app, để trình duyệt có lịch sử mà quay lại. */
async function editNewest(page: Page) {
  await login(page);
  await page.getByRole('link', { name: NEWEST }).click();
  await page.getByRole('link', { name: 'Sửa' }).click();
  await expect(heading(page, 'Sửa hợp đồng')).toBeVisible();
}

test('mở link đang lọc khi chưa đăng nhập: đăng nhập xong ra đúng kết quả', async ({ page }) => {
  const target = '/contracts?signedFrom=2025-01-01&signedTo=2025-01-19';
  await page.goto(target);
  await expect(page).toHaveURL(/\/login\?redirect=/);

  await submitLogin(page);

  await expect(page).toHaveURL(target);
  await expect(page.getByText('1–3 trên 3')).toBeVisible();
});

test('đang sửa dở mà tải lại trang thì trình duyệt cảnh báo', async ({ page }) => {
  await editNewest(page);
  await page.getByLabel('Tên hợp đồng').fill('Đang sửa dở');
  const warning = page.waitForEvent('dialog');

  // Không await: lệnh tải lại chỉ xong sau khi hộp cảnh báo được trả lời
  void page.evaluate(() => {
    window.location.reload();
  });
  const dialog = await warning;
  expect(dialog.type()).toBe('beforeunload');
  await dialog.dismiss();

  await expect(page.getByLabel('Tên hợp đồng')).toHaveValue('Đang sửa dở');
});

test('đang sửa dở mà bấm Back thì được hỏi lại', async ({ page }) => {
  await editNewest(page);
  const editUrl = page.url();
  await page.getByLabel('Tên hợp đồng').fill('Đang sửa dở');

  await page.evaluate(() => {
    window.history.back();
  });
  await page.getByRole('button', { name: 'Ở lại' }).click();

  await expect(page).toHaveURL(editUrl);
  await expect(page.getByLabel('Tên hợp đồng')).toHaveValue('Đang sửa dở');

  await page.evaluate(() => {
    window.history.back();
  });
  await page.getByRole('button', { name: 'Rời trang' }).click();

  await expect(heading(page, NEWEST)).toBeVisible();
});

test('admin duyệt được hợp đồng, tải lại vẫn là đã duyệt', async ({ page }) => {
  await login(page);
  await page.goto(`/contracts/contract-64`);
  await page.getByRole('button', { name: 'Duyệt', exact: true }).click();
  await page.getByRole('button', { name: 'Duyệt hợp đồng' }).click();
  await expect(page.getByText('Đã duyệt hợp đồng')).toBeVisible();

  await page.reload();

  await expect(heading(page, NEWEST)).toBeVisible();
  await expect(page.getByRole('button', { name: 'Duyệt', exact: true })).toHaveCount(0);
});

test('sales sửa được nhưng không thấy nút Duyệt và Huỷ', async ({ page }) => {
  await login(page, 'sales');
  await page.goto('/contracts/contract-64');

  await expect(page.getByRole('link', { name: 'Sửa' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Duyệt', exact: true })).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Huỷ hợp đồng' })).toHaveCount(0);
});

test('tải file lên, lưu, tải lại trang rồi tải file về đúng nội dung', async ({ page }) => {
  const content = '%PDF-1.4 noi dung that';
  await login(page);
  await page.goto('/contracts/contract-64/edit');
  await page.getByRole('button', { name: /Tài liệu/ }).click();
  await page.getByLabel('File hợp đồng').setInputFiles({
    name: 'ban-ky.pdf',
    mimeType: 'application/pdf',
    buffer: Buffer.from(content),
  });
  await expect(page.getByRole('button', { name: 'Tải xuống ban-ky.pdf' })).toBeVisible();
  await page.getByRole('button', { name: 'Lưu' }).click();
  await expect(page.getByText('Đã cập nhật hợp đồng')).toBeVisible();

  await page.reload();
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Tải xuống ban-ky.pdf' }).click();

  const file = await download;
  expect(file.suggestedFilename()).toBe('ban-ky.pdf');
  expect(await readFile(await file.path(), 'utf8')).toBe(content);
});

test('xuất danh sách ra file Excel', async ({ page }) => {
  await login(page);
  const download = page.waitForEvent('download');

  await page.getByRole('button', { name: 'Xuất Excel' }).click();

  const file = await download;
  expect(file.suggestedFilename()).toMatch(/^hop-dong-\d{4}-\d{2}-\d{2}\.xlsx$/);
  // File .xlsx là một gói zip
  expect((await readFile(await file.path())).subarray(0, 2).toString()).toBe('PK');
});
