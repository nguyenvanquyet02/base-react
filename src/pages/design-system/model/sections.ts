export const SECTION_IDS = [
  'foundations',
  'actions',
  'forms',
  'inputs',
  'overlays',
  'display',
  'layout',
  'domain',
  'utilities',
] as const;

export type SectionId = (typeof SECTION_IDS)[number];
