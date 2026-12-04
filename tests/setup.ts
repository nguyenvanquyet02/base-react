import '@testing-library/jest-dom/vitest';

import { cleanup, configure } from '@testing-library/react';
import { afterAll, afterEach, beforeAll } from 'vitest';

import { resources } from '@/app/providers/resources';

import { changeLanguage, DEFAULT_LANGUAGE, initI18n } from '@/shared/i18n';

import { server } from '@mocks/node';

import { installDomPolyfills } from './dom-polyfills';
import { resetMatchMedia } from './match-media';

// Test tích hợp render cả ứng dụng; khi chạy song song, mặc định 1 giây của findBy* quá ngắn
configure({ asyncUtilTimeout: 5000 });
installDomPolyfills();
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
  sessionStorage.clear();
  resetMatchMedia();
  document.documentElement.className = '';
});

afterAll(() => {
  server.close();
});
