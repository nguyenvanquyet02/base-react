import '@testing-library/jest-dom/vitest';

import { cleanup } from '@testing-library/react';
import { afterAll, afterEach, beforeAll } from 'vitest';

import { resources } from '@/app/providers/resources';

import { changeLanguage, DEFAULT_LANGUAGE, initI18n } from '@/shared/i18n';

import { server } from '@mocks/node';

initI18n(resources);

beforeAll(() => {
  // Test gọi API chưa mock là test sai
  server.listen({ onUnhandledFrame: 'error' });
});

afterEach(async () => {
  cleanup();
  server.resetHandlers();
  await changeLanguage(DEFAULT_LANGUAGE);
  localStorage.clear();
});

afterAll(() => {
  server.close();
});
