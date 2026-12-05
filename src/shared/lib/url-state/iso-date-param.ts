import * as z from 'zod';

import { parseIsoDate } from '@/shared/lib/date';

/**
 * Ngày trên URL, giữ nguyên dạng chuỗi `YYYY-MM-DD` để URL ổn định và dùng làm query key.
 * Giá trị sai thì coi như không lọc.
 */
export const isoDateParam = z
  .string()
  .refine((value) => parseIsoDate(value) !== undefined)
  .optional()
  .catch(undefined);
