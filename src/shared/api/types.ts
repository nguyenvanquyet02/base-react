import type { components } from './generated/schema';

/** DTO sinh từ openapi/openapi.yaml. Chỉ entity mapper được dùng trực tiếp. */
export type ApiSchemas = components['schemas'];

export type PageMeta = ApiSchemas['PageMeta'];

export type Paginated<TItem> = {
  data: TItem[];
  meta: PageMeta;
};
