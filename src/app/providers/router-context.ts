import type { QueryClient } from '@tanstack/react-query';

/** Context truyền cho beforeLoad và loader của mọi route. */
export type RouterContext = {
  queryClient: QueryClient;
};
