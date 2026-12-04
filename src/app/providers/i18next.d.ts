import 'i18next';

import type { resources } from './resources';

declare module 'i18next' {
  // Module augmentation bắt buộc dùng interface
  // eslint-disable-next-line @typescript-eslint/consistent-type-definitions
  interface CustomTypeOptions {
    defaultNS: 'common';
    resources: (typeof resources)['vi'];
  }
}
