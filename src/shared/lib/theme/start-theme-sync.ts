import { applyTheme, DARK_SCHEME_QUERY, readStoredTheme, THEME_STORAGE_KEY } from './theme';
import { useThemeStore } from './theme-store';

/**
 * Giữ giao diện đúng khi hệ điều hành đổi sáng/tối và khi tab khác đổi theme.
 * Trả về hàm huỷ đăng ký.
 */
export function startThemeSync(): () => void {
  const reload = () => {
    const theme = readStoredTheme();
    applyTheme(theme);
    useThemeStore.setState({ theme });
  };

  const onStorage = (event: StorageEvent) => {
    // key === null: tab khác gọi localStorage.clear()
    if (event.key === null || event.key === THEME_STORAGE_KEY) reload();
  };

  const systemScheme = matchMedia(DARK_SCHEME_QUERY);
  systemScheme.addEventListener('change', reload);
  window.addEventListener('storage', onStorage);
  reload();

  return () => {
    systemScheme.removeEventListener('change', reload);
    window.removeEventListener('storage', onStorage);
  };
}
