import type { ApiSchemas } from '@/shared/api';

import { normalize, paginate } from './list-utils';

type Contract = ApiSchemas['Contract'];

const COMPARE = {
  signedAt: (a: Contract, b: Contract) => a.signedAt.localeCompare(b.signedAt),
  createdAt: (a: Contract, b: Contract) => a.createdAt.localeCompare(b.createdAt),
  code: (a: Contract, b: Contract) => a.code.localeCompare(b.code),
  value: (a: Contract, b: Contract) => a.value - b.value,
} as const;

const isSortField = (value: string | null): value is keyof typeof COMPARE =>
  value !== null && Object.hasOwn(COMPARE, value);

/** Lọc, sort và cắt trang giống `GET /contracts` trong openapi.yaml. */
export function queryContracts(contracts: Contract[], params: URLSearchParams) {
  const keyword = normalize(params.get('q') ?? '');
  const status = params.get('status');
  const from = params.get('signedFrom');
  const to = params.get('signedTo');
  const sortBy = params.get('sortBy');
  const compare = COMPARE[isSortField(sortBy) ? sortBy : 'signedAt'];
  // Mặc định: ký gần nhất trước; đã chọn cột mà không nói chiều thì tăng dần
  const direction = (params.get('sortOrder') ?? (sortBy ? 'asc' : 'desc')) === 'desc' ? -1 : 1;

  const matched = contracts
    .filter((item) => !status || item.status === status)
    // Ngày dạng YYYY-MM-DD so được bằng chuỗi, không qua Date nên không lệch múi giờ
    .filter((item) => (!from || item.signedAt >= from) && (!to || item.signedAt <= to))
    .filter((item) => normalize(`${item.code} ${item.title} ${item.partnerName}`).includes(keyword))
    .toSorted((a, b) => direction * compare(a, b));

  return paginate(matched, params) satisfies ApiSchemas['ContractListResponse'];
}
