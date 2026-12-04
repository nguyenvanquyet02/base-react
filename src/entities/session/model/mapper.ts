import type { ApiSchemas } from '@/shared/api';

import type { CurrentUser } from './types';

export function toCurrentUser(dto: ApiSchemas['CurrentUser']): CurrentUser {
  return {
    id: dto.id,
    name: dto.fullName,
    email: dto.email,
    permissions: dto.permissions,
  };
}
