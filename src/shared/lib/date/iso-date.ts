import { format } from 'date-fns';

const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})$/;

/**
 * Ngày không kèm giờ (`YYYY-MM-DD`) theo giờ địa phương. Không dùng `toISOString()`: nó đổi
 * sang UTC nên nửa đêm ở Việt Nam thành ngày hôm trước.
 */
export function toIsoDate(date: Date): string {
  return format(date, 'yyyy-MM-dd');
}

/**
 * Ngược lại của `toIsoDate`: nửa đêm giờ địa phương. Không dùng `new Date('2026-01-05')` vì
 * chuỗi đó được hiểu là UTC. Sai định dạng hoặc ngày không tồn tại thì trả `undefined`.
 */
export function parseIsoDate(text: string): Date | undefined {
  const match = ISO_DATE.exec(text);
  if (!match) return undefined;
  const [year, month, day] = [Number(match[1]), Number(match[2]), Number(match[3])];
  const date = new Date(year, month - 1, day);
  // Date tự cộng dồn ngày tràn (30/02 thành 02/03) nên phải so lại từng phần
  const isExact =
    date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day;
  return isExact ? date : undefined;
}
