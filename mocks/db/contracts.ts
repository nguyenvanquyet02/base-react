import type { ApiSchemas } from '@/shared/api';

import { contractFileTable, seedFileId } from './contract-files';

/**
 * Bảng hợp đồng của backend giả, lưu trong localStorage giống bảng người dùng. Xoá key này
 * để về dữ liệu gốc.
 */
export const MOCK_CONTRACTS_KEY = 'mock:contracts:v2';

type MockContract = ApiSchemas['Contract'];

/** Request chỉ gửi id file; response trả kèm tên và kích thước. */
function withFiles<TInput extends ApiSchemas['ContractPatch']>(input: TInput) {
  const { mainFileId, appendixFileIds } = input;
  const mainFile = mainFileId ? contractFileTable.find(mainFileId) : undefined;
  return {
    ...input,
    ...(mainFile ? { mainFile } : {}),
    ...(appendixFileIds
      ? { appendices: appendixFileIds.flatMap((id) => contractFileTable.find(id) ?? []) }
      : {}),
  };
}

const PARTNERS = [
  'Công ty TNHH Minh Phát',
  'Công ty CP Đại Dương',
  'Công ty TNHH Hoà Bình',
  'Tập đoàn Sao Việt',
  'Công ty CP Công nghệ Ánh Sáng',
  'Công ty TNHH Vận tải Đông Á',
  'Hợp tác xã Nông sản Sạch',
  'Công ty CP Xây dựng Trường Sơn',
];
const SUBJECTS = [
  'Cung cấp thiết bị văn phòng',
  'Mua nguyên liệu sản xuất',
  'Bảo trì hệ thống máy chủ',
  'Tuyển dụng nhân sự thời vụ',
];
const REPRESENTATIVES = ['Nguyễn Văn An', 'Trần Thị Bình', 'Lê Hoàng Cường'];
const PAYMENT_METHODS = ['bankTransfer', 'cash', 'installment'] as const;
const TYPES = ['sale', 'purchase', 'service', 'labor'] as const;
const SEED_SIZE = 64;
/** Khoảng cách ngày ký giữa hai hợp đồng liền nhau */
const SIGN_STEP_DAYS = 9;
const DAY_MS = 24 * 60 * 60 * 1000;
const APPROVER = 'Quản Trị Viên';

const isoAt = (ms: number) => new Date(ms).toISOString();

function seedStatus(number: number): ApiSchemas['ContractStatus'] {
  if (number % 7 === 0) return 'cancelled';
  return number % 3 === 0 ? 'approved' : 'pending';
}

function seedContract(index: number): MockContract {
  const number = index + 1;
  const signed = Date.UTC(2025, 0, 1) + index * SIGN_STEP_DAYS * DAY_MS;
  const signedAt = isoAt(signed).slice(0, 10);
  // 01:00 UTC là 08:00 ở Việt Nam
  const starts = signed + 7 * DAY_MS + 60 * 60 * 1000;
  const created = isoAt(signed - DAY_MS);
  const decided = isoAt(signed + DAY_MS);
  const status = seedStatus(number);
  const isApproved = status === 'approved';
  const isCancelled = status === 'cancelled';

  return {
    id: `contract-${number}`,
    code: `HD-${signedAt.slice(0, 4)}-${String(number).padStart(3, '0')}`,
    title: `${SUBJECTS[index % SUBJECTS.length] ?? ''} ${String(number).padStart(2, '0')}`,
    partnerName: PARTNERS[index % PARTNERS.length] ?? '',
    partnerTaxCode: `01${String(number).padStart(8, '0')}`,
    partnerRepresentative: REPRESENTATIVES[index % REPRESENTATIVES.length] ?? '',
    partnerEmail: `doitac${(index % PARTNERS.length) + 1}@example.com`,
    partnerPhone: `09${String(10_000_000 + number)}`,
    partnerAddress: `Số ${number} Đường Lê Lợi, Hà Nội`,
    paymentMethod: PAYMENT_METHODS[index % PAYMENT_METHODS.length] ?? 'bankTransfer',
    paymentTermDays: ((index % 4) + 1) * 15,
    mainFileId: seedFileId(number),
    appendixFileIds: [],
    mainFile: contractFileTable.seed(number),
    appendices: [],
    type: TYPES[index % TYPES.length] ?? 'sale',
    value: (((number * 37) % 91) + 1) * 5_000_000,
    signedAt,
    startsAt: isoAt(starts),
    endsAt: number % 4 === 0 ? null : isoAt(starts + 365 * DAY_MS),
    note: number % 5 === 0 ? 'Thanh toán theo từng đợt nghiệm thu.' : null,
    status,
    createdAt: created,
    updatedAt: isApproved || isCancelled ? decided : created,
    approvedAt: isApproved ? decided : null,
    approvedBy: isApproved ? APPROVER : null,
    cancelledAt: isCancelled ? decided : null,
    cancelledBy: isCancelled ? APPROVER : null,
    cancelReason: isCancelled ? 'Đối tác đề nghị dừng hợp tác.' : null,
  };
}

/** Dữ liệu gốc cố định để test và E2E đoán được kết quả. */
const seedContracts = () => Array.from({ length: SEED_SIZE }, (_, index) => seedContract(index));

function read(): MockContract[] {
  const stored = localStorage.getItem(MOCK_CONTRACTS_KEY);
  return stored ? (JSON.parse(stored) as MockContract[]) : seedContracts();
}

function write(contracts: MockContract[]): void {
  localStorage.setItem(MOCK_CONTRACTS_KEY, JSON.stringify(contracts));
}

function change(id: string, changes: Partial<MockContract>): MockContract | undefined {
  const contracts = read();
  const current = contracts.find((contract) => contract.id === id);
  if (!current) return undefined;
  const next = { ...current, ...changes, updatedAt: new Date().toISOString() };
  write(contracts.map((contract) => (contract.id === id ? next : contract)));
  return next;
}

export const contractTable = {
  all: read,
  find: (id: string) => read().find((contract) => contract.id === id),
  isCodeTaken: (code: string, exceptId?: string) =>
    read().some(
      (contract) => contract.id !== exceptId && contract.code.toUpperCase() === code.toUpperCase(),
    ),
  insert(input: ApiSchemas['ContractInput']): MockContract {
    const now = new Date().toISOString();
    const contract: MockContract = {
      ...(withFiles(input) as ApiSchemas['ContractInput'] &
        Pick<MockContract, 'mainFile' | 'appendices'>),
      id: `contract-${crypto.randomUUID()}`,
      status: 'pending',
      createdAt: now,
      updatedAt: now,
      approvedAt: null,
      approvedBy: null,
      cancelledAt: null,
      cancelledBy: null,
      cancelReason: null,
    };
    write([...read(), contract]);
    return contract;
  },
  update: (id: string, patch: ApiSchemas['ContractPatch']) => change(id, withFiles(patch)),
  approve: (id: string, by: string) =>
    change(id, { status: 'approved', approvedAt: new Date().toISOString(), approvedBy: by }),
  cancel: (id: string, by: string, reason: string) =>
    change(id, {
      status: 'cancelled',
      cancelledAt: new Date().toISOString(),
      cancelledBy: by,
      cancelReason: reason,
    }),
};
