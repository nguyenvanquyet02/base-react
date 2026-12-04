import i18n from 'i18next';

import { ERROR_CODE, toAppError } from './errors';

/** Thông báo hiển thị cho người dùng. Lỗi nghiệp vụ dùng message do server trả về. */
export function getErrorMessage(error: unknown): string {
  const appError = toAppError(error);

  if (appError.code === ERROR_CODE.timeout) return i18n.t('errors:timeout');
  if (appError.code === ERROR_CODE.network) return i18n.t('errors:network');
  if (appError.code === ERROR_CODE.unknown) return i18n.t('errors:unknown');
  if (appError.status === 403) return i18n.t('errors:forbidden');
  if (appError.status >= 500) return i18n.t('errors:server');
  return appError.message;
}
