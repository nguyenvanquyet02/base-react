import type { ApiSchemas } from '@/shared/api';

export type ContractStatus = ApiSchemas['ContractStatus'];
export type ContractType = ApiSchemas['ContractType'];
export type ContractPaymentMethod = ApiSchemas['ContractPaymentMethod'];

export const CONTRACT_PAYMENT_METHODS = [
  'bankTransfer',
  'cash',
  'installment',
] as const satisfies readonly ContractPaymentMethod[];

/** Giới hạn file đính kèm, khớp với mô tả API trong openapi.yaml */
export const CONTRACT_FILE_EXTENSIONS = [
  'pdf',
  'doc',
  'docx',
  'xls',
  'xlsx',
  'png',
  'jpg',
  'jpeg',
] as const;
export const CONTRACT_FILE_MAX_BYTES = 10 * 1024 * 1024;
export const CONTRACT_MAX_APPENDICES = 5;

export type ContractFile = {
  id: string;
  name: string;
  /** Byte */
  size: number;
};

export const CONTRACT_STATUSES = [
  'pending',
  'approved',
  'cancelled',
] as const satisfies readonly ContractStatus[];
export const CONTRACT_TYPES = [
  'sale',
  'purchase',
  'service',
  'labor',
] as const satisfies readonly ContractType[];
/** Giá trị `sortBy` mà API chấp nhận */
export const CONTRACT_SORT_FIELDS = ['signedAt', 'value', 'code', 'createdAt'] as const;

export type ContractSortField = (typeof CONTRACT_SORT_FIELDS)[number];

/** Domain model: UI chỉ dùng type này, không dùng DTO. */
export type Contract = {
  id: string;
  code: string;
  title: string;
  type: ContractType;
  partnerName: string;
  partnerTaxCode: string;
  partnerRepresentative: string;
  partnerEmail: string;
  partnerPhone: string;
  partnerAddress: string;
  /** Đồng Việt Nam */
  value: number;
  paymentMethod: ContractPaymentMethod;
  paymentTermDays: number;
  /** Chỉ có ngày: nửa đêm giờ địa phương */
  signedAt: Date;
  startsAt: Date;
  endsAt: Date | null;
  mainFile: ContractFile;
  appendices: ContractFile[];
  note: string | null;
  status: ContractStatus;
  createdAt: Date;
  updatedAt: Date;
  approvedAt: Date | null;
  approvedBy: string | null;
  cancelledAt: Date | null;
  cancelledBy: string | null;
  cancelReason: string | null;
};

/** Dữ liệu người dùng nhập khi tạo hoặc sửa */
export type ContractDraft = Pick<
  Contract,
  | 'code'
  | 'title'
  | 'type'
  | 'partnerName'
  | 'partnerTaxCode'
  | 'partnerRepresentative'
  | 'partnerEmail'
  | 'partnerPhone'
  | 'partnerAddress'
  | 'value'
  | 'paymentMethod'
  | 'paymentTermDays'
  | 'signedAt'
  | 'startsAt'
  | 'endsAt'
  | 'mainFile'
  | 'appendices'
  | 'note'
>;

export type ContractListParams = {
  page: number;
  pageSize: number;
  q?: string | undefined;
  status?: ContractStatus | undefined;
  /** `YYYY-MM-DD`, tính cả ngày này */
  signedFrom?: string | undefined;
  signedTo?: string | undefined;
  sortBy?: ContractSortField | undefined;
  sortOrder?: 'asc' | 'desc' | undefined;
};
