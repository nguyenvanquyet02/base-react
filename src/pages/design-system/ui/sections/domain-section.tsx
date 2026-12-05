import { useTranslation } from 'react-i18next';

import { LanguageSwitcher } from '@/features/language-switcher';
import { ThemeSwitcher } from '@/features/theme-switcher';

import { CONTRACT_STATUSES, ContractStatusBadge } from '@/entities/contract';
import { Can } from '@/entities/session';

import { Demo, Section } from '../showcase';

/** Mục làm thay đổi dữ liệu, phiên đăng nhập hoặc là khung ứng dụng: chỉ liệt kê. */
const LISTED_ONLY = ['auth', 'contractUpsert', 'appHeader', 'appSidebar'] as const;

export function DomainSection() {
  const { t } = useTranslation('designSystem');

  return (
    <Section id="domain">
      <Demo id="contractStatusBadge">
        {CONTRACT_STATUSES.map((status) => (
          <ContractStatusBadge key={status} status={status} />
        ))}
      </Demo>
      <Demo id="can">
        <Can permission="contract.read" fallback={<p>{t('sample.denied')}</p>}>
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
