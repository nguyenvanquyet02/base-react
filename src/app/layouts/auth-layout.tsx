import { Outlet } from '@tanstack/react-router';

/** Khung của khu vực chưa đăng nhập. */
export function AuthLayout() {
  return (
    <main className="flex min-h-svh flex-col items-center justify-center gap-6 bg-muted p-4">
      <Outlet />
    </main>
  );
}
