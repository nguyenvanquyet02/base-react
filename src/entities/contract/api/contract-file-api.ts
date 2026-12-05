import { type ApiSchemas, request } from '@/shared/api';

import { toContractFile } from '../model/mapper';
import type { ContractFile } from '../model/types';

/** File lớn trên mạng chậm cần lâu hơn timeout mặc định của client */
const TRANSFER_TIMEOUT_MS = 120_000;

export const contractFileApi = {
  upload: async (file: File): Promise<ContractFile> => {
    const data = new FormData();
    data.append('file', file);
    const dto = await request<ApiSchemas['ContractFile']>({
      method: 'POST',
      url: '/contract-files',
      data,
      timeout: TRANSFER_TIMEOUT_MS,
    });
    return toContractFile(dto);
  },

  // Đi qua request (không dùng link trực tiếp) vì API đòi access token trong header
  download: (id: string) =>
    request<Blob>({
      url: `/contract-files/${encodeURIComponent(id)}`,
      responseType: 'blob',
      timeout: TRANSFER_TIMEOUT_MS,
    }),
};
