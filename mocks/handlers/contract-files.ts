import { type AnyHandler, http, HttpResponse } from 'msw';

import { contractFileTable } from '../db/contract-files';
import { readUpload } from '../lib/read-upload';
import { requireAccount } from '../lib/require-account';
import { apiPath, errorResponse, networkDelay } from '../lib/respond';
import { reject } from '../lib/validate-contract';

const ALLOWED_NAME = /\.(pdf|docx?|xlsx?|png|jpe?g)$/i;
const MAX_BYTES = 10 * 1024 * 1024;

const invalidFile = (request: Request) =>
  reject(request, {
    file: {
      vi: 'Chỉ nhận PDF, Word, Excel, PNG, JPG tối đa 10 MB',
      en: 'Only PDF, Word, Excel, PNG, JPG up to 10 MB',
    },
  });

export const contractFileHandlers: AnyHandler[] = [
  http.post(apiPath('/contract-files'), async ({ request }) => {
    await networkDelay();
    const creator = requireAccount(request, 'contract.create');
    const { denied } = creator.account ? creator : requireAccount(request, 'contract.update');
    if (denied) return denied;
    const file = await readUpload(request);
    if (!file || !ALLOWED_NAME.test(file.name)) return invalidFile(request);
    const { length } = file.bytes;
    if (length === 0 || length > MAX_BYTES) return invalidFile(request);
    return HttpResponse.json(contractFileTable.insert(file.name, file.bytes), { status: 201 });
  }),

  http.get<{ id: string }>(apiPath('/contract-files/:id'), async ({ request, params }) => {
    await networkDelay();
    const { denied } = requireAccount(request, 'contract.read');
    if (denied) return denied;
    const file = contractFileTable.content(params.id);
    if (!file) {
      return errorResponse(request, {
        status: 404,
        code: 'FILE_NOT_FOUND',
        message: { vi: 'Không tìm thấy file', en: 'File not found' },
      });
    }
    return new HttpResponse(file.bytes, {
      headers: { 'Content-Type': 'application/octet-stream' },
    });
  }),
];
