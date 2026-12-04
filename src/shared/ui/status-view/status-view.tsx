import type { ReactNode } from 'react';

import { cn } from '@/shared/lib/utils';

type StatusViewProps = {
  icon?: ReactNode;
  title: string;
  description?: string;
  /** Nút hành động bên dưới mô tả */
  action?: ReactNode;
  className?: string;
};

/** Khối thông báo giữa màn hình: trang lỗi, danh sách rỗng... */
export function StatusView({ icon, title, description, action, className }: StatusViewProps) {
  return (
    <div
      className={cn('flex flex-col items-center justify-center gap-3 p-8 text-center', className)}
    >
      {icon ? <div className="text-muted-foreground [&_svg]:size-10">{icon}</div> : null}
      <h2 className="font-heading text-lg font-semibold">{title}</h2>
      {description ? <p className="max-w-md text-sm text-muted-foreground">{description}</p> : null}
      {action ? <div className="flex flex-wrap justify-center gap-2 pt-2">{action}</div> : null}
    </div>
  );
}
