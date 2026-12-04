import type { ApiSchemas } from '@/shared/api';

/**
 * Bảng người dùng của backend giả. Lưu trong localStorage để dữ liệu giữ qua lần tải lại và
 * giống nhau giữa các tab; xoá key này để về dữ liệu gốc.
 */
export const MOCK_USERS_KEY = 'mock:users';

type MockUser = ApiSchemas['User'];

const FAMILY_NAMES = ['Nguyễn', 'Trần', 'Lê', 'Phạm', 'Hoàng', 'Vũ', 'Đặng', 'Bùi'];
const GIVEN_NAMES = [
  'An',
  'Bình',
  'Chi',
  'Dũng',
  'Giang',
  'Hà',
  'Khánh',
  'Linh',
  'Minh',
  'Nga',
  'Phúc',
  'Quân',
];
const SEED_SIZE = 57;
const DAY_MS = 24 * 60 * 60 * 1000;

/** Dữ liệu gốc cố định để test và E2E đoán được kết quả. */
function seedUsers(): MockUser[] {
  return Array.from({ length: SEED_SIZE }, (_, index) => {
    const number = index + 1;
    const family = FAMILY_NAMES[index % FAMILY_NAMES.length] ?? '';
    const given = GIVEN_NAMES[index % GIVEN_NAMES.length] ?? '';
    const created = new Date(Date.UTC(2026, 0, 1) + index * DAY_MS).toISOString();

    return {
      id: `user-${number}`,
      fullName: `${family} ${given} ${String(number).padStart(2, '0')}`,
      email: `user${String(number).padStart(2, '0')}@example.com`,
      role: number % 11 === 0 ? 'admin' : number % 5 === 0 ? 'manager' : 'staff',
      status: number % 4 === 0 ? 'inactive' : 'active',
      createdAt: created,
      updatedAt: created,
    };
  });
}

function read(): MockUser[] {
  const stored = localStorage.getItem(MOCK_USERS_KEY);
  return stored ? (JSON.parse(stored) as MockUser[]) : seedUsers();
}

function write(users: MockUser[]): void {
  localStorage.setItem(MOCK_USERS_KEY, JSON.stringify(users));
}

export const userTable = {
  all: read,
  find: (id: string) => read().find((user) => user.id === id),
  isEmailTaken: (email: string, exceptId?: string) =>
    read().some((user) => user.id !== exceptId && user.email.toLowerCase() === email.toLowerCase()),
  insert(input: ApiSchemas['UserInput']): MockUser {
    const now = new Date().toISOString();
    const user = { ...input, id: `user-${crypto.randomUUID()}`, createdAt: now, updatedAt: now };
    write([...read(), user]);
    return user;
  },
  update(id: string, patch: ApiSchemas['UserPatch']): MockUser | undefined {
    const users = read();
    const current = users.find((user) => user.id === id);
    if (!current) return undefined;
    const next = { ...current, ...patch, updatedAt: new Date().toISOString() };
    write(users.map((user) => (user.id === id ? next : user)));
    return next;
  },
  remove(id: string): boolean {
    const users = read();
    const rest = users.filter((user) => user.id !== id);
    write(rest);
    return rest.length !== users.length;
  },
};
