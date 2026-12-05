import { createFileRoute, notFound } from '@tanstack/react-router';
import i18n from 'i18next';

import { DesignSystemPage } from '@/pages/design-system';

import { isDevBuild } from '@/shared/config';

export const Route = createFileRoute('/_app/design-system')({
  // Tài liệu cho đội phát triển: người dùng của bản production không thấy
  beforeLoad: () => {
    if (!isDevBuild) throw notFound();
  },
  staticData: { title: () => i18n.t('designSystem:title') },
  component: DesignSystemPage,
});
