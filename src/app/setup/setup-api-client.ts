import { sessionApi } from '@/entities/session';

import { setupApiAuth } from '@/shared/api';

import { createSessionEndHandler, type SessionEndDependencies } from './handle-session-end';

/** Nối các hành động auth cụ thể vào interceptor của shared/api (docs/PLAN.md mục 5.2). */
export function setupApiClient(dependencies: SessionEndDependencies): void {
  const endSession = createSessionEndHandler(dependencies);

  setupApiAuth({
    refresh: sessionApi.refresh,
    onSessionExpired: () => void endSession('expired'),
  });
}
