import { useTranslation } from 'react-i18next';

import { LanguageSwitcher } from '@/features/language-switcher';
import { ThemeSwitcher } from '@/features/theme-switcher';

import { Can } from '@/entities/session';
import { USER_STATUSES, UserAvatar, UserStatusBadge } from '@/entities/user';

import { Demo, Section } from '../showcase';

/** Mục làm thay đổi dữ liệu, phiên đăng nhập hoặc là khung ứng dụng: chỉ liệt kê. */
const LISTED_ONLY = ['auth', 'userUpsert', 'userDelete', 'appHeader', 'appSidebar'] as const;
const NAMES = ['Nguyễn An', 'Trần Bình'] as const;

export function DomainSection() {
  const { t } = useTranslation('designSystem');

  return (
    <Section id="domain">
      <Demo id="userAvatar">
        {NAMES.map((name) => (
          <UserAvatar key={name} user={{ name }} />
        ))}
      </Demo>
      <Demo id="userStatusBadge">
        {USER_STATUSES.map((status) => (
          <UserStatusBadge key={status} status={status} />
        ))}
      </Demo>
      <Demo id="can">
        <Can permission="user.read" fallback={<p>{t('sample.denied')}</p>}>
          <p>{t('sample.permitted')}</p>
        </Can>
      </Demo>
      <Demo id="themeSwitcher">
        <ThemeSwitcher />
      </Demo>
      <Demo id="languageSwitcher">
        <LanguageSwitcher />
      </Demo>
      {LISTED_ONLY.map((id) => (
        <Demo key={id} id={id} />
      ))}
    </Section>
  );
}
