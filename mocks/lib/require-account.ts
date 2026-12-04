import type { ApiSchemas } from '@/shared/api';

import { accountFromRequest } from '../db/auth-session';
import { errorResponse } from './respond';

/** Trả về tài khoản, hoặc response 401/403 giống backend thật. */
export function requireAccount(request: Request, permission?: ApiSchemas['Permission']) {
  const account = accountFromRequest(request);
  if (!account) {
    return {
      denied: errorResponse(request, {
        status: 401,
        code: 'UNAUTHENTICATED',
        message: { vi: 'Chưa đăng nhập', en: 'Not signed in' },
      }),
    };
  }
  if (permission && !account.permissions.includes(permission)) {
    return {
      denied: errorResponse(request, {
        status: 403,
        code: 'FORBIDDEN',
        message: { vi: 'Không có quyền', en: 'Forbidden' },
      }),
    };
  }
  return { account };
}
