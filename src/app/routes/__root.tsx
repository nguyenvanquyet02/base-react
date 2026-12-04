import { createRootRouteWithContext, Outlet } from '@tanstack/react-router';
import { TanStackRouterDevtools } from '@tanstack/react-router-devtools';

import type { RouterContext } from '../providers/router-context';

export const Route = createRootRouteWithContext<RouterContext>()({
  component: RootComponent,
});

function RootComponent() {
  return (
    <>
      <Outlet />
      {/* Bản production tự loại bỏ devtools. Đặt bên trái để không che phân trang của bảng */}
      <TanStackRouterDevtools position="bottom-left" />
    </>
  );
}
