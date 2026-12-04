import type { ReactNode } from 'react';

import { Separator } from '@/shared/ui/separator';
import { SidebarTrigger } from '@/shared/ui/sidebar';

import { Breadcrumbs } from './breadcrumbs';

export function AppHeader({ actions }: { actions?: ReactNode }) {
  return (
    <header className="sticky top-0 z-10 flex h-14 shrink-0 items-center gap-2 border-b bg-background px-4">
      <SidebarTrigger />
      <Separator orientation="vertical" className="mr-1 h-5 data-vertical:self-center" />
      <Breadcrumbs />
      <div className="ml-auto flex items-center gap-1">{actions}</div>
    </header>
  );
}
