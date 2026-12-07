import i18n from 'i18next';

const LOCALES = { vi: 'vi-VN', en: 'en-US' } as const;

/** Tiền đồng, không có phần lẻ. vi: 1.500.000 ₫, en: ₫1,500,000 */
export function formatCurrency(value: number): string {
  const locale = i18n.language === 'en' ? LOCALES.en : LOCALES.vi;
  return new Intl.NumberFormat(locale, { style: 'currency', currency: 'VND' }).format(value);
}
