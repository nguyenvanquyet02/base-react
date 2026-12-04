import { type ApiSchemas, AppError, isAppError } from '@/shared/api';

import type { User, UserDraft } from './types';

export function toUser(dto: ApiSchemas['User']): User {
  return {
    id: dto.id,
    name: dto.fullName,
    email: dto.email,
    role: dto.role,
    status: dto.status,
    createdAt: new Date(dto.createdAt),
    updatedAt: new Date(dto.updatedAt),
  };
}

export function toUserInput(draft: UserDraft): ApiSchemas['UserInput'] {
  return { fullName: draft.name, email: draft.email, role: draft.role, status: draft.status };
}

export function toUserPatch(changes: Partial<UserDraft>): ApiSchemas['UserPatch'] {
  const { name, ...rest } = changes;
  return { ...rest, ...(name === undefined ? {} : { fullName: name }) };
}

/** Tên field trong DTO khác tên trong domain model */
const FIELD_NAMES: Readonly<Record<string, keyof UserDraft>> = { fullName: 'name' };

/** Đổi `fieldErrors` về tên field của domain, để form gắn lỗi đúng ô. */
export function toUserError(error: unknown): unknown {
  if (!isAppError(error) || !error.fieldErrors) return error;

  return new AppError({
    status: error.status,
    code: error.code,
    message: error.message,
    fieldErrors: Object.fromEntries(
      Object.entries(error.fieldErrors).map(([field, message]) => [
        FIELD_NAMES[field] ?? field,
        message,
      ]),
    ),
  });
}
