import { CONTRACT_FILE_EXTENSIONS, CONTRACT_FILE_MAX_BYTES } from '@/entities/contract';

const extensions: readonly string[] = CONTRACT_FILE_EXTENSIONS;

export const FILE_ACCEPT = extensions.map((extension) => `.${extension}`).join(',');

/** Kiểm tra trước khi tải lên để người dùng không phải đợi server từ chối. */
export function checkFile(file: Pick<File, 'name' | 'size'>) {
  const extension = file.name.split('.').pop()?.toLowerCase() ?? '';
  if (!extensions.includes(extension)) return 'unsupportedFile';
  if (file.size === 0) return 'emptyFile';
  if (file.size > CONTRACT_FILE_MAX_BYTES) return 'fileTooLarge';
  return undefined;
}
