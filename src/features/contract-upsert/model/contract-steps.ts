import type { ContractFormInput } from './contract-form-schema';

type FieldName = keyof ContractFormInput;

/** Thứ tự các bước và field của từng bước. Field mới phải được xếp vào đúng một bước. */
export const CONTRACT_STEPS = [
  { id: 'general', fields: ['code', 'title', 'type'] },
  {
    id: 'partner',
    fields: [
      'partnerName',
      'partnerTaxCode',
      'partnerRepresentative',
      'partnerEmail',
      'partnerPhone',
      'partnerAddress',
    ],
  },
  {
    id: 'terms',
    fields: ['value', 'paymentMethod', 'paymentTermDays', 'signedAt', 'startsAt', 'endsAt'],
  },
  { id: 'documents', fields: ['mainFile', 'appendices', 'note'] },
] as const satisfies readonly { id: string; fields: readonly FieldName[] }[];

export const LAST_STEP = CONTRACT_STEPS.length - 1;

/** Bước sớm nhất chứa một trong các field đang lỗi, hoặc `undefined`. */
export function firstStepWith(names: readonly string[]): number | undefined {
  const index = CONTRACT_STEPS.findIndex((step) =>
    step.fields.some((field) => names.includes(field)),
  );
  return index === -1 ? undefined : index;
}
