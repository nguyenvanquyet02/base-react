import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import { cn } from '@/shared/lib/utils';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/ui/card';

import { CATALOG, type CatalogId } from '../model/catalog';
import type { SectionId } from '../model/sections';

export function Section({ id, children }: { id: SectionId; children: ReactNode }) {
  const { t } = useTranslation('designSystem');

  return (
    <section id={id} aria-labelledby={`${id}-title`} className="flex scroll-mt-20 flex-col gap-3">
      <h2 id={`${id}-title`} className="font-heading text-xl font-semibold">
        {t(`sections.${id}`)}
      </h2>
      <div className="grid gap-4 xl:grid-cols-2">{children}</div>
    </section>
  );
}

type DemoProps = {
  id: CatalogId;
  /** Chiếm cả hàng, cho demo rộng như bảng hoặc form */
  wide?: boolean;
  /** Bỏ trống khi mục không chạy thử độc lập được */
  children?: ReactNode;
};

/** Một mục trong danh mục: tên, khi nào dùng, đường import và bản chạy thử. */
export function Demo({ id, wide = false, children }: DemoProps) {
  const { t } = useTranslation('designSystem');
  const { name, path } = CATALOG[id];

  return (
    <Card className={cn('min-w-0', wide && 'xl:col-span-2')}>
      <CardHeader>
        <CardTitle>
          <h3>{name}</h3>
        </CardTitle>
        <CardDescription>{t(`items.${id}`)}</CardDescription>
        <code className="text-xs break-all text-muted-foreground">{path}</code>
      </CardHeader>
      {children ? (
        <CardContent className="flex flex-wrap items-center gap-3">{children}</CardContent>
      ) : null}
    </Card>
  );
}
