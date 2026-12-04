import type { ApiSchemas } from '@/shared/api';

import { userTable } from '../db/users';
import { errorResponse } from './respond';

/** Trả về response 422 giống backend thật, hoặc `undefined` nếu hợp lệ. */
export function rejectInvalidUser(
  request: Request,
  input: ApiSchemas['UserPatch'],
  exceptId?: string,
) {
  const fieldErrors: Record<string, { vi: string; en: string }> = {};

  if (input.fullName !== undefined && input.fullName.trim().length < 2) {
    fieldErrors.fullName = { vi: 'Họ tên quá ngắn', en: 'Name is too short' };
  }
  if (input.email !== undefined && userTable.isEmailTaken(input.email, exceptId)) {
    fieldErrors.email = { vi: 'Email đã được sử dụng', en: 'Email is already in use' };
  }
  if (Object.keys(fieldErrors).length === 0) return undefined;

  return errorResponse(request, {
    status: 422,
    code: 'VALIDATION_ERROR',
    message: { vi: 'Dữ liệu không hợp lệ', en: 'Invalid data' },
    fieldErrors,
  });
}
