import type { LinkProps } from '@tanstack/react-router';
import i18n from 'i18next';
import { FileTextIcon, type LucideIcon, PaletteIcon } from 'lucide-react';

import type { RequiredPermission } from '@/entities/session';

import { isDevBuild, ROUTES } from '@/shared/config';

export type NavigationItem = {
  to: NonNullable<LinkProps['to']>;
  /** Hàm để lấy đúng ngôn ngữ tại thời điểm render */
  label: () => string;
  icon: LucideIcon;
  /** Mục chỉ hiện khi tài khoản có đủ quyền; nên khớp với staticData của route */
  permission?: RequiredPermission;
};

/** Menu của sidebar. Thêm trang mới thì khai báo ở đây. */
export const NAVIGATION: readonly NavigationItem[] = [
  {
    to: ROUTES.contracts,
    label: () => i18n.t('navigation:contracts'),
    icon: FileTextIcon,
    permission: 'contract.read',
  },
  // Chỉ dành cho đội phát triển, khớp với beforeLoad của route
  ...(isDevBuild
    ? [
        {
          to: ROUTES.designSystem,
          label: () => i18n.t('navigation:designSystem'),
          icon: PaletteIcon,
        },
      ]
    : []),
];
