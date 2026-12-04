import { createFileRoute } from '@tanstack/react-router';

import { AppLayout } from '../layouts/app-layout';
import { requireSession } from '../setup/route-guards';

export const Route = createFileRoute('/_app')({
  beforeLoad: async (args) => {
    await requireSession(args);
  },
  component: AppLayout,
});
