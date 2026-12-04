import fsd from '@feature-sliced/steiger-plugin';
import { defineConfig } from 'steiger';

export default defineConfig([
  ...fsd.configs.recommended,
  {
    // docs/PLAN.md mục 3.3 đặt tên hai segment này; chúng chỉ chứa wiring và khai báo type
    files: ['./src/app/providers/**', './src/shared/types/**'],
    rules: {
      'fsd/segments-by-purpose': 'off',
    },
  },
  {
    // Chỉ có module augmentation (.d.ts), không có gì để export
    files: ['./src/shared/types/**'],
    rules: {
      'fsd/public-api': 'off',
    },
  },
]);
