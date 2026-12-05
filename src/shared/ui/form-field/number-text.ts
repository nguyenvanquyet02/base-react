/** Chỉ nhận chữ số, một dấu âm ở đầu và (nếu không phải số nguyên) một dấu thập phân. */
const DECIMAL = /^-?\d*(?:[.,]\d*)?$/;
const INTEGER = /^-?\d*$/;

export function isNumberDraft(text: string, integer: boolean): boolean {
  return (integer ? INTEGER : DECIMAL).test(text);
}

/** `null` khi ô trống hoặc đang gõ dở (`-`, `,`). */
export function parseNumberText(text: string): number | null {
  if (!/\d/.test(text)) return null;
  const value = Number(text.replace(',', '.'));
  return Number.isFinite(value) ? value : null;
}

export function formatNumberText(value: number | null, language: string): string {
  if (value === null) return '';
  const text = String(value);
  return language === 'vi' ? text.replace('.', ',') : text;
}
