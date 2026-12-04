import { isAxiosError } from 'axios';
import * as z from 'zod';

/** Mã lỗi do frontend tự gán; mã từ server được giữ nguyên. */
export const ERROR_CODE = {
  network: 'NETWORK_ERROR',
  timeout: 'TIMEOUT',
  sessionEnded: 'SESSION_ENDED',
  unknown: 'UNKNOWN',
} as const;

export type FieldErrors = Record<string, string>;

type AppErrorInit = {
  /** HTTP status; 0 nếu không nhận được response. */
  status: number;
  code: string;
  message: string;
  fieldErrors?: FieldErrors | undefined;
};

export class AppError extends Error {
  override readonly name = 'AppError';
  readonly status: number;
  readonly code: string;
  readonly fieldErrors: FieldErrors | undefined;

  constructor({ status, code, message, fieldErrors }: AppErrorInit) {
    super(message);
    this.status = status;
    this.code = code;
    this.fieldErrors = fieldErrors;
  }
}

export function isAppError(error: unknown): error is AppError {
  return error instanceof AppError;
}

const errorBodySchema = z.object({
  code: z.string().optional(),
  message: z.string().optional(),
  fieldErrors: z.record(z.string(), z.string()).optional(),
});

/**
 * Chuẩn hoá mọi lỗi về AppError. Cố ý không giữ lại lỗi gốc của axios: nó chứa request config
 * (gồm header Authorization) và dễ bị đẩy lên log/monitoring.
 */
export function toAppError(error: unknown): AppError {
  if (isAppError(error)) return error;

  if (isAxiosError(error)) {
    const { response } = error;
    if (!response) {
      const timedOut = error.code === 'ECONNABORTED' || error.code === 'ETIMEDOUT';
      return new AppError({
        status: 0,
        code: timedOut ? ERROR_CODE.timeout : ERROR_CODE.network,
        message: error.message,
      });
    }
    const body = errorBodySchema.safeParse(response.data).data ?? {};
    return new AppError({
      status: response.status,
      code: body.code ?? `HTTP_${response.status}`,
      message: body.message ?? error.message,
      fieldErrors: body.fieldErrors,
    });
  }

  return new AppError({
    status: 0,
    code: ERROR_CODE.unknown,
    message: error instanceof Error ? error.message : String(error),
  });
}
