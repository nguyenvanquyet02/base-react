import { Link } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';

import { Button } from '@/shared/ui/button';
import { PageHeader } from '@/shared/ui/page-header';

import { SECTION_IDS } from '../model/sections';
import { ActionsSection } from './sections/actions-section';
import { DisplaySection } from './sections/display-section';
import { DomainSection } from './sections/domain-section';
import { FormsSection } from './sections/forms-section';
import { FoundationsSection } from './sections/foundations-section';
import { InputsSection } from './sections/inputs-section';
import { LayoutSection } from './sections/layout-section';
import { OverlaysSection } from './sections/overlays-section';
import { UtilitiesSection } from './sections/utilities-section';

export function DesignSystemPage() {
  const { t } = useTranslation('designSystem');

  return (
    <>
      <PageHeader title={t('title')} description={t('description')} />
      <nav aria-label={t('tocLabel')} className="flex flex-wrap gap-2">
        {SECTION_IDS.map((id) => (
          <Button key={id} asChild variant="outline" size="sm">
            <Link to="." hash={id}>
              {t(`sections.${id}`)}
            </Link>
          </Button>
        ))}
      </nav>
      <FoundationsSection />
      <ActionsSection />
      <FormsSection />
      <InputsSection />
      <OverlaysSection />
      <DisplaySection />
      <LayoutSection />
      <DomainSection />
      <UtilitiesSection />
    </>
  );
}
