/// <reference types="vitest/config" />
import { rmSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath, URL } from 'node:url';
import tailwindcss from '@tailwindcss/vite';
import { tanstackRouter } from '@tanstack/router-plugin/vite';
import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv, type Plugin } from 'vite';

const fromRoot = (path: string) => fileURLToPath(new URL(path, import.meta.url));

/** File service worker của MSW nằm trong public/ để dùng khi dev; không đưa lên production. */
function removeMockWorker(): Plugin {
  let outDir = '';
  return {
    name: 'remove-mock-worker',
    apply: 'build',
    configResolved(config) {
      outDir = resolve(config.root, config.build.outDir);
    },
    closeBundle() {
      rmSync(resolve(outDir, 'mockServiceWorker.js'), { force: true });
    },
  };
}

export default defineConfig(({ mode }) => {
  // Backend thật khi tắt mock: đặt VITE_PROXY_TARGET trong .env.local để tránh CORS khi dev
  const proxyTarget = loadEnv(mode, fromRoot('.'), 'VITE_').VITE_PROXY_TARGET;

  return {
    plugins: [
      // Phải đứng trước plugin react
      tanstackRouter({
        target: 'react',
        autoCodeSplitting: true,
        routesDirectory: './src/app/routes',
        generatedRouteTree: './src/app/routeTree.gen.ts',
      }),
      react(),
      tailwindcss(),
      // Bản build cho E2E (`--mode e2e`) chạy với backend giả nên cần giữ service worker
      ...(mode === 'e2e' ? [] : [removeMockWorker()]),
    ],
    resolve: {
      alias: {
        '@': fromRoot('./src'),
        '@mocks': fromRoot('./mocks'),
      },
    },
    build: {
      // Slice export qua index.ts (barrel). Không có tuỳ chọn này, trang nào có bản dịch được
      // app import tĩnh sẽ bị gộp hết vào chunk chính. Đi cùng `sideEffects` trong package.json.
      rolldownOptions: { experimental: { lazyBarrel: true } },
    },
    server: {
      port: 5173,
      strictPort: true,
      ...(proxyTarget ? { proxy: { '/api': { target: proxyTarget, changeOrigin: true } } } : {}),
    },
    test: {
      environment: 'jsdom',
      testTimeout: 20_000,
      setupFiles: ['./tests/setup.ts'],
      include: ['src/**/*.test.{ts,tsx}', 'mocks/**/*.test.ts', 'tests/**/*.test.{ts,tsx}'],
      restoreMocks: true,
      unstubGlobals: true,
      coverage: {
        provider: 'v8',
        include: ['src/**/*.{ts,tsx}'],
        exclude: [
          'src/**/*.test.{ts,tsx}',
          'src/**/*.d.ts',
          'src/app/main.tsx',
          'src/app/routeTree.gen.ts',
          'src/shared/api/generated/**',
          'src/shared/ui/*.tsx',
        ],
        reporter: ['text-summary', 'html', 'cobertura'],
      },
    },
  };
});
