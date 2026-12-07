import type { ApiSchemas } from '@/shared/api';
import { parseIsoDate } from '@/shared/lib/date';

import { contractFileTable } from '../db/contract-files';
import { contractTable } from '../db/contracts';
import { errorResponse } from './respond';

type Patch = ApiSchemas['ContractPatch'];
type FieldErrors = Record<string, { vi: string; en: string }>;

const CODE = /^[A-Z0-9-]{3,30}$/;
const MAX_VALUE = 10 ** 13;
const TYPES: readonly string[] = ['sale', 'purchase', 'service', 'labor'];

const lengthOutside = (text: string, min: number, max: number) =>
  text.trim().length < min || text.trim().length > max;

function codeError(code: string, exceptId?: string) {
  if (!CODE.test(code)) return { vi: 'Mã hợp đồng không hợp lệ', en: 'Invalid contract code' };
  if (contractTable.isCodeTaken(code, exceptId)) {
    return { vi: 'Mã hợp đồng đã tồn tại', en: 'Contract code already exists' };
  }
  return undefined;
}

function textErrors(input: Patch, errors: FieldErrors, exceptId?: string) {
  const code = input.code === undefined ? undefined : codeError(input.code, exceptId);
  if (code) errors.code = code;
  if (input.title !== undefined && lengthOutside(input.title, 3, 200)) {
    errors.title = { vi: 'Tên hợp đồng phải từ 3 đến 200 ký tự', en: 'Title: 3–200 characters' };
  }
  if (input.partnerName !== undefined && lengthOutside(input.partnerName, 2, 200)) {
    errors.partnerName = {
      vi: 'Tên đối tác phải từ 2 đến 200 ký tự',
      en: 'Partner: 2–200 characters',
    };
  }
  if (input.note && input.note.length > 1000) {
    errors.note = { vi: 'Ghi chú quá dài', en: 'Note is too long' };
  }
}

function valueErrors(input: Patch, errors: FieldErrors) {
  if (input.type !== undefined && !TYPES.includes(input.type)) {
    errors.type = { vi: 'Loại hợp đồng không hợp lệ', en: 'Invalid contract type' };
  }
  const { value } = input;
  if (value !== undefined && !(Number.isInteger(value) && value > 0 && value <= MAX_VALUE)) {
    errors.value = { vi: 'Giá trị không hợp lệ', en: 'Invalid value' };
  }
}

function dateErrors(input: Patch, errors: FieldErrors, current?: ApiSchemas['Contract']) {
  if (input.signedAt !== undefined && !parseIsoDate(input.signedAt)) {
    errors.signedAt = { vi: 'Ngày ký không hợp lệ', en: 'Invalid signing date' };
  }
  if (input.startsAt !== undefined && Number.isNaN(Date.parse(input.startsAt))) {
    errors.startsAt = { vi: 'Thời điểm bắt đầu không hợp lệ', en: 'Invalid start time' };
  }
  // Ràng buộc giữa hai field phải xét trên dữ liệu sau khi gộp bản sửa
  const startsAt = input.startsAt ?? current?.startsAt;
  const endsAt = input.endsAt === undefined ? current?.endsAt : input.endsAt;
  if (startsAt && endsAt && !(Date.parse(endsAt) > Date.parse(startsAt))) {
    errors.endsAt = {
      vi: 'Thời điểm kết thúc phải sau lúc bắt đầu',
      en: 'End must be after start',
    };
  }
}

export function reject(request: Request, fieldErrors: FieldErrors) {
  if (Object.keys(fieldErrors).length === 0) return undefined;
  return errorResponse(request, {
    status: 422,
    code: 'VALIDATION_ERROR',
    message: { vi: 'Dữ liệu không hợp lệ', en: 'Invalid data' },
    fieldErrors,
  });
}

const PARTNER_RULES = [
  [
    'partnerTaxCode',
    /^\d{10}(-\d{3})?$/,
    { vi: 'Mã số thuế không hợp lệ', en: 'Invalid tax code' },
  ],
  [
    'partnerRepresentative',
    /^.{2,100}$/s,
    { vi: 'Tên người đại diện không hợp lệ', en: 'Invalid representative' },
  ],
  ['partnerEmail', /^[^\s@]+@[^\s@]+\.[^\s@]+$/, { vi: 'Email không hợp lệ', en: 'Invalid email' }],
  [
    'partnerPhone',
    /^\+?\d{9,15}$/,
    { vi: 'Số điện thoại không hợp lệ', en: 'Invalid phone number' },
  ],
  [
    'partnerAddress',
    /^.{5,300}$/s,
    { vi: 'Địa chỉ phải từ 5 đến 300 ký tự', en: 'Address: 5–300 characters' },
  ],
] as const;
const PAYMENT_METHODS: readonly string[] = ['bankTransfer', 'cash', 'installment'];

function partnerErrors(input: Patch, errors: FieldErrors) {
  for (const [field, pattern, message] of PARTNER_RULES) {
    const value = input[field];
    if (value !== undefined && !pattern.test(value.trim())) errors[field] = message;
  }
}

function paymentErrors({ paymentMethod, paymentTermDays: days }: Patch, errors: FieldErrors) {
  if (paymentMethod !== undefined && !PAYMENT_METHODS.includes(paymentMethod)) {
    errors.paymentMethod = { vi: 'Phương thức không hợp lệ', en: 'Invalid payment method' };
  }
  if (days !== undefined && !(Number.isInteger(days) && days >= 0 && days <= 365)) {
    errors.paymentTermDays = { vi: 'Hạn thanh toán từ 0 đến 365 ngày', en: 'Term: 0–365 days' };
  }
}

function fileErrors({ mainFileId, appendixFileIds }: Patch, errors: FieldErrors) {
  if (mainFileId !== undefined && !contractFileTable.find(mainFileId)) {
    errors.mainFileId = { vi: 'File hợp đồng không tồn tại', en: 'Contract file not found' };
  }
  if (!appendixFileIds) return;
  if (appendixFileIds.length > 5 || !appendixFileIds.every((id) => contractFileTable.find(id))) {
    errors.appendixFileIds = { vi: 'Phụ lục không hợp lệ', en: 'Invalid appendices' };
  }
}

/** Trả về response 422 giống backend thật, hoặc `undefined` nếu hợp lệ. */
export function rejectInvalidContract(
  request: Request,
  input: Patch,
  current?: ApiSchemas['Contract'],
) {
  const errors: FieldErrors = {};
  textErrors(input, errors, current?.id);
  partnerErrors(input, errors);
  valueErrors(input, errors);
  paymentErrors(input, errors);
  fileErrors(input, errors);
  dateErrors(input, errors, current);
  return reject(request, errors);
}

export function rejectInvalidReason(request: Request, reason: string) {
  const length = reason.trim().length;
  if (length >= 5 && length <= 500) return undefined;
  return reject(request, {
    reason: { vi: 'Lý do phải từ 5 đến 500 ký tự', en: 'Reason: 5–500 characters' },
  });
}
