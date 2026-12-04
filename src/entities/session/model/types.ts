import type { ApiSchemas } from '@/shared/api';

export type Permission = ApiSchemas['Permission'];

export type CurrentUser = {
  id: string;
  name: string;
  email: string;
  permissions: readonly Permission[];
};
