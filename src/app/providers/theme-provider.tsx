import { type ReactNode, useEffect } from 'react';

import { startThemeSync, useThemeStore } from '@/shared/lib/theme';
import { Toaster } from '@/shared/ui/sonner';

export function ThemeProvider({ children }: { children: ReactNode }) {
  const theme = useThemeStore((state) => state.theme);

  useEffect(() => startThemeSync(), []);

  return (
    <>
      {children}
      <Toaster theme={theme} richColors closeButton position="top-right" />
    </>
  );
}
