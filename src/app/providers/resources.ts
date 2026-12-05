import { dashboardMessages } from '@/pages/dashboard';
import { designSystemMessages } from '@/pages/design-system';
import { errorPagesMessages } from '@/pages/errors';
import { loginPageMessages } from '@/pages/login';
import { userListMessages } from '@/pages/user-list';
import { userNewMessages } from '@/pages/user-new';

import { navigationMessages } from '@/widgets/app-sidebar';

import { authMessages } from '@/features/auth';
import { languageSwitcherMessages } from '@/features/language-switcher';
import { themeSwitcherMessages } from '@/features/theme-switcher';
import { userDeleteMessages } from '@/features/user-delete';
import { userUpsertMessages } from '@/features/user-upsert';

import { userMessages } from '@/entities/user';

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
  dashboard: dashboardMessages,
  designSystem: designSystemMessages,
  navigation: navigationMessages,
  themeSwitcher: themeSwitcherMessages,
  auth: authMessages,
  login: loginPageMessages,
  user: userMessages,
  userList: userListMessages,
  userNew: userNewMessages,
  userUpsert: userUpsertMessages,
  userDelete: userDeleteMessages,
  languageSwitcher: languageSwitcherMessages,
});
