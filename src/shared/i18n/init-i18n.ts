import i18n, { type Resource } from 'i18next';
import { initReactI18next } from 'react-i18next';

import {
  DEFAULT_LANGUAGE,
  isLanguage,
  type Language,
  LANGUAGE_STORAGE_KEY,
  SUPPORTED_LANGUAGES,
} from './languages';
import { applyZodLocale } from './zod-locale';

function readStoredLanguage(): Language {
  const stored = localStorage.getItem(LANGUAGE_STORAGE_KEY);
  return isLanguage(stored) ? stored : DEFAULT_LANGUAGE;
}

function syncLanguageSideEffects(language: string): void {
  if (!isLanguage(language)) return;
  document.documentElement.lang = language;
  localStorage.setItem(LANGUAGE_STORAGE_KEY, language);
  applyZodLocale(language);
}

/** `resources` được ghép ở tầng app từ bản dịch của từng slice. */
export function initI18n(resources: Resource) {
  const language = readStoredLanguage();

  void i18n.use(initReactI18next).init({
    resources,
    lng: language,
    fallbackLng: DEFAULT_LANGUAGE,
    supportedLngs: [...SUPPORTED_LANGUAGES],
    defaultNS: 'common',
    initAsync: false,
    interpolation: { escapeValue: false }, // React đã escape
  });

  syncLanguageSideEffects(language);
  i18n.on('languageChanged', syncLanguageSideEffects);
  return i18n;
}

export async function changeLanguage(language: Language): Promise<void> {
  await i18n.changeLanguage(language);
}
