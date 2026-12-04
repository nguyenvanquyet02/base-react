import { Link, useLocation } from '@tanstack/react-router';
import { ShieldCheckIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { usePermissionCheck } from '@/entities/session';

import { env, ROUTES } from '@/shared/config';
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  useSidebar,
} from '@/shared/ui/sidebar';

import { NAVIGATION } from '../config/navigation';

function isActivePath(pathname: string, target: string): boolean {
  if (target === ROUTES.home) return pathname === target;
  return pathname === target || pathname.startsWith(`${target}/`);
}

export function AppSidebar() {
  const { t } = useTranslation('navigation');
  const pathname = useLocation({ select: (location) => location.pathname });
  const { setOpenMobile } = useSidebar();
  const can = usePermissionCheck();
  const items = NAVIGATION.filter((item) => !item.permission || can(item.permission));

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader>
        <div className="flex h-8 items-center gap-2 overflow-hidden px-2 font-heading font-semibold">
          <ShieldCheckIcon className="size-4 shrink-0" />
          <span className="truncate group-data-[collapsible=icon]:hidden">{env.APP_NAME}</span>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>{t('groupLabel')}</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {items.map((item) => (
                <SidebarMenuItem key={item.to}>
                  <SidebarMenuButton
                    asChild
                    isActive={isActivePath(pathname, item.to)}
                    tooltip={item.label()}
                  >
                    <Link
                      to={item.to}
                      onClick={() => {
                        setOpenMobile(false);
                      }}
                    >
                      <item.icon />
                      <span>{item.label()}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarRail />
    </Sidebar>
  );
}
