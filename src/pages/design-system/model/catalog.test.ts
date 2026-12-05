import { describe, expect, it } from 'vitest';

import * as formField from '@/shared/ui/form-field';

import { CATALOG } from './catalog';

const entries = Object.values(CATALOG);
const paths = new Set<string>(entries.map((entry) => entry.path));

/** `/src/shared/ui/button.tsx` và `/src/shared/ui/data-table/index.ts` đều thành đường import */
const toImportPath = (file: string) => file.replace(/^\/src/, '@').replace(/(\/index)?\.tsx?$/, '');

const missing = (files: Record<string, unknown>) =>
  Object.keys(files)
    .map(toImportPath)
    .filter((path) => !paths.has(path));

describe('danh mục design system', () => {
  it('có đủ mọi module của shared/ui', () => {
    expect(
      missing(import.meta.glob(['/src/shared/ui/*.tsx', '/src/shared/ui/*/index.ts'])),
    ).toEqual([]);
  });

  it('có đủ mọi slice của widgets, features và entities', () => {
    expect(missing(import.meta.glob('/src/{widgets,features,entities}/*/index.ts'))).toEqual([]);
  });

  it('có đủ mọi control của form-field', () => {
    const names = new Set<string>(entries.map((entry) => entry.name));

    expect(Object.keys(formField).filter((name) => !names.has(name))).toEqual([]);
  });
});
