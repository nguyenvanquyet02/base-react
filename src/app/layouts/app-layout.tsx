import { Outlet } from '@tanstack/react-router';

import { AppHeader } from '@/widgets/app-header';
import { AppSidebar, useSidebarStore } from '@/widgets/app-sidebar';

import { UserMenu } from '@/features/auth';
import { LanguageSwitcher } from '@/features/language-switcher';
import { ThemeSwitcher } from '@/features/theme-switcher';

import { SidebarInset, SidebarProvider } from '@/shared/ui/sidebar';

/** Khung của khu vực đã đăng nhập. */
export function AppLayout() {
  const isOpen = useSidebarStore((state) => state.isOpen);
  const setOpen = useSidebarStore((state) => state.setOpen);

  return (
    <SidebarProvider open={isOpen} onOpenChange={setOpen}>
      <AppSidebar />
      <SidebarInset className="min-w-0">
        <AppHeader
          actions={
            <>
              <LanguageSwitcher />
              <ThemeSwitcher />
              <UserMenu />
            </>
          }
        />
        <div className="flex flex-1 flex-col gap-4 p-4 md:p-6">
          <Outlet />
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
