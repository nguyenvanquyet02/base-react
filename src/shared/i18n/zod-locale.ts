import i18n from 'i18next';
import * as z from 'zod';
import { en, vi } from 'zod/locales';

import type { Language } from './languages';

const ZOD_LOCALES = { vi, en } as const;

/** Thông báo cho các lỗi hay gặp trong form; lỗi khác dùng locale có sẵn của zod. */
const translateIssue: z.core.$ZodErrorMap = (issue) => {
  switch (issue.code) {
    case 'invalid_type':
      // null: ô số, ngày hoặc combobox đang để trống
      return issue.input === undefined || issue.input === null
        ? i18n.t('validation:required')
        : undefined;
    case 'too_small':
      if (issue.origin !== 'string') return undefined;
      return Number(issue.minimum) <= 1
        ? i18n.t('validation:required')
        : i18n.t('validation:minLength', { min: Number(issue.minimum) });
    case 'too_big':
      return issue.origin === 'string'
        ? i18n.t('validation:maxLength', { max: Number(issue.maximum) })
        : undefined;
    case 'invalid_format':
      return issue.format === 'email' ? i18n.t('validation:email') : undefined;
    case 'invalid_value':
      return i18n.t('validation:invalidOption');
    default:
      return undefined;
  }
};

export function applyZodLocale(language: Language): void {
  z.config({ ...ZOD_LOCALES[language](), customError: translateIssue });
}
