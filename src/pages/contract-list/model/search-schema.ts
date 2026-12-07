import * as z from 'zod';

import {
  CONTRACT_SORT_FIELDS,
  CONTRACT_STATUSES,
  type ContractListParams,
} from '@/entities/contract';

import { isoDateParam, tableSearchShape } from '@/shared/lib/url-state';

export const contractListSearchSchema = z
  .object({
    ...tableSearchShape,
    status: z.enum(CONTRACT_STATUSES).optional().catch(undefined),
    signedFrom: isoDateParam,
    signedTo: isoDateParam,
    sortBy: z.enum(CONTRACT_SORT_FIELDS).optional().catch(undefined),
  })
  // URL sửa tay có thể ngược thứ tự: đổi chỗ thay vì trả danh sách rỗng khó hiểu
  .transform((search) =>
    search.signedFrom && search.signedTo && search.signedFrom > search.signedTo
      ? { ...search, signedFrom: search.signedTo, signedTo: search.signedFrom }
      : search,
  );

export type ContractListSearch = z.output<typeof contractListSearchSchema>;

/**
 * Tham số gửi API (và làm query key). Chỉ lấy field đã khai báo: param lạ trên URL không
 * được lọt vào request hay tạo cache riêng.
 */
export function toContractListParams(search: ContractListSearch): ContractListParams {
  const { page, pageSize, q, status, signedFrom, signedTo, sortBy, sortOrder } = search;
  return { page, pageSize, q, status, signedFrom, signedTo, sortBy, sortOrder };
}
