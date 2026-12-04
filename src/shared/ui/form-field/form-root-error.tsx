import type { FieldErrors, FieldValues } from 'react-hook-form';

import { FieldError } from '@/shared/ui/field';

/** Lỗi chung của form (từ server, không thuộc ô nào). Đặt bởi `applyServerErrors`. */
export function FormRootError<TValues extends FieldValues>({
  errors,
}: {
  errors: FieldErrors<TValues>;
}) {
  const message = errors.root?.server?.message;
  return message ? <FieldError>{message}</FieldError> : null;
}
