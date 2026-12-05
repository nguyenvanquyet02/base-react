import type { ReactNode } from 'react';

export type DescriptionRow = readonly [label: string, value: ReactNode];

export function DescriptionList({ rows }: { rows: readonly DescriptionRow[] }) {
  return (
    <dl className="grid gap-x-6 gap-y-3 sm:grid-cols-[max-content_1fr]">
      {rows.map(([label, value]) => (
        <div key={label} className="contents">
          <dt className="text-muted-foreground">{label}</dt>
          <dd className="break-words whitespace-pre-line">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
