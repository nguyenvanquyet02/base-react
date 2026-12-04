import type { AnyHandler } from 'msw';

import { authHandlers } from './auth';
import { userHandlers } from './users';

/** Gom handler của từng nhóm API. Hợp đồng: openapi/openapi.yaml */
export const handlers: AnyHandler[] = [...authHandlers, ...userHandlers];
