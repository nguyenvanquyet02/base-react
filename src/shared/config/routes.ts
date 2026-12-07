/** Đường dẫn dùng ở nơi không có `Link` có type (config menu, redirect...). */
export const ROUTES = {
  home: '/',
  login: '/login',
  forbidden: '/403',
  contracts: '/contracts',
  contractNew: '/contracts/new',
  designSystem: '/design-system',
} as const;
