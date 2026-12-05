import { type ApiSchemas, AppError, type FieldErrors, toAppError } from '@/shared/api';
import { parseIsoDate, toIsoDate } from '@/shared/lib/date';

import type { Contract, ContractDraft, ContractFile } from './types';

const toDateOrNull = (value: string | null) => (value === null ? null : new Date(value));

/** Ngày không kèm giờ phải đọc theo giờ địa phương, nếu không sẽ lệch một ngày. */
function toDay(value: string): Date {
  const date = parseIsoDate(value);
  if (!date) throw new Error(`Ngày không hợp lệ từ API: ${value}`);
  return date;
}

export function toContractFile(dto: ApiSchemas['ContractFile']): ContractFile {
  return { id: dto.id, name: dto.name, size: dto.size };
}

/** Hai field file mang tên khác nhau ở request và domain: đổi tên để lỗi 422 gắn đúng ô. */
const DRAFT_FIELDS: FieldErrors = { mainFileId: 'mainFile', appendixFileIds: 'appendices' };

export function toDraftError(error: unknown): AppError {
  const { status, code, message, fieldErrors } = toAppError(error);
  const renamed =
    fieldErrors &&
    Object.fromEntries(
      Object.entries(fieldErrors).map(([name, text]) => [DRAFT_FIELDS[name] ?? name, text]),
    );
  return new AppError({ status, code, message, fieldErrors: renamed });
}

export function toContract(dto: ApiSchemas['Contract']): Contract {
  return {
    id: dto.id,
    code: dto.code,
    title: dto.title,
    partnerName: dto.partnerName,
    partnerTaxCode: dto.partnerTaxCode,
    partnerRepresentative: dto.partnerRepresentative,
    partnerEmail: dto.partnerEmail,
    partnerPhone: dto.partnerPhone,
    partnerAddress: dto.partnerAddress,
    type: dto.type,
    value: dto.value,
    paymentMethod: dto.paymentMethod,
    paymentTermDays: dto.paymentTermDays,
    signedAt: toDay(dto.signedAt),
    startsAt: new Date(dto.startsAt),
    endsAt: toDateOrNull(dto.endsAt),
    mainFile: toContractFile(dto.mainFile),
    appendices: dto.appendices.map(toContractFile),
    note: dto.note,
    status: dto.status,
    createdAt: new Date(dto.createdAt),
    updatedAt: new Date(dto.updatedAt),
    approvedAt: toDateOrNull(dto.approvedAt),
    approvedBy: dto.approvedBy,
    cancelledAt: toDateOrNull(dto.cancelledAt),
    cancelledBy: dto.cancelledBy,
    cancelReason: dto.cancelReason,
  };
}

/** Tên field trong DTO trùng tên trong domain (trừ file, xem `toDraftError`). */
export function toContractInput(draft: ContractDraft): ApiSchemas['ContractInput'] {
  return {
    code: draft.code,
    title: draft.title,
    partnerName: draft.partnerName,
    partnerTaxCode: draft.partnerTaxCode,
    partnerRepresentative: draft.partnerRepresentative,
    partnerEmail: draft.partnerEmail,
    partnerPhone: draft.partnerPhone,
    partnerAddress: draft.partnerAddress,
    type: draft.type,
    value: draft.value,
    paymentMethod: draft.paymentMethod,
    paymentTermDays: draft.paymentTermDays,
    signedAt: toIsoDate(draft.signedAt),
    startsAt: draft.startsAt.toISOString(),
    endsAt: draft.endsAt?.toISOString() ?? null,
    mainFileId: draft.mainFile.id,
    appendixFileIds: draft.appendices.map((file) => file.id),
    note: draft.note,
  };
}
