import { type AnyHandler, http, HttpResponse } from 'msw';

import type { ApiSchemas } from '@/shared/api';

import { userTable } from '../db/users';
import { queryUsers } from '../lib/list-query';
import { requireAccount } from '../lib/require-account';
import { apiPath, errorResponse, networkDelay } from '../lib/respond';
import { rejectInvalidUser } from '../lib/validate-user';

const userNotFound = (request: Request) =>
  errorResponse(request, {
    status: 404,
    code: 'USER_NOT_FOUND',
    message: { vi: 'Không tìm thấy người dùng', en: 'User not found' },
  });

/** Thứ tự kiểm tra như backend thật: 401 → 403 → 404 → 422. */
export const userHandlers: AnyHandler[] = [
  http.get(apiPath('/users'), async ({ request }) => {
    await networkDelay();
    const { denied } = requireAccount(request, 'user.read');
    return (
      denied ?? HttpResponse.json(queryUsers(userTable.all(), new URL(request.url).searchParams))
    );
  }),

  http.post(apiPath('/users'), async ({ request }) => {
    await networkDelay();
    const { denied } = requireAccount(request, 'user.create');
    if (denied) return denied;
    const input = (await request.json()) as ApiSchemas['UserInput'];
    return (
      rejectInvalidUser(request, input) ??
      HttpResponse.json(userTable.insert(input), { status: 201 })
    );
  }),

  http.get<{ id: string }>(apiPath('/users/:id'), async ({ request, params }) => {
    await networkDelay();
    const { denied } = requireAccount(request, 'user.read');
    if (denied) return denied;
    const user = userTable.find(params.id);
    return user ? HttpResponse.json(user) : userNotFound(request);
  }),

  http.patch<{ id: string }>(apiPath('/users/:id'), async ({ request, params }) => {
    await networkDelay();
    const { denied } = requireAccount(request, 'user.update');
    if (denied) return denied;
    if (!userTable.find(params.id)) return userNotFound(request);
    const patch = (await request.json()) as ApiSchemas['UserPatch'];
    return (
      rejectInvalidUser(request, patch, params.id) ??
      HttpResponse.json(userTable.update(params.id, patch))
    );
  }),

  http.delete<{ id: string }>(apiPath('/users/:id'), async ({ request, params }) => {
    await networkDelay();
    const { denied } = requireAccount(request, 'user.delete');
    if (denied) return denied;
    return userTable.remove(params.id)
      ? new HttpResponse(null, { status: 204 })
      : userNotFound(request);
  }),
];
