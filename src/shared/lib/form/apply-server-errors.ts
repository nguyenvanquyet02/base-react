import type { FieldPath, FieldValues, UseFormSetError } from 'react-hook-form';

import { getErrorMessage, toAppError } from '@/shared/api';

/** Phần của `useForm()` mà helper cần. */
type ErrorTarget<TValues extends FieldValues> = {
  setError: UseFormSetError<TValues>;
  getValues: () => TValues;
};

/**
 * Đưa lỗi server vào form: `fieldErrors` gắn vào đúng ô; phần còn lại (hoặc field mà form
 * không có) hiển thị ở lỗi chung `root.server`.
 */
export function applyServerErrors<TValues extends FieldValues>(
  form: ErrorTarget<TValues>,
  error: unknown,
): void {
  const { fieldErrors } = toAppError(error);
  const formFields = new Set(Object.keys(form.getValues()));
  const entries = Object.entries(fieldErrors ?? {});
  const known = entries.filter(([name]) => formFields.has(name));
  const unknown = entries.filter(([name]) => !formFields.has(name));

  known.forEach(([name, message], index) => {
    form.setError(
      name as FieldPath<TValues>,
      { type: 'server', message },
      { shouldFocus: index === 0 },
    );
  });

  if (known.length === 0 || unknown.length > 0) {
    form.setError('root.server', {
      type: 'server',
      message: unknown.map(([, message]) => message).join('. ') || getErrorMessage(error),
    });
  }
}
