import { format } from 'date-fns';
import { enUS, vi } from 'date-fns/locale';
import i18n from 'i18next';

const LOCALES = { vi, en: enUS } as const;

const currentLocale = () => (i18n.language === 'en' ? LOCALES.en : LOCALES.vi);

/** vi: 31/12/2026, en: 12/31/2026 */
export function formatDate(date: Date): string {
  return format(date, 'P', { locale: currentLocale() });
}

export function formatDateTime(date: Date): string {
  return format(date, 'Pp', { locale: currentLocale() });
}
