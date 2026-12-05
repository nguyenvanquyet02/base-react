import type { ReactNode } from 'react';

type PageHeaderProps = {
  /** Nút quay lại, nằm trước tiêu đề */
  back?: ReactNode;
  title: string;
  description?: string;
  /** Nút hành động chính của trang */
  actions?: ReactNode;
};

export function PageHeader({ back, title, description, actions }: PageHeaderProps) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div className="flex items-start gap-2">
        {/* Nút cao 28px, dòng tiêu đề cao 32px: đẩy xuống 2px cho thẳng hàng */}
        {back ? <div className="mt-0.5">{back}</div> : null}
        <div className="space-y-1">
          <h1 className="font-heading text-2xl font-semibold tracking-tight">{title}</h1>
          {description ? <p className="text-sm text-muted-foreground">{description}</p> : null}
        </div>
      </div>
      {actions ? <div className="flex items-center gap-2">{actions}</div> : null}
    </div>
  );
}
