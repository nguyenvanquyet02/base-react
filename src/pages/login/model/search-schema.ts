import * as z from 'zod';

/** Chỉ nhận đường dẫn nội bộ: chặn open redirect (`https://...`, `//evil`, `/\evil`). */
const INTERNAL_PATH = /^\/(?![/\\])/;

export const loginSearchSchema = z.object({
  redirect: z.string().regex(INTERNAL_PATH).optional().catch(undefined),
});

export type LoginSearch = z.infer<typeof loginSearchSchema>;
