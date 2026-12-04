import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

/** Ghép class Tailwind: bỏ giá trị falsy và giải quyết xung đột (class sau thắng). */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}
