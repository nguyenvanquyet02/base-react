import { createFileRoute, redirect } from '@tanstack/react-router';

/** Chưa có trang tổng quan: trang chủ đưa thẳng tới danh sách hợp đồng. */
export const Route = createFileRoute('/_app/')({
  beforeLoad: () => {
    throw redirect({ to: '/contracts', replace: true });
  },
});
