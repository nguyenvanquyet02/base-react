import { contractDetailMessages } from '@/pages/contract-detail';
import { contractEditMessages } from '@/pages/contract-edit';
import { contractListMessages } from '@/pages/contract-list';
import { contractNewMessages } from '@/pages/contract-new';
import { designSystemMessages } from '@/pages/design-system';
import { errorPagesMessages } from '@/pages/errors';
import { loginPageMessages } from '@/pages/login';

import { navigationMessages } from '@/widgets/app-sidebar';

import { authMessages } from '@/features/auth';
import { contractUpsertMessages } from '@/features/contract-upsert';
import { languageSwitcherMessages } from '@/features/language-switcher';
import { themeSwitcherMessages } from '@/features/theme-switcher';

import { contractMessages } from '@/entities/contract';

import {
  commonMessages,
  dataTableMessages,
  errorMessages,
  type Language,
  validationMessages,
} from '@/shared/i18n';

type NamespaceMessages = Record<string, Record<Language, unknown>>;

function buildResources<TNamespaces extends NamespaceMessages>(namespaces: TNamespaces) {
  const pick = (language: Language) =>
    Object.fromEntries(Object.entries(namespaces).map(([name, value]) => [name, value[language]]));

  return {
    vi: pick('vi') as { [Name in keyof TNamespaces]: TNamespaces[Name]['vi'] },
    en: pick('en') as { [Name in keyof TNamespaces]: TNamespaces[Name]['en'] },
  };
}

/** Mỗi slice có bản dịch thì thêm một dòng ở đây; key của `t()` được kiểm tra type theo bảng này. */
export const resources = buildResources({
  common: commonMessages,
  dataTable: dataTableMessages,
  errors: errorMessages,
  validation: validationMessages,
  errorPages: errorPagesMessages,
  designSystem: designSystemMessages,
  navigation: navigationMessages,
  themeSwitcher: themeSwitcherMessages,
  auth: authMessages,
  login: loginPageMessages,
  contract: contractMessages,
  contractList: contractListMessages,
  contractNew: contractNewMessages,
  contractEdit: contractEditMessages,
  contractDetail: contractDetailMessages,
  contractUpsert: contractUpsertMessages,
  languageSwitcher: languageSwitcherMessages,
});
