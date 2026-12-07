import { useMutation, useQueryClient } from '@tanstack/react-query';

import { type Contract, contractApi, contractKeys } from '@/entities/contract';

import { toAppError } from '@/shared/api';

import type { ContractFormValues } from './contract-form-schema';

/** Có `contract` thì sửa, không có thì tạo mới. */
export function useSaveContract(contract?: Contract) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (values: ContractFormValues) =>
      contract ? contractApi.update(contract.id, values) : contractApi.create(values),
    onSuccess: (saved) => {
      queryClient.setQueryData(contractKeys.detail(saved.id), saved);
      // Trả promise: form giữ trạng thái đang lưu tới khi danh sách đã mới
      return queryClient.invalidateQueries({ queryKey: contractKeys.lists() });
    },
    onError: (error) => {
      if (!contract || toAppError(error).status !== 409) return;
      // Người khác đã duyệt hoặc huỷ: đánh dấu cũ để nơi mở tiếp theo tải lại, nhưng không
      // tải ngay vì sẽ thay mất form và thông báo lỗi đang hiện
      void queryClient.invalidateQueries({
        queryKey: contractKeys.detail(contract.id),
        refetchType: 'none',
      });
      void queryClient.invalidateQueries({ queryKey: contractKeys.lists() });
    },
    // Form tự hiển thị lỗi
    meta: { silent: true },
  });
}
