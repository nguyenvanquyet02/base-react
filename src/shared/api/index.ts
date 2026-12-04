export {
  authChannel,
  type AuthMessage,
  isAuthRejected,
  logoutSession,
  onLogout,
  refreshAccessToken,
  restoreSession,
  setupApiAuth,
  startProactiveRefresh,
  startSession,
  syncSessionAcrossTabs,
  type TokenResponse,
  tokenStore,
} from './auth';
export { apiClient, request, type RequestConfig } from './client';
export { getErrorMessage } from './error-message';
export { AppError, ERROR_CODE, type FieldErrors, isAppError, toAppError } from './errors';
export type { ApiSchemas, PageMeta, Paginated } from './types';
