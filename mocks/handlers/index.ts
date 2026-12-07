import type { AnyHandler } from 'msw';

import { authHandlers } from './auth';
import { contractFileHandlers } from './contract-files';
import { contractHandlers } from './contracts';

/** Gom handler của từng nhóm API. Hợp đồng: openapi/openapi.yaml */
export const handlers: AnyHandler[] = [
  ...authHandlers,
  ...contractHandlers,
  ...contractFileHandlers,
];
