import * as z from 'zod';

/** Giới hạn khớp với `ContractCancelRequest` trong openapi.yaml. */
export const cancelReasonSchema = z.object({
  reason: z.string().trim().min(1).min(5).max(500),
});

export type CancelReasonInput = z.input<typeof cancelReasonSchema>;
export type CancelReasonValues = z.output<typeof cancelReasonSchema>;
