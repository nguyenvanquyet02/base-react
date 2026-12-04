import { AppError, ERROR_CODE, toAppError } from '../errors';

/** Server khẳng định phiên không còn hợp lệ. Lỗi mạng, timeout, 5xx KHÔNG thuộc nhóm này. */
export function isAuthRejected(error: unknown): boolean {
  const { status } = toAppError(error);
  return status === 401 || status === 403;
}

export function createSessionEndedError(): AppError {
  return new AppError({ status: 401, code: ERROR_CODE.sessionEnded, message: 'Session ended' });
}
