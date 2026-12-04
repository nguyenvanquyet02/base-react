import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { RouterProvider } from '@tanstack/react-router';

import { AppProviders } from '@/app/providers/app-providers';
import { queryClient } from '@/app/providers/query-client';
import { resources } from '@/app/providers/resources';
import { createAppRouter } from '@/app/providers/router';

import { env } from '@/shared/config';
import { initI18n } from '@/shared/i18n';

import { SessionGate } from './layouts/session-gate';
import { setupApiClient } from './setup/setup-api-client';
import { setupAuthSync } from './setup/setup-auth-sync';

import './styles/globals.css';

async function enableMocking(): Promise<void> {
  // Điều kiện import.meta.env.DEV giúp Vite loại toàn bộ mock khỏi bản production
  if (!import.meta.env.DEV || !env.ENABLE_MOCKS) return;
  const { startMockWorker } = await import('@mocks/browser');
  await startMockWorker();
}

async function bootstrap(): Promise<void> {
  const container = document.getElementById('root');
  if (!container) throw new Error('Missing #root element in index.html');

  initI18n(resources);
  document.title = env.APP_NAME;
  await enableMocking();

  const router = createAppRouter({ queryClient });
  setupApiClient({ queryClient, router });
  setupAuthSync({ queryClient, router });

  createRoot(container).render(
    <StrictMode>
      <AppProviders queryClient={queryClient}>
        <SessionGate>
          <RouterProvider router={router} />
        </SessionGate>
      </AppProviders>
    </StrictMode>,
  );
}

void bootstrap();
