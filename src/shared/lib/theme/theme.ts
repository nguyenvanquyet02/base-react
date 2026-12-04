export const THEMES = ['light', 'dark', 'system'] as const;
export type Theme = (typeof THEMES)[number];

/** Giá trị lưu dạng chuỗi thuần: inline script trong index.html đọc trực tiếp key này. */
export const THEME_STORAGE_KEY = 'theme';
export const DARK_SCHEME_QUERY = '(prefers-color-scheme: dark)';

export function isTheme(value: unknown): value is Theme {
  return THEMES.some((theme) => theme === value);
}

export function readStoredTheme(): Theme {
  const stored = localStorage.getItem(THEME_STORAGE_KEY);
  return isTheme(stored) ? stored : 'system';
}

/** Gắn class `.dark` lên <html>. Logic phải khớp với inline script trong index.html. */
export function applyTheme(theme: Theme): void {
  const isDark = theme === 'dark' || (theme === 'system' && matchMedia(DARK_SCHEME_QUERY).matches);
  document.documentElement.classList.toggle('dark', isDark);
}
