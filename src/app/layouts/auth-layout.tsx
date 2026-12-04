import { Outlet } from '@tanstack/react-router';

import { LanguageSwitcher } from '@/features/language-switcher';
import { ThemeSwitcher } from '@/features/theme-switcher';

/** Khung của khu vực chưa đăng nhập. */
export function AuthLayout() {
  return (
    <main className="relative flex min-h-svh flex-col items-center justify-center gap-6 bg-muted p-4">
      <div className="absolute top-3 right-3 flex gap-1">
        <LanguageSwitcher />
        <ThemeSwitcher />
      </div>
      <Outlet />
    </main>
  );
}
