import { type ApiSchemas, type Paginated, request } from '@/shared/api';

import { toContract, toContractInput, toDraftError } from '../model/mapper';
import type { Contract, ContractDraft, ContractListParams } from '../model/types';

type RequestOptions = { signal?: AbortSignal };

const contractUrl = (id: string) => `/contracts/${encodeURIComponent(id)}`;

const toOne = async (response: Promise<ApiSchemas['Contract']>): Promise<Contract> =>
  toContract(await response);

const toSaved = (response: Promise<ApiSchemas['Contract']>) =>
  toOne(response).catch((error: unknown) => {
    throw toDraftError(error);
  });

export const contractApi = {
  getList: async (
    params: ContractListParams,
    { signal }: RequestOptions = {},
  ): Promise<Paginated<Contract>> => {
    const dto = await request<ApiSchemas['ContractListResponse']>({
      url: '/contracts',
      params,
      ...(signal ? { signal } : {}),
    });
    return { data: dto.data.map(toContract), meta: dto.meta };
  },

  getById: (id: string, { signal }: RequestOptions = {}) =>
    toOne(request({ url: contractUrl(id), ...(signal ? { signal } : {}) })),

  create: (draft: ContractDraft) =>
    toSaved(request({ method: 'POST', url: '/contracts', data: toContractInput(draft) })),

  update: (id: string, draft: ContractDraft) =>
    toSaved(request({ method: 'PATCH', url: contractUrl(id), data: toContractInput(draft) })),

  approve: (id: string) => toOne(request({ method: 'POST', url: `${contractUrl(id)}/approve` })),

  cancel: (id: string, reason: string) =>
    toOne(
      request({
        method: 'POST',
        url: `${contractUrl(id)}/cancel`,
        data: { reason } satisfies ApiSchemas['ContractCancelRequest'],
      }),
    ),
};
