import i18n from 'i18next';
import * as z from 'zod';

import {
  type Contract,
  CONTRACT_MAX_APPENDICES,
  CONTRACT_PAYMENT_METHODS,
  CONTRACT_TYPES,
} from '@/entities/contract';

const CODE = /^[A-Z0-9-]+$/;
const TAX_CODE = /^\d{10}(-\d{3})?$/;
const PHONE = /^\+?\d{9,15}$/;
const MAX_VALUE = 10 ** 13;
const MAX_TERM_DAYS = 365;

/** Ô trống là `null` và báo "bắt buộc". */
const requiredDate = z.date().nullable().pipe(z.date());

const fileSchema = z.object({ id: z.string(), name: z.string(), size: z.number() });

const bothDates = z.object({ startsAt: z.date(), endsAt: z.date() });

// min(1) đứng trước để ô trống báo "bắt buộc" thay vì "tối thiểu N ký tự"
const requiredText = (min: number, max: number) => z.string().trim().min(1).min(min).max(max);

/** Giới hạn khớp với `ContractInput` trong openapi.yaml. */
export const contractFormSchema = z
  .object({
    code: z
      .string()
      .trim()
      .toUpperCase()
      .min(1)
      .min(3)
      .max(30)
      .regex(CODE, { error: () => i18n.t('contractUpsert:invalidCode') }),
    title: requiredText(3, 200),
    type: z.string().min(1).pipe(z.enum(CONTRACT_TYPES)),
    partnerName: requiredText(2, 200),
    partnerTaxCode: z
      .string()
      .trim()
      .min(1)
      .regex(TAX_CODE, { error: () => i18n.t('contractUpsert:invalidTaxCode') }),
    partnerRepresentative: requiredText(2, 100),
    partnerEmail: z.string().trim().min(1).max(200).pipe(z.email()),
    partnerPhone: z
      .string()
      // Người dùng hay gõ cách nhóm số: "0901 234 567"
      .transform((value) => value.replace(/[\s.-]/g, ''))
      .pipe(
        z
          .string()
          .min(1)
          .regex(PHONE, { error: () => i18n.t('contractUpsert:invalidPhone') }),
      ),
    partnerAddress: requiredText(5, 300),
    value: z.number().nullable().pipe(z.number().int().positive().max(MAX_VALUE)),
    paymentMethod: z.string().min(1).pipe(z.enum(CONTRACT_PAYMENT_METHODS)),
    paymentTermDays: z.number().nullable().pipe(z.number().int().min(0).max(MAX_TERM_DAYS)),
    signedAt: requiredDate,
    startsAt: requiredDate,
    endsAt: z.date().nullable(),
    mainFile: fileSchema.nullable().pipe(fileSchema),
    appendices: z.array(fileSchema).max(CONTRACT_MAX_APPENDICES),
    note: z
      .string()
      .trim()
      .max(1000)
      .transform((value) => value || null),
  })
  .refine(({ startsAt, endsAt }) => !endsAt || endsAt > startsAt, {
    path: ['endsAt'],
    error: () => i18n.t('contractUpsert:endBeforeStart'),
    // Kiểm tra ngay khi hai ô ngày đã có, không đợi các ô khác hợp lệ
    when: ({ value }) => bothDates.safeParse(value).success,
  });

export type ContractFormInput = z.input<typeof contractFormSchema>;
export type ContractFormValues = z.output<typeof contractFormSchema>;

const EMPTY_FORM: ContractFormInput = {
  code: '',
  title: '',
  type: '',
  partnerName: '',
  partnerTaxCode: '',
  partnerRepresentative: '',
  partnerEmail: '',
  partnerPhone: '',
  partnerAddress: '',
  value: null,
  paymentMethod: '',
  paymentTermDays: null,
  signedAt: null,
  startsAt: null,
  endsAt: null,
  mainFile: null,
  appendices: [],
  note: '',
};

export function toContractFormValues(contract?: Contract): ContractFormInput {
  if (!contract) return EMPTY_FORM;
  return {
    code: contract.code,
    title: contract.title,
    type: contract.type,
    partnerName: contract.partnerName,
    partnerTaxCode: contract.partnerTaxCode,
    partnerRepresentative: contract.partnerRepresentative,
    partnerEmail: contract.partnerEmail,
    partnerPhone: contract.partnerPhone,
    partnerAddress: contract.partnerAddress,
    value: contract.value,
    paymentMethod: contract.paymentMethod,
    paymentTermDays: contract.paymentTermDays,
    signedAt: contract.signedAt,
    startsAt: contract.startsAt,
    endsAt: contract.endsAt,
    mainFile: contract.mainFile,
    appendices: contract.appendices,
    note: contract.note ?? '',
  };
}
