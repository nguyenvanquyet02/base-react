import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { ThemeSwitcher } from '@/features/theme-switcher';

import { startThemeSync, THEME_STORAGE_KEY, THEMES, useThemeStore } from '@/shared/lib/theme';

import indexHtml from '../index.html?raw';
import { setSystemDark } from './match-media';

const isDark = () => document.documentElement.classList.contains('dark');

describe('theme', () => {
  let stop: () => void;

  beforeEach(() => {
    stop = startThemeSync();
  });

  afterEach(() => {
    stop();
  });

  it('lưu lựa chọn và gắn class .dark', () => {
    useThemeStore.getState().setTheme('dark');

    expect(isDark()).toBe(true);
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark');
  });

  it('chế độ system đổi theo hệ điều hành, chế độ cố định thì không', () => {
    setSystemDark(true);
    expect(isDark()).toBe(true);

    useThemeStore.getState().setTheme('light');
    setSystemDark(false);
    setSystemDark(true);
    expect(isDark()).toBe(false);
  });

  it('đồng bộ khi tab khác đổi theme', () => {
    localStorage.setItem(THEME_STORAGE_KEY, 'dark');
    window.dispatchEvent(new StorageEvent('storage', { key: THEME_STORAGE_KEY }));

    expect(useThemeStore.getState().theme).toBe('dark');
    expect(isDark()).toBe(true);
  });

  it('người dùng đổi theme từ menu', async () => {
    const user = userEvent.setup();
    render(<ThemeSwitcher />);

    await user.click(screen.getByRole('button', { name: 'Đổi giao diện' }));
    await user.click(screen.getByRole('menuitemradio', { name: 'Tối' }));

    expect(isDark()).toBe(true);
  });
});

describe('inline script chống nháy màu trong index.html', () => {
  const source = /<script>([\s\S]*?)<\/script>/.exec(indexHtml)?.[1] ?? '';
  // Chạy đúng đoạn script sẽ chạy trên trình duyệt
  // eslint-disable-next-line @typescript-eslint/no-implied-eval
  const runInlineScript = new Function(source) as () => void;

  const cases = [null, ...THEMES, 'gia-tri-la'].flatMap((stored) =>
    [true, false].map((systemDark) => ({ stored, systemDark })),
  );

  it.each(cases)('cho kết quả giống ứng dụng: %o', ({ stored, systemDark }) => {
    setSystemDark(systemDark);
    if (stored) localStorage.setItem(THEME_STORAGE_KEY, stored);

    runInlineScript();
    const fromInlineScript = isDark();

    startThemeSync()();
    expect(isDark()).toBe(fromInlineScript);
  });
});
