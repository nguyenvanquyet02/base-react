import { createFileRoute } from '@tanstack/react-router';
import i18n from 'i18next';

export const Route = createFileRoute('/_app/contracts')({
  staticData: { title: () => i18n.t('contractList:title') },
});
