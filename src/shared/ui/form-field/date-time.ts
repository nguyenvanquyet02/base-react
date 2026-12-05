import { format } from 'date-fns';

const TIME = /^([01]\d|2[0-3]):([0-5]\d)$/;

/** `HH:mm` theo giờ địa phương, đúng dạng giá trị của `<input type="time">`. */
export function toTimeText(date: Date | null): string {
  return date ? format(date, 'HH:mm') : '';
}

/** Đổi giờ của một ngày. Chuỗi giờ chưa đủ hoặc sai thì trả `undefined`. */
export function withTime(date: Date, time: string): Date | undefined {
  const match = TIME.exec(time);
  if (!match) return undefined;
  const next = new Date(date);
  next.setHours(Number(match[1]), Number(match[2]), 0, 0);
  return next;
}

/** Đổi ngày nhưng giữ giờ đã nhập. */
export function withDay(previous: Date | null, day: Date): Date {
  const next = new Date(day);
  next.setHours(previous?.getHours() ?? 0, previous?.getMinutes() ?? 0, 0, 0);
  return next;
}
