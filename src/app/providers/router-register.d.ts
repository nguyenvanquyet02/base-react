import '@tanstack/react-router';

import type { RequiredPermission } from '@/entities/session';

import type { AppRouter } from './router';

declare module '@tanstack/react-router' {
  // Module augmentation bắt buộc dùng interface
  /* eslint-disable @typescript-eslint/consistent-type-definitions */
  interface Register {
    router: AppRouter;
  }
  interface StaticDataRouteOption {
    /** Tiêu đề trên breadcrumb; là hàm để theo đúng ngôn ngữ hiện tại */
    title?: () => string;
    /** Quyền cần có để vào route (kiểm tra ở guard của layout _app) */
    permission?: RequiredPermission;
  }
}
