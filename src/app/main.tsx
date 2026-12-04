import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { RouterProvider } from '@tanstack/react-router';

import { AppProviders } from '@/app/providers/app-providers';
import { queryClient } from '@/app/providers/query-client';
import { resources } from '@/app/providers/resources';
import { createAppRouter } from '@/app/providers/router';

import { env } from '@/shared/config';
import { initI18n } from '@/shared/i18n';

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

  createRoot(container).render(
    <StrictMode>
      <AppProviders queryClient={queryClient}>
        <RouterProvider router={createAppRouter({ queryClient })} />
      </AppProviders>
    </StrictMode>,
  );
}

void bootstrap();
