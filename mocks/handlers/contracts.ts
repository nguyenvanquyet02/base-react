import { type AnyHandler, http, HttpResponse } from 'msw';

import type { ApiSchemas } from '@/shared/api';

import { contractTable } from '../db/contracts';
import { queryContracts } from '../lib/query-contracts';
import { requireAccount } from '../lib/require-account';
import { apiPath, errorResponse, networkDelay } from '../lib/respond';
import { rejectInvalidContract, rejectInvalidReason } from '../lib/validate-contract';

const notFound = (request: Request) =>
  errorResponse(request, {
    status: 404,
    code: 'CONTRACT_NOT_FOUND',
    message: { vi: 'Không tìm thấy hợp đồng', en: 'Contract not found' },
  });

const invalidState = (request: Request) =>
  errorResponse(request, {
    status: 409,
    code: 'CONTRACT_INVALID_STATE',
    message: {
      vi: 'Trạng thái hợp đồng đã thay đổi, không thực hiện được',
      en: 'The contract status has changed, the action is not possible',
    },
  });

type Gate = {
  permission: ApiSchemas['Permission'];
  allowed: readonly ApiSchemas['ContractStatus'][];
};

/** Quyền, tồn tại rồi tới trạng thái: dùng chung cho sửa, duyệt và huỷ. */
function openContract(request: Request, id: string, { permission, allowed }: Gate) {
  const { account, denied } = requireAccount(request, permission);
  if (!account) return { denied };
  const contract = contractTable.find(id);
  if (!contract) return { denied: notFound(request) };
  if (!allowed.includes(contract.status)) return { denied: invalidState(request) };
  return { account, contract };
}

/** Thứ tự kiểm tra như backend thật: 401 → 403 → 404 → 409 → 422. */
export const contractHandlers: AnyHandler[] = [
  http.get(apiPath('/contracts'), async ({ request }) => {
    await networkDelay();
    const { denied } = requireAccount(request, 'contract.read');
    return (
      denied ??
      HttpResponse.json(queryContracts(contractTable.all(), new URL(request.url).searchParams))
    );
  }),

  http.post(apiPath('/contracts'), async ({ request }) => {
    await networkDelay();
    const { denied } = requireAccount(request, 'contract.create');
    if (denied) return denied;
    const input = (await request.json()) as ApiSchemas['ContractInput'];
    return (
      rejectInvalidContract(request, input) ??
      HttpResponse.json(contractTable.insert(input), { status: 201 })
    );
  }),

  http.get<{ id: string }>(apiPath('/contracts/:id'), async ({ request, params }) => {
    await networkDelay();
    const { denied } = requireAccount(request, 'contract.read');
    if (denied) return denied;
    const contract = contractTable.find(params.id);
    return contract ? HttpResponse.json(contract) : notFound(request);
  }),

  http.patch<{ id: string }>(apiPath('/contracts/:id'), async ({ request, params }) => {
    await networkDelay();
    const found = openContract(request, params.id, {
      permission: 'contract.update',
      allowed: ['pending'],
    });
    if (!found.contract) return found.denied;
    const patch = (await request.json()) as ApiSchemas['ContractPatch'];
    return (
      rejectInvalidContract(request, patch, found.contract) ??
      HttpResponse.json(contractTable.update(params.id, patch))
    );
  }),

  http.post<{ id: string }>(apiPath('/contracts/:id/approve'), async ({ request, params }) => {
    await networkDelay();
    const found = openContract(request, params.id, {
      permission: 'contract.approve',
      allowed: ['pending'],
    });
    if (!found.contract) return found.denied;
    return HttpResponse.json(contractTable.approve(params.id, found.account.fullName));
  }),

  http.post<{ id: string }>(apiPath('/contracts/:id/cancel'), async ({ request, params }) => {
    await networkDelay();
    const found = openContract(request, params.id, {
      permission: 'contract.cancel',
      allowed: ['pending', 'approved'],
    });
    if (!found.contract) return found.denied;
    const { reason } = (await request.json()) as ApiSchemas['ContractCancelRequest'];
    return (
      rejectInvalidReason(request, reason) ??
      HttpResponse.json(contractTable.cancel(params.id, found.account.fullName, reason.trim()))
    );
  }),
];
