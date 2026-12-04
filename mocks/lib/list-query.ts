import type { ApiSchemas } from '@/shared/api';

type User = ApiSchemas['User'];

/** So khớp không phân biệt hoa thường và dấu tiếng Việt: "nguyen" tìm ra "Nguyễn". */
function normalize(text: string): string {
  return text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .replace(/đ/gi, 'd')
    .toLowerCase();
}

const SORT_VALUE = {
  createdAt: (user: User) => user.createdAt,
  name: (user: User) => user.fullName,
  email: (user: User) => user.email,
} as const;

const isSortField = (value: string | null): value is keyof typeof SORT_VALUE =>
  value !== null && Object.hasOwn(SORT_VALUE, value);

/** Lọc, sort và cắt trang giống `GET /users` trong openapi.yaml. */
export function queryUsers(users: User[], params: URLSearchParams) {
  const keyword = normalize(params.get('q') ?? '');
  const status = params.get('status');
  const sortBy = params.get('sortBy');
  const field = isSortField(sortBy) ? sortBy : 'createdAt';
  // Mặc định: mới nhất trước; đã chọn cột mà không nói chiều thì tăng dần
  const direction = (params.get('sortOrder') ?? (sortBy ? 'asc' : 'desc')) === 'desc' ? -1 : 1;
  const page = Number(params.get('page')) || 1;
  const pageSize = Number(params.get('pageSize')) || 20;

  const matched = users
    .filter((user) => !status || user.status === status)
    .filter((user) => normalize(`${user.fullName} ${user.email}`).includes(keyword))
    .toSorted((a, b) => direction * SORT_VALUE[field](a).localeCompare(SORT_VALUE[field](b), 'vi'));

  return {
    data: matched.slice((page - 1) * pageSize, page * pageSize),
    meta: { page, pageSize, total: matched.length },
  } satisfies ApiSchemas['UserListResponse'];
}
