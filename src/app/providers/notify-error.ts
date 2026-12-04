import { toast } from 'sonner';

import { getErrorMessage, toAppError } from '@/shared/api';

export function notifyError(error: unknown): void {
  // 401 do luồng auth xử lý (refresh hoặc kết thúc phiên), không báo lỗi từng request
  if (toAppError(error).status === 401) return;

  const message = getErrorMessage(error);
  // id theo nội dung: nhiều request lỗi giống nhau chỉ hiện một toast
  toast.error(message, { id: message });
}
