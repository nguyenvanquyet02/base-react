import type { ApiSchemas } from '@/shared/api';

/**
 * Kho file của backend giả. File nhỏ lưu thêm vào localStorage để còn sau khi tải lại trang;
 * file lớn chỉ nằm trong bộ nhớ vì localStorage chỉ chứa được vài MB.
 */
const KEY_PREFIX = 'mock:contract-file:';
const PERSIST_LIMIT_BYTES = 512 * 1024;
const SEED_ID = /^file-seed-(\d+)$/;

type FileMeta = ApiSchemas['ContractFile'];
type StoredFile = { meta: FileMeta; base64: string };

const memory = new Map<string, StoredFile>();

export const seedFileId = (contractNumber: number) => `file-seed-${contractNumber}`;

const toBase64 = (bytes: Uint8Array) =>
  btoa(Array.from(bytes, (byte) => String.fromCharCode(byte)).join(''));

const fromBase64 = (base64: string) =>
  Uint8Array.from(atob(base64), (character) => character.charCodeAt(0));

/** File của dữ liệu gốc được sinh lại khi cần, không phải lưu */
function seedFile(contractNumber: number): StoredFile {
  const bytes = new TextEncoder().encode(`%PDF-1.4\n% Hop dong mau so ${contractNumber}\n`);
  const name = `hop-dong-${String(contractNumber).padStart(3, '0')}.pdf`;
  return {
    meta: { id: seedFileId(contractNumber), name, size: bytes.length },
    base64: toBase64(bytes),
  };
}

function read(id: string): StoredFile | undefined {
  const seeded = SEED_ID.exec(id);
  if (seeded) return seedFile(Number(seeded[1]));
  const cached = memory.get(id);
  if (cached) return cached;
  const stored = localStorage.getItem(KEY_PREFIX + id);
  return stored ? (JSON.parse(stored) as StoredFile) : undefined;
}

function persist(file: StoredFile): void {
  if (file.meta.size > PERSIST_LIMIT_BYTES) return;
  try {
    localStorage.setItem(KEY_PREFIX + file.meta.id, JSON.stringify(file));
  } catch {
    // Hết chỗ trong localStorage: file vẫn dùng được tới khi tải lại trang
  }
}

export const contractFileTable = {
  seed: (contractNumber: number) => seedFile(contractNumber).meta,
  find: (id: string) => read(id)?.meta,
  content(id: string) {
    const file = read(id);
    return file && { meta: file.meta, bytes: fromBase64(file.base64) };
  },
  insert(name: string, bytes: Uint8Array): FileMeta {
    const meta = { id: `file-${crypto.randomUUID()}`, name, size: bytes.length };
    const file = { meta, base64: toBase64(bytes) };
    memory.set(meta.id, file);
    persist(file);
    return meta;
  },
};
