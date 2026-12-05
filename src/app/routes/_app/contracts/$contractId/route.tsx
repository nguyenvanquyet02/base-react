import { createFileRoute } from '@tanstack/react-router';
import i18n from 'i18next';

import { contractQueries } from '@/entities/contract';

export const Route = createFileRoute('/_app/contracts/$contractId')({
  // Chờ có dữ liệu rồi mới hiện trang; lỗi 404 đi tới trang NotFound. Dùng chung cho xem và sửa.
  loader: async ({ context, params }) => {
    await context.queryClient.query({
      ...contractQueries.detail(params.contractId),
      staleTime: 'static',
    });
  },
  staticData: { title: () => i18n.t('contractDetail:title') },
});
