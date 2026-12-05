import { useQueryClient } from '@tanstack/react-query';

import { type Contract, contractKeys } from '@/entities/contract';

/** Đưa cache về đúng sau khi duyệt hoặc huỷ. */
export function useSyncContract() {
  const queryClient = useQueryClient();
  const refreshLists = () => queryClient.invalidateQueries({ queryKey: contractKeys.lists() });

  return {
    /** Server trả bản ghi mới: dùng luôn, chỉ danh sách cần tải lại */
    saved: (contract: Contract) => {
      queryClient.setQueryData(contractKeys.detail(contract.id), contract);
      return refreshLists();
    },
    /** Bị từ chối (ví dụ người khác đã đổi trạng thái): tải lại để hiện trạng thái thật */
    stale: (id: string) =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: contractKeys.detail(id) }),
        refreshLists(),
      ]),
  };
}
