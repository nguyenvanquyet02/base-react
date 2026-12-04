import { type ApiSchemas, type Paginated, request, type RequestConfig } from '@/shared/api';

import { toUser, toUserError, toUserInput, toUserPatch } from '../model/mapper';
import type { User, UserDraft, UserListParams } from '../model/types';

type RequestOptions = { signal?: AbortSignal };

const userUrl = (id: string) => `/users/${encodeURIComponent(id)}`;

async function save(config: RequestConfig): Promise<User> {
  try {
    return toUser(await request<ApiSchemas['User']>(config));
  } catch (error) {
    throw toUserError(error);
  }
}

export const userApi = {
  getList: async (
    params: UserListParams,
    { signal }: RequestOptions = {},
  ): Promise<Paginated<User>> => {
    const dto = await request<ApiSchemas['UserListResponse']>({
      url: '/users',
      params,
      ...(signal ? { signal } : {}),
    });
    return { data: dto.data.map(toUser), meta: dto.meta };
  },

  getById: async (id: string, { signal }: RequestOptions = {}): Promise<User> =>
    toUser(await request<ApiSchemas['User']>({ url: userUrl(id), ...(signal ? { signal } : {}) })),

  create: (draft: UserDraft): Promise<User> =>
    save({ method: 'POST', url: '/users', data: toUserInput(draft) }),

  update: (id: string, changes: Partial<UserDraft>): Promise<User> =>
    save({ method: 'PATCH', url: userUrl(id), data: toUserPatch(changes) }),

  remove: (id: string): Promise<void> => request({ method: 'DELETE', url: userUrl(id) }),
};
