import { delay, HttpResponse } from 'msw';

import type { ApiSchemas } from '@/shared/api';
import { env } from '@/shared/config';

export const apiPath = (path: string) => `${env.API_URL}${path}`;

type LocalizedText = { vi: string; en: string };

export function localize(request: Request, text: LocalizedText): string {
  return request.headers.get('accept-language') === 'en' ? text.en : text.vi;
}

type MockErrorInit = {
  status: number;
  code: string;
  message: LocalizedText;
  fieldErrors?: Record<string, LocalizedText>;
};

export function errorResponse(request: Request, init: MockErrorInit) {
  const body: ApiSchemas['ErrorResponse'] = {
    code: init.code,
    message: localize(request, init.message),
    ...(init.fieldErrors
      ? {
          fieldErrors: Object.fromEntries(
            Object.entries(init.fieldErrors).map(([field, text]) => [
              field,
              localize(request, text),
            ]),
          ),
        }
      : {}),
  };
  return HttpResponse.json(body, { status: init.status });
}

/** Độ trễ giống mạng thật trên trình duyệt (gần như bằng 0 khi chạy test). */
export const networkDelay = () => delay();
