import { sessionQueries } from '@/entities/session';

import {
  onLogout,
  refreshAccessToken,
  startProactiveRefresh,
  syncSessionAcrossTabs,
} from '@/shared/api';

import { createSessionEndHandler, type SessionEndDependencies } from './handle-session-end';

/** Phản ứng với đăng xuất, đồng bộ giữa các tab và refresh chủ động. */
export function setupAuthSync(dependencies: SessionEndDependencies): () => void {
  const { queryClient } = dependencies;
  const endSession = createSessionEndHandler(dependencies);

  const stops = [
    onLogout(() => void endSession('logout')),
    syncSessionAcrossTabs({
      onRemoteLogout: () => void endSession('remote'),
      onRemoteLogin: (userId) => {
        // Tài khoản khác (hoặc tab này đang chưa đăng nhập): nạp lại để không lẫn dữ liệu
        if (queryClient.getQueryData(sessionQueries.me().queryKey)?.id !== userId) {
          window.location.reload();
        }
      },
    }),
    startProactiveRefresh({ refresh: refreshAccessToken }),
  ];

  return () => {
    for (const stop of stops) stop();
  };
}
