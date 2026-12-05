import type { Contract } from './types';

/**
 * Trạng thái nào cho phép hành động nào. Chỉ để ẩn/hiện giao diện, backend vẫn kiểm tra lại.
 * Quyền của người dùng kiểm tra riêng bằng `useCan`.
 */
export const isContractEditable = (contract: Pick<Contract, 'status'>) =>
  contract.status === 'pending';

export const canApproveContract = (contract: Pick<Contract, 'status'>) =>
  contract.status === 'pending';

export const canCancelContract = (contract: Pick<Contract, 'status'>) =>
  contract.status !== 'cancelled';
