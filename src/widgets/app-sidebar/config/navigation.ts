import type { LinkProps } from '@tanstack/react-router';
import i18n from 'i18next';
import { LayoutDashboardIcon, type LucideIcon } from 'lucide-react';

import { ROUTES } from '@/shared/config';

export type NavigationItem = {
  to: NonNullable<LinkProps['to']>;
  /** Hàm để lấy đúng ngôn ngữ tại thời điểm render */
  label: () => string;
  icon: LucideIcon;
};

/** Menu của sidebar. Thêm trang mới thì khai báo ở đây. */
export const NAVIGATION: readonly NavigationItem[] = [
  { to: ROUTES.home, label: () => i18n.t('navigation:dashboard'), icon: LayoutDashboardIcon },
];
