# Kế hoạch dựng Base Frontend – Hệ thống quản trị nội bộ

> **Phiên bản:** v2 (đã review) · **Ngày:** 2026-12-04
> **Đối tượng đọc:** Tech lead và 5–8 dev frontend của dự án
> **Trạng thái:** Draft. Cần chốt các câu hỏi ở [mục 13](#13-câu-hỏi-cần-chốt-trước-khi-code) trước khi bắt đầu Phase 4.

---

## Mục lục

1. [Mục tiêu & phạm vi](#1-mục-tiêu--phạm-vi)
2. [Tech stack](#2-tech-stack)
3. [Kiến trúc FSD](#3-kiến-trúc-fsd)
4. [Data layer: server state, client state, URL state](#4-data-layer-server-state-client-state-url-state)
5. [Auth: refresh token, nhiều 401, nhiều tab](#5-auth-refresh-token-nhiều-401-nhiều-tab)
6. [Phân quyền (RBAC)](#6-phân-quyền-rbac)
7. [Theme](#7-theme)
8. [Form](#8-form)
9. [Xử lý lỗi, bảo mật, hiệu năng](#9-xử-lý-lỗi-bảo-mật-hiệu-năng)
10. [Quy định cho AI & tài liệu convention](#10-quy-định-cho-ai--tài-liệu-convention)
11. [Git workflow & CI/CD](#11-git-workflow--cicd)
12. [Lộ trình triển khai](#12-lộ-trình-triển-khai)
13. [Câu hỏi cần chốt trước khi code](#13-câu-hỏi-cần-chốt-trước-khi-code)
14. [Definition of Done của base](#14-definition-of-done-của-base)
15. [Phụ lục: nhật ký review v1 → v2](#15-phụ-lục-nhật-ký-review-v1--v2)

---

## 1. Mục tiêu & phạm vi

**Mục tiêu:** Base này là nền chung cho các hệ thống quản trị nội bộ, để 5–8 dev cùng phát triển song song mà vẫn **nhất quán**, **ít xung đột** và **khó viết sai**.

**Nguyên tắc thiết kế:**

1. **Quy tắc được ép bằng tool, không dựa vào trí nhớ.** Mọi quy tắc quan trọng (tầng FSD, commit, format, type) đều phải có lint, hook hoặc CI chặn.
2. **Một cách làm cho mỗi việc.** Mỗi việc chỉ có một cách được chọn và có ví dụ mẫu (module `users`).
3. **Đơn giản trước, tách sau.** Không tạo abstraction hay slice khi chưa có ít nhất 2 nơi dùng.
4. **Onboarding dưới 1 ngày.** Dev mới clone repo và chạy được ngay với dữ liệu mock (MSW), không cần backend.

**Ngoài phạm vi của base** (đưa vào backlog, làm khi dự án cần):

- Upload file, export Excel/CSV
- Realtime (WebSocket/SSE)
- Micro-frontend
- SSR

---

## 2. Tech stack

| Hạng mục | Lựa chọn | Ghi chú |
|---|---|---|
| Runtime | Node **LTS** (ghim bằng `.nvmrc` và trường `engines`) | |
| Package manager | **pnpm** (ghim bằng trường `packageManager` + `corepack`) | Bắt buộc `--frozen-lockfile` trên CI |
| Build | **Vite** | Bật code splitting theo route |
| Core | **React 19 + TypeScript strict** | `strict`, `noUncheckedIndexedAccess`, `noImplicitOverride`, `verbatimModuleSyntax` |
| Router | **TanStack Router** (file-based, `autoCodeSplitting`) | Search params có type và được validate |
| UI | **shadcn/ui** (Radix) + **lucide-react** | Component đặt trong `shared/ui` |
| CSS | **Tailwind CSS v4** + `clsx` + `tailwind-merge` + `class-variance-authority` | Token màu bằng CSS variables |
| Form | **React Hook Form** + `@hookform/resolvers` + **Zod v4** | |
| Validate | **Zod v4** | Dùng chung cho form, URL search, env và response (khi cần) |
| Client state | **Zustand** | Chỉ dùng cho global client state, giữ ở mức tối thiểu |
| Server state | **TanStack Query v5** + Devtools | |
| HTTP | **Axios** | |
| Bảng | **TanStack Table** + DataTable của shadcn | |
| Toast | **sonner** | |
| Ngày giờ | **date-fns** (+ `date-fns-tz` nếu có xử lý timezone) | |
| i18n | **react-i18next**, **cần chốt** (xem mục 13) | Nếu cần, phải dựng từ đầu vì làm sau rất tốn công |
| API types | **openapi-typescript** (chỉ sinh type) hoặc **orval** (sinh type và hook) | Đề xuất bắt đầu với `openapi-typescript`, ít xâm lấn hơn |
| Lint | **ESLint flat config** + `typescript-eslint` + `eslint-plugin-boundaries` + `eslint-plugin-simple-import-sort` + `eslint-plugin-react-hooks` + `@tanstack/eslint-plugin-query` | |
| FSD lint | **Steiger** | Kiểm tra cấu trúc thư mục và public API |
| Format | **Prettier** + `prettier-plugin-tailwindcss` | |
| Test | **Vitest** + **Testing Library** + **MSW**; **Playwright** cho E2E | |
| Git hooks | **Husky** + **lint-staged** + **commitlint** | |
| Monitoring | **Sentry** (tuỳ chọn) | |

**Quy tắc chung về dependency:** ghim version chính xác (không dùng `^`). Nâng cấp dependency qua **Renovate/Dependabot**, mỗi đợt nâng cấp là một PR riêng.

---

## 3. Kiến trúc FSD

### 3.1 Quy tắc tầng

```
app → pages → widgets → features → entities → shared
```

| Quy tắc | Công cụ ép |
|---|---|
| Một tầng chỉ import từ các tầng nằm dưới nó | `eslint-plugin-boundaries` |
| Các slice cùng tầng không import lẫn nhau (trừ `entities` dùng `@x`) | `eslint-plugin-boundaries` + Steiger |
| Chỉ import qua public API `index.ts` của slice | `no-restricted-imports` + Steiger |
| `shared` không biết gì về business | Code review + CODEOWNERS |

### 3.2 Áp dụng FSD theo hướng "pages-first" (FSD v2.1)

Với team 5–8 người, chia quá nhỏ (mỗi hành động là một feature) sẽ tạo nhiều file rỗng và nhiều tranh cãi về chỗ đặt code. Base áp dụng quy tắc sau:

| Câu hỏi | Đặt ở đâu |
|---|---|
| Code chỉ dùng cho 1 trang? | Giữ trong `pages/<page>/` (segment `ui`, `model`, `api`) |
| Khối UI lớn dùng ở 2 trang trở lên? | `widgets/` |
| Hành động của người dùng (form, mutation) dùng ở 2 nơi trở lên? | `features/` |
| Khái niệm nghiệp vụ (User, Order): type, query, UI hiển thị | `entities/` |
| Không chứa business, dùng ở mọi nơi | `shared/` |

Mặc định là **đặt trong page trước, chỉ tách ra khi có nhu cầu tái sử dụng**. Ngoại lệ: `entities/*/api` (query factory) luôn nằm ở entity, vì cache key phải thống nhất cho toàn app.

### 3.3 Cây thư mục

```
src/
├── app/
│   ├── providers/              # QueryProvider, ThemeProvider, I18nProvider, RouterProvider
│   ├── routes/                 # TanStack Router file-based — file MỎNG, chỉ nối route ↔ page
│   │   ├── __root.tsx
│   │   ├── _auth.tsx           # layout chưa đăng nhập
│   │   ├── _auth/login.tsx
│   │   ├── _app.tsx            # layout đã đăng nhập + guard
│   │   └── _app/users/index.tsx
│   ├── setup/                  # wiring: setupApiClient(), setupAuthSync()
│   ├── styles/globals.css
│   └── main.tsx
├── pages/
│   ├── login/
│   ├── dashboard/
│   └── user-list/
│       ├── model/search-schema.ts
│       ├── ui/user-list-page.tsx
│       └── index.ts
├── widgets/
│   ├── app-sidebar/
│   └── app-header/
├── features/
│   ├── auth/                   # login form, logout
│   └── theme-switcher/
├── entities/
│   ├── user/
│   │   ├── api/                # user-api.ts, user-queries.ts
│   │   ├── model/              # types, schema, mapper
│   │   ├── ui/                 # UserAvatar, UserStatusBadge
│   │   └── index.ts
│   └── session/                # current user, permissions, useCan, <Can>
└── shared/
    ├── api/
    │   ├── client.ts           # axios instance
    │   ├── auth/               # token-store, refresh, auth-channel, interceptors
    │   ├── errors.ts           # AppError + normalize
    │   └── generated/          # type sinh từ OpenAPI (không sửa tay)
    ├── ui/                     # shadcn + DataTable, PageHeader, ConfirmDialog, EmptyState...
    ├── lib/                    # cn, hooks (useDebounce...), format, url-state helpers
    ├── config/                 # env, route paths, constants
    ├── i18n/
    └── types/
```

### 3.4 Quy tắc giữa router và FSD

- File trong `app/routes/` chỉ khai báo `validateSearch`, `beforeLoad`, `loader`, và import component từ `pages`.
- **Widget và feature không gọi `useSearch({ from: '/_app/users/' })`**, vì làm vậy là phụ thuộc ngược lên `app`. Page đọc search params rồi truyền xuống bằng props hoặc callback (`value`, `onChange`).
- Đường dẫn route khai báo tập trung ở `shared/config/routes.ts` khi cần dùng ngoài `Link` có type.

### 3.5 Cấu hình shadcn với FSD

Trong `components.json`, trỏ alias về FSD:

```json
{
  "aliases": {
    "components": "@/shared/ui",
    "ui": "@/shared/ui",
    "utils": "@/shared/lib/utils",
    "hooks": "@/shared/lib/hooks",
    "lib": "@/shared/lib"
  }
}
```

**Quy tắc:** hạn chế sửa trực tiếp các primitive shadcn (`button.tsx`, `dialog.tsx`...). Nếu cần biến thể thì thêm `variant` qua `cva`. Nếu cần hành vi mới thì viết component bọc ngoài. Làm vậy để sau này cập nhật shadcn dễ hơn.

---

## 4. Data layer: server state, client state, URL state

### 4.1 Bảng phân loại state (bắt buộc tuân theo)

| Loại | Lưu ở | Ví dụ | Cấm |
|---|---|---|---|
| Server state | TanStack Query | danh sách, chi tiết | Copy vào Zustand hoặc `useState` |
| URL state | Search params | `page`, `pageSize`, `q`, `status`, `sortBy`, `sortOrder` | Lưu filter bằng `useState` |
| Global client state | Zustand | sidebar thu gọn, theme | Lưu dữ liệu server |
| Local UI state | `useState` / `useReducer` | dialog mở/đóng | |
| Form state | React Hook Form | | Đồng bộ thủ công với `useState` |

### 4.2 Cấu hình QueryClient

```ts
// app/providers/query-client.ts
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      refetchOnWindowFocus: false,        // hệ thống quản trị: tránh refetch gây nháy giao diện
      retry: (failureCount, error) =>
        !(isAppError(error) && error.status >= 400 && error.status < 500) && failureCount < 2,
    },
    mutations: { retry: false },
  },
  queryCache: new QueryCache({
    onError: (error, query) => {
      if (query.meta?.silent) return;
      toast.error(toAppError(error).message);
    },
  }),
});
```

Lý do: mặc định TanStack Query **retry 3 lần với mọi lỗi**, kể cả 403/404/422, nên lỗi hiển thị chậm và gửi request thừa.

### 4.3 Query key factory và `queryOptions`

```ts
// entities/user/api/user-queries.ts
export const userKeys = {
  all: ['users'] as const,
  lists: () => [...userKeys.all, 'list'] as const,
  list: (params: UserListParams) => [...userKeys.lists(), params] as const,
  details: () => [...userKeys.all, 'detail'] as const,
  detail: (id: string) => [...userKeys.details(), id] as const,
};

export const userQueries = {
  list: (params: UserListParams) =>
    queryOptions({
      queryKey: userKeys.list(params),
      queryFn: ({ signal }) => userApi.getList(params, { signal }), // hủy request cũ khi filter đổi
      placeholderData: keepPreviousData,
    }),
  detail: (id: string) =>
    queryOptions({
      queryKey: userKeys.detail(id),
      queryFn: ({ signal }) => userApi.getById(id, { signal }),
    }),
};
```

**Quy tắc cho mutation:**

- Sau khi mutation thành công, `invalidateQueries({ queryKey: userKeys.lists() })` và `setQueryData` cho detail nếu response trả về entity.
- Optimistic update chỉ dùng cho thao tác nhẹ (toggle trạng thái). Bắt buộc có rollback trong `onError`.
- Khi logout hoặc đổi user, gọi `queryClient.clear()`.

### 4.4 Mapper DTO → domain

- `shared/api/generated` chứa type DTO sinh tự động.
- `entities/<x>/model/mapper.ts` chuyển DTO sang domain model (đổi tên field, parse ngày...).
- UI **chỉ dùng domain model**. Khi backend đổi field thì chỉ phải sửa mapper.

### 4.5 Filter, tìm kiếm, phân trang trên URL

```ts
// pages/user-list/model/search-schema.ts
export const PAGE_SIZES = [10, 20, 50, 100] as const;

export const userSearchSchema = z.object({
  page: z.number().int().min(1).default(1).catch(1),
  pageSize: z.union(PAGE_SIZES.map((n) => z.literal(n))).default(20).catch(20),
  q: z.string().trim().max(100).optional().catch(undefined),
  status: z.enum(['active', 'inactive']).optional().catch(undefined),
  sortBy: z.enum(['createdAt', 'name', 'email']).optional().catch(undefined),
  sortOrder: z.enum(['asc', 'desc']).optional().catch(undefined),
});
export type UserSearch = z.infer<typeof userSearchSchema>;
export const userSearchDefaults = { page: 1, pageSize: 20 } satisfies Partial<UserSearch>;
```

```ts
// app/routes/_app/users/index.tsx
export const Route = createFileRoute('/_app/users/')({
  validateSearch: userSearchSchema,
  search: { middlewares: [stripSearchParams(userSearchDefaults)] }, // URL gọn, không hiện ?page=1
  loaderDeps: ({ search }) => search,
  // Trang danh sách: prefetch, KHÔNG await, để chuyển filter không bị chặn navigation
  loader: ({ context, deps }) => { void context.queryClient.prefetchQuery(userQueries.list(deps)); },
  component: UserListPage,
});
```

**Quy ước:**

| Tình huống | Cách xử lý |
|---|---|
| Trang danh sách (filter đổi liên tục) | `loader` chỉ `prefetchQuery` (không await). Page dùng `useQuery` với `keepPreviousData` |
| Trang chi tiết | `loader` dùng `await ensureQueryData`, page dùng `useSuspenseQuery` |
| Ô tìm kiếm | Debounce khoảng 300ms, `navigate({ search, replace: true })` |
| Đổi filter hoặc sort | Reset `page = 1` |
| `sortBy` | Là enum theo từng entity, không dùng chuỗi tự do |
| `pageSize` | Chỉ nhận giá trị trong `PAGE_SIZES` |
| URL bị sửa tay sai | `.catch()` trả về giá trị mặc định, không crash |

Helper dùng chung `shared/lib/url-state/use-table-search.ts` nhận `search` và `navigate` từ page, trả về state và handler cho DataTable (pagination, sorting, filter).

> Khi setup, kiểm tra lại cách TanStack Router suy ra **input type** của schema Zod v4 (`.default()` / `.catch()`). `<Link to="/users">` phải gọi được mà không bắt buộc truyền đủ search params. Nếu không được, dùng `@tanstack/zod-adapter` (`zodValidator` + `fallback`).

---

## 5. Auth: refresh token, nhiều 401, nhiều tab

### 5.1 Cách lưu token

| Token | Lưu ở | Lý do |
|---|---|---|
| Access token | **Memory** (biến module trong `shared/api/auth/token-store.ts`) | XSS không đọc được từ storage |
| Refresh token | **Cookie httpOnly, Secure, SameSite=Strict, `Path=/api/auth`** | JavaScript không đọc được, cookie chỉ gửi kèm request tới endpoint auth |

**Yêu cầu backend (bắt buộc chốt):**

- FE và BE **cùng site**: dùng `SameSite=Strict` hoặc `Lax`.
- FE và BE **khác site**: cần `SameSite=None; Secure`, CORS với `credentials: true` và origin whitelist, đồng thời bảo vệ CSRF cho `/auth/refresh` (ví dụ bắt buộc header `X-Requested-With` hoặc double-submit token).
- Có **refresh token rotation** và phát hiện reuse.
- `/auth/logout` thu hồi refresh token và xoá cookie.
- Response refresh trả về `expiresIn` (FE không tự tin vào `exp` trong JWT vì đồng hồ máy client có thể lệch).

### 5.2 Đặt code đúng tầng FSD

`shared/api` (interceptor) **không được import** `entities/session`. Vì vậy:

- `shared/api/auth/` chứa `token-store`, `refresh`, `auth-channel` và interceptor. Phần này hoàn toàn không có business logic.
- Các hành động cụ thể (gọi API refresh, xử lý khi hết phiên) được **inject** từ `app/setup/setup-api-client.ts`:

```ts
// app/setup/setup-api-client.ts
setupAuthInterceptors(apiClient, {
  refresh: () => authApi.refresh(),                        // trả về { accessToken, expiresIn }
  onSessionExpired: () => {
    sessionStore.getState().clear();
    queryClient.clear();
    router.navigate({ to: '/login', search: { redirect: location.pathname + location.search } });
  },
});
```

### 5.3 Single-flight + so sánh token + khoá giữa các tab

```ts
// shared/api/auth/refresh.ts
let inflight: Promise<string> | null = null;

/**
 * @param failedToken token đã gắn vào request bị 401.
 * Nếu token hiện tại khác failedToken thì đã có nơi khác (request khác, tab khác) refresh rồi,
 * chỉ cần retry với token hiện tại.
 */
export function refreshAccessToken(failedToken: string | null): Promise<string> {
  const current = tokenStore.get();
  if (current && current !== failedToken) return Promise.resolve(current);

  inflight ??= withCrossTabLock(async () => {
    const latest = tokenStore.get();
    if (latest && latest !== failedToken) return latest;     // tab khác refresh xong trong lúc chờ lock

    const { accessToken, expiresIn } = await deps.refresh();
    tokenStore.set(accessToken, expiresIn);
    authChannel.post({ type: 'TOKEN_REFRESHED', accessToken, expiresIn });
    return accessToken;
  }).finally(() => {
    inflight = null;
  });

  return inflight;
}

function withCrossTabLock<T>(fn: () => Promise<T>): Promise<T> {
  // Web Locks có trên mọi trình duyệt hiện đại; nếu thiếu thì vẫn single-flight trong 1 tab
  return 'locks' in navigator ? navigator.locks.request('auth:refresh', fn) : fn();
}
```

```ts
// shared/api/auth/interceptors.ts (rút gọn)
client.interceptors.request.use((config) => {
  const token = tokenStore.get();
  config._sentToken = token;                                  // nhớ token đã gửi
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

client.interceptors.response.use(undefined, async (error) => {
  const config = error.config;
  const is401 = error.response?.status === 401;
  if (!is401 || !config || config._retry || config.skipAuthRefresh) throw error;

  config._retry = true;
  try {
    const token = await refreshAccessToken(config._sentToken ?? null);
    config.headers.Authorization = `Bearer ${token}`;
    return client(config);
  } catch (refreshError) {
    // CHỈ logout khi server từ chối refresh (401/403), KHÔNG logout khi lỗi mạng hoặc timeout
    if (isAuthRejected(refreshError)) {
      deps.onSessionExpired();
      authChannel.post({ type: 'LOGOUT' });
    }
    throw refreshError;
  }
});
```

Request gọi `/auth/refresh`, `/auth/login` và `/auth/logout` dùng `skipAuthRefresh: true`. Khai báo thêm `_sentToken`, `_retry`, `skipAuthRefresh` bằng module augmentation cho `AxiosRequestConfig`.

### 5.4 Đồng bộ giữa các tab (BroadcastChannel)

| Sự kiện | Hành động ở tab nhận |
|---|---|
| `TOKEN_REFRESHED` | `tokenStore.set(token)` |
| `LOGOUT` | Xoá session, `queryClient.clear()`, chuyển về `/login` |
| `LOGIN` | Reload hoặc refetch session (trường hợp tab khác vừa đăng nhập bằng user khác) |
| `TOKEN_REQUEST` / `TOKEN_RESPONSE` | Tab mới mở xin token từ tab đang mở trước khi tự gọi refresh. Đây là tối ưu, không bắt buộc ở bản đầu |

### 5.5 Vòng đời phiên

1. **Khởi động app:** gọi silent refresh một lần (qua `refreshAccessToken(null)`), sau đó gọi `/me` để lấy user và permission. Trong thời gian này hiện splash, chưa render route được bảo vệ.
2. **Refresh chủ động:** đặt hẹn giờ refresh khi còn khoảng 60 giây là hết hạn (tính từ `expiresIn`). Nếu tab bị ẩn lâu, kiểm tra lại khi tab hiện lại (`visibilitychange`).
3. **Logout:** gọi `/auth/logout`, xoá token, `queryClient.clear()`, broadcast `LOGOUT`.
4. **Phân biệt 401 và 403:** 401 thì thử refresh; 403 thì hiện trang hoặc toast "Không có quyền", **không** refresh và không logout.

### 5.6 Test bắt buộc cho auth

- [ ] 5 request song song đều bị 401: chỉ có **1** lần gọi `/auth/refresh`, cả 5 request retry thành công.
- [ ] Request bị 401 sau khi token đã được refresh xong: không gọi refresh nữa, retry với token mới.
- [ ] Refresh trả 401: logout đúng một lần, không lặp vô hạn.
- [ ] Refresh gặp lỗi mạng: **không** logout.
- [ ] Mô phỏng 2 tab (2 instance và một lock giả lập): chỉ một bên gọi refresh.
- [ ] E2E (Playwright, 2 page): logout ở tab A thì tab B về `/login`.

---

## 6. Phân quyền (RBAC)

- `/me` trả về `permissions: string[]` (ví dụ `user.read`, `user.create`). Cần chốt format với backend.
- `entities/session` cung cấp:
  - `useCan(permission | permission[])`
  - `<Can permission="user.create" fallback={null}>`
- **Route guard:** `beforeLoad` của layout `_app` kiểm tra đăng nhập. Route con khai báo `staticData: { permission: 'user.read' }`, guard chung đọc giá trị này và `throw redirect('/403')`.
- **Menu sidebar** được sinh từ config có trường `permission` và tự ẩn mục không có quyền.
- Ẩn nút trên FE chỉ để cải thiện trải nghiệm. **Việc chặn thật phải nằm ở backend.**

---

## 7. Theme

- Dùng CSS variables chuẩn shadcn trong `:root` và `.dark`, kèm `@custom-variant dark (&:where(.dark, .dark *));` của Tailwind v4.
- Ba chế độ **light / dark / system**, lưu trong `localStorage['theme']`.
- **Chống nháy màu (FOUC):** inline script trong `index.html` gắn class trước khi bundle chạy:

```html
<script>
  (function () {
    try {
      var t = localStorage.getItem('theme') || 'system';
      var dark = t === 'dark' || (t === 'system' && matchMedia('(prefers-color-scheme: dark)').matches);
      document.documentElement.classList.toggle('dark', dark);
    } catch (e) {}
  })();
</script>
```

> Nếu bật CSP chặt, inline script phải có nonce hoặc hash.

- Ở chế độ `system`, lắng nghe `matchMedia(...).addEventListener('change')`.
- Đồng bộ giữa các tab qua sự kiện `storage`.
- (Tuỳ chọn) Nhiều bảng màu thương hiệu bằng `data-theme="..."`, tách biệt với dark mode.
- **Quy tắc:** không hardcode màu (`bg-white`, `text-gray-900`), chỉ dùng token (`bg-background`, `text-foreground`, `text-muted-foreground`...). Thêm lint hoặc checklist review cho quy tắc này.

---

## 8. Form

- Schema zod đặt ở `model/` của slice chứa form. Type lấy bằng `z.input` / `z.output`.
  - Lưu ý: khi schema có `coerce`, `default` hoặc `transform` thì input khác output. Dùng `useForm<z.input<typeof s>, unknown, z.output<typeof s>>`.
- Component `FormField` dùng chung (shadcn Form) để hiển thị label, lỗi, mô tả thống nhất.
- **Lỗi từ server:** `AppError.fieldErrors` được map vào `form.setError(field, ...)` qua helper `applyServerErrors(form, error)`.
- **Submit:**
  - Disable nút khi `isSubmitting` hoặc `mutation.isPending`.
  - Chặn double-submit.
- **Form trong dialog:** reset form khi đóng dialog. Hiện cảnh báo trước khi đóng nếu form đã bị sửa (`isDirty`).
- Thông báo lỗi validate dùng i18n (nếu có), không hardcode trong schema rải rác.

---

## 9. Xử lý lỗi, bảo mật, hiệu năng

### 9.1 Lỗi

- `shared/api/errors.ts`:

```ts
type AppError = { status: number; code: string; message: string; fieldErrors?: Record<string, string> };
```

  Mọi lỗi Axios đều được chuẩn hoá về kiểu này.
- **Error boundary:**
  - `errorComponent` ở cấp route;
  - boundary gốc ở `__root`;
  - các trang 403, 404, 500 riêng.
- Lỗi query chung hiển thị bằng toast (đã cấu hình ở mục 4.2). Query có `meta.silent` thì không hiện toast.
- (Tuỳ chọn) Sentry: gắn user id, **không** gửi token hay dữ liệu cá nhân.

### 9.2 Bảo mật

- Biến `VITE_*` được đóng gói vào bundle, nên **không bao giờ chứa secret**.
- Không dùng `dangerouslySetInnerHTML`. Nếu bắt buộc phải dùng thì sanitize bằng DOMPurify.
- Header CSP cấu hình ở nginx hoặc CDN.
- Không log token hay dữ liệu cá nhân ra console. Có lint `no-console` (cho phép `warn` và `error`).

### 9.3 Hiệu năng

- Code splitting theo route (`autoCodeSplitting`).
- `rollup-plugin-visualizer` để phân tích bundle. CI cảnh báo khi bundle tăng đột biến (tuỳ chọn).
- Bảng lớn (hơn 1000 dòng hiển thị cùng lúc) dùng `@tanstack/react-virtual`. Thông thường thì phân trang phía server.

### 9.4 Env và triển khai

- **Vấn đề:** Vite gắn env vào bundle **lúc build**, nên mỗi môi trường phải build một image riêng.
- **Giải pháp (đề xuất):** dùng **runtime config**.
  - `public/env.js` được sinh ra khi container khởi động (dùng `envsubst`), gán vào `window.__ENV__`.
  - `shared/config/env.ts` đọc `window.__ENV__`, fallback sang `import.meta.env` khi dev, sau đó parse bằng zod.
  - Kết quả: **build một lần, deploy được nhiều môi trường**.
- Dockerfile multi-stage, nginx có SPA fallback (`try_files $uri /index.html`). `index.html` và `env.js` đặt `Cache-Control: no-cache`, asset có hash thì cache lâu dài.

---

## 10. Quy định cho AI & tài liệu convention

### 10.1 Cấu trúc

```
CLAUDE.md                        # NGẮN (~100–150 dòng): stack, lệnh, quy tắc cốt lõi, link sang docs/
AGENTS.md                        # (tuỳ chọn) bản trỏ về CLAUDE.md cho các tool AI khác
.claude/
├── settings.json                # cho phép: pnpm lint/typecheck/test/build; chặn: đọc .env*
└── skills/
    ├── create-entity/SKILL.md
    ├── create-page/SKILL.md     # route + search schema + page + table
    ├── create-feature/SKILL.md  # form RHF + zod + mutation + invalidate
    ├── commit/SKILL.md
    └── review-fsd/SKILL.md
docs/
├── PLAN.md                      # tài liệu này
├── architecture.md
├── conventions/
│   ├── code-style.md
│   ├── components.md
│   ├── state-management.md
│   ├── api-query.md
│   ├── forms.md
│   ├── utils.md
│   ├── styling.md
│   ├── testing.md
│   └── git.md
└── adr/                         # 0001-use-tanstack-router.md, 0002-pages-first-fsd.md, ...
```

**Nguyên tắc viết rule cho AI:**

- `CLAUDE.md` chỉ chứa những gì **AI cần mỗi lần làm việc**. Chi tiết để trong `docs/` và link sang. File quá dài thì AI dễ bỏ sót quy tắc.
- Mỗi skill phải **trỏ tới module mẫu `users`** làm khuôn, không mô tả lại toàn bộ code.
- Quy tắc nào lint đã ép thì không cần viết dài trong rule. Rule tập trung vào những gì lint không bắt được (đặt code ở đâu, chia nhỏ component, cách đặt tên nghiệp vụ).
- Checklist bắt buộc ở cuối `CLAUDE.md`: `pnpm lint && pnpm typecheck && pnpm test` phải pass trước khi báo xong.

### 10.2 Nội dung convention chính

| Chủ đề | Quy tắc |
|---|---|
| Đặt tên | File và thư mục `kebab-case`; component `PascalCase`; hook `useXxx`; store `useXxxStore`; schema `xxxSchema`; hằng số `UPPER_SNAKE_CASE` |
| Export | Chỉ dùng named export. Route file theo yêu cầu của router |
| Type | Cấm `any` (lint). Hạn chế `as`, ưu tiên type guard hoặc zod parse. Dùng `type` thay `interface` trừ khi cần mở rộng |
| Component | Không quá khoảng 200 dòng. Logic tách sang hook trong `model/`. Props cần có type rõ ràng. Không truyền props quá 2 tầng (dùng composition) |
| Utils | Hàm thuần, có unit test. Tìm trong `shared/lib` trước khi viết mới. Chỉ đưa lên `shared` khi có 2 nơi dùng trở lên |
| Import | Sắp xếp tự động. Dùng alias `@/` cho import khác slice, import tương đối cho file trong cùng slice |
| Styling | Chỉ dùng token màu. Ghép class bằng `cn()`. Không viết CSS riêng nếu Tailwind làm được |
| Comment | Giải thích **tại sao**, không giải thích **làm gì** |

---

## 11. Git workflow & CI/CD

### 11.1 Branch

```
main      ← production (chỉ nhận merge từ release/* hoặc hotfix/*)
develop   ← staging (tích hợp hằng ngày)
feat/<ticket>-<mô-tả-ngắn>   fix/...   chore/...   refactor/...   hotfix/...
```

| Merge | Kiểu merge | Lý do |
|---|---|---|
| `feat/*` → `develop` | **Squash** | Lịch sử develop gọn, mỗi PR là một commit |
| `develop` → `main` (release) | **Merge commit**, không squash | Squash ở bước này làm `main` và `develop` lệch lịch sử, gây conflict ở lần release sau |
| `hotfix/*` → `main` | Squash, sau đó **back-merge `main` → `develop`** | |

### 11.2 Commit

- Theo **Conventional Commits**: `type(scope): subject`
- `type`: `feat`, `fix`, `refactor`, `perf`, `test`, `docs`, `chore`, `ci`, `build`, `style`, `revert`
- `scope` tuỳ chọn, thường là tên slice. **Không** ép `scope-enum` vì danh sách slice thay đổi liên tục, khó bảo trì.
- `subject`: viết thường, ở thể mệnh lệnh, không quá 72 ký tự, không có dấu chấm cuối.
- Khi squash merge, **tiêu đề PR là commit message**, nên CI kiểm tra tiêu đề PR bằng commitlint (ví dụ dùng `amannn/action-semantic-pull-request`).

### 11.3 Pull request

- Template gồm: mô tả, link ticket, ảnh chụp màn hình hoặc video (bắt buộc khi đổi UI), checklist (đã test tay, đã cập nhật docs nếu cần).
- Cần ít nhất **1 approve**. Cần **2 approve** nếu chạm vào `shared/api/auth`, `app/` hoặc config build.
- **CODEOWNERS:** `src/app/`, `src/shared/api/`, `src/shared/ui/`, file config gốc → tech lead.
- Khuyến nghị PR không quá khoảng 400 dòng thay đổi (không tính file sinh tự động).
- Branch protection: chặn push trực tiếp, bắt buộc CI pass và branch phải cập nhật với develop.

### 11.4 Hooks & CI

| Giai đoạn | Chạy |
|---|---|
| pre-commit | `lint-staged`: eslint `--fix`, prettier |
| commit-msg | commitlint |
| CI mỗi PR | `pnpm install --frozen-lockfile` → `lint` → `steiger` → `typecheck` → `test --coverage` → `build` |
| CI nightly hoặc trước release | Playwright E2E |

Không chạy typecheck ở pre-commit vì chậm, làm dev khó chịu và có xu hướng bỏ qua hook.

---

## 12. Lộ trình triển khai

| Phase | Nội dung | Ước lượng (1 người) |
|---|---|---|
| **0. Khởi tạo** | Vite + TS strict, pnpm/corepack, `.nvmrc`, alias, ESLint + boundaries + Steiger, Prettier, Husky + lint-staged + commitlint, `.editorconfig`, `.vscode/` (settings, extensions đề xuất) | 1 ngày |
| **1. Shared nền** | Tailwind v4, shadcn init (alias FSD) + component cơ bản, env (zod, runtime config), axios client, `AppError`, QueryClient, MSW setup, i18n (nếu chốt) | 1.5 ngày |
| **2. Routing & layout** | TanStack Router file-based, `__root`, `_auth`, `_app`, sidebar, header, breadcrumb, trang 403/404/500, error boundary | 1 ngày |
| **3. Theme** | Inline script, ThemeProvider, switcher, đồng bộ giữa các tab | 0.5 ngày |
| **4. Auth** | Token store, refresh (single-flight, so sánh token, Web Locks), interceptor, BroadcastChannel, silent refresh khi khởi động, refresh chủ động, login/logout, guard | 2.5 ngày |
| **5. RBAC** | `/me`, `useCan`, `<Can>`, guard bằng `staticData`, menu theo quyền | 0.5 ngày |
| **6. Data table & URL state** | DataTable, `useTableSearch`, debounce, sort, phân trang, `stripSearchParams` | 1.5 ngày |
| **7. Module mẫu `users`** | Entity, mapper, list, filter, create/edit (dialog + trang), delete + confirm, optimistic toggle | 2 ngày |
| **8. Testing** | Unit test cho refresh (toàn bộ case ở mục 5.6), utils, form; E2E login và logout nhiều tab | 1.5 ngày |
| **9. Docs & AI rules** | `CLAUDE.md`, skills, `docs/conventions`, ADR, README onboarding | 1 ngày |
| **10. CI/CD** | Pipeline, PR template, CODEOWNERS, Dockerfile + nginx + runtime env | 1 ngày |
| **Buffer** | Xử lý chỗ chưa lường trước, review nội bộ | ~2 ngày |

**Tổng: khoảng 15–16 ngày công cho 1 người**, tương đương 3 tuần làm thực tế.

**Nếu có 2 người:**

| Người | Phần việc |
|---|---|
| A (lead) | Phase 0 → 2, 4, 5, 10 |
| B | Phase 3, 6, 7, 8 (bắt đầu sau khi Phase 1 xong) |

Phase 9 làm chung.

**Sau khi base xong:**

- Tổ chức buổi walkthrough khoảng 1–2 giờ cho cả team.
- Mỗi dev làm 1 module nhỏ theo mẫu, có review kỹ.
- Cập nhật docs dựa trên các câu hỏi phát sinh.

---

## 13. Câu hỏi cần chốt trước khi code

| # | Câu hỏi | Ảnh hưởng | Cần ai |
|---|---|---|---|
| 1 | Refresh token có đặt trong cookie httpOnly được không? FE và BE cùng site hay khác site? | Toàn bộ mục 5, CSRF, CORS | Backend |
| 2 | Backend có dùng refresh token rotation không? Response refresh có trả `expiresIn` không? | Logic refresh, refresh chủ động | Backend |
| 3 | Format chung cho response, lỗi (`fieldErrors`) và phân trang (`{ data, meta: { page, pageSize, total } }`) | `AppError`, DataTable | Backend |
| 4 | Có OpenAPI/Swagger không? | Sinh type tự động | Backend |
| 5 | Permission có format thế nào? Trả về ở `/me` hay ở token? | RBAC | Backend + BA |
| 6 | Có cần đa ngôn ngữ không? | Phải dựng i18n ngay từ Phase 1 | PO |
| 7 | Deploy bằng gì (Docker/K8s, static CDN)? Có những môi trường nào? | Runtime env, CI/CD | DevOps |
| 8 | Phải hỗ trợ trình duyệt nào? | Web Locks, BroadcastChannel (đều có trên trình duyệt hiện đại) | PO |
| 9 | Dùng GitHub hay GitLab? | CI, CODEOWNERS, PR template | Lead |

---

## 14. Definition of Done của base

- [ ] `pnpm i && pnpm dev` chạy được ngay với MSW mock, không cần backend.
- [ ] Toàn bộ test auth ở mục 5.6 pass.
- [ ] Copy URL trang danh sách đang có filter, sort, page sang tab mới thì ra đúng kết quả. URL ở trạng thái mặc định không chứa `?page=1&pageSize=20`.
- [ ] Đổi filter không làm bảng nháy trắng (giữ dữ liệu cũ cho đến khi có dữ liệu mới).
- [ ] Import sai tầng FSD làm lint báo lỗi và CI fail. Commit sai format bị chặn. Tiêu đề PR sai format làm CI fail.
- [ ] Reload ở dark mode không bị nháy màu.
- [ ] Không có quyền thì menu bị ẩn, truy cập URL trực tiếp bị chuyển sang `/403`.
- [ ] Một image Docker chạy được ở nhiều môi trường chỉ bằng cách đổi biến môi trường.
- [ ] Dev mới đọc README và CLAUDE.md, tự tạo được một trang CRUD theo mẫu trong 1 ngày.

---

## 15. Phụ lục: nhật ký review v1 → v2

Mức độ: 🔴 lỗi thiết kế, phải sửa · 🟠 rủi ro đáng kể · 🟡 cải thiện.

| # | Mức | Vấn đề ở v1 | Sửa ở v2 |
|---|---|---|---|
| 1 | 🔴 | Token store đặt trong `entities/session`, nhưng interceptor ở `shared/api` lại cần dùng nó, tức là `shared` import `entities` và **vi phạm FSD** | Token store và refresh chuyển về `shared/api/auth`, hành động cụ thể được inject từ `app/setup` (mục 5.2) |
| 2 | 🔴 | Refresh dùng `version` lấy lúc bắt đầu refresh. Request gửi bằng token cũ nhưng nhận 401 **sau khi** token đã được refresh xong vẫn kích hoạt refresh thừa | So sánh `failedToken` (token gắn vào request) với token hiện tại (mục 5.3) |
| 3 | 🔴 | Refresh lỗi thì luôn logout, kể cả khi chỉ là lỗi mạng hoặc timeout | Chỉ logout khi server trả 401/403 cho request refresh |
| 4 | 🔴 | Trang danh sách dùng `await ensureQueryData` trong loader, làm mỗi lần đổi filter đều **chặn navigation** và mâu thuẫn với `keepPreviousData` | Trang danh sách chỉ `prefetchQuery` không await; trang chi tiết mới dùng `ensureQueryData` (mục 4.5) |
| 5 | 🔴 | Widget/feature đọc search bằng `useSearch({ from })`, tức là phụ thuộc ngược lên `app/routes` | Page đọc search và truyền xuống qua props (mục 3.4) |
| 6 | 🟠 | Squash cả ở bước `develop → main`, làm lịch sử lệch và conflict ở mỗi lần release | `develop → main` dùng merge commit; hotfix có back-merge (mục 11.1) |
| 7 | 🟠 | Chia feature quá nhỏ (`user-create`, `user-edit`, `user-filter`), sinh nhiều slice rỗng và tranh cãi về chỗ đặt code | Áp dụng pages-first của FSD v2.1, có bảng quyết định (mục 3.2) |
| 8 | 🟠 | QueryClient để mặc định: retry 3 lần cả với lỗi 4xx | Không retry với 4xx, có `meta.silent` (mục 4.2) |
| 9 | 🟠 | Env gắn vào bundle lúc build, mỗi môi trường phải build một image | Runtime config `env.js` (mục 9.4) |
| 10 | 🟠 | Không đề cập CSRF và cấu hình cookie khi FE và BE khác site | Bổ sung yêu cầu cookie, CORS, CSRF (mục 5.1) |
| 11 | 🟠 | Không phân biệt 401 và 403 | 403 không refresh, hiển thị "không có quyền" (mục 5.5) |
| 12 | 🟡 | `sort` là chuỗi tự do, `pageSize` không giới hạn | `sortBy`/`sortOrder` dạng enum, `pageSize` trong whitelist |
| 13 | 🟡 | URL luôn chứa giá trị mặc định (`?page=1&pageSize=20`) | `stripSearchParams` |
| 14 | 🟡 | Không truyền `signal` vào queryFn, nên request cũ không bị hủy | Truyền `signal` xuống axios |
| 15 | 🟡 | Ép `scope-enum` theo tên slice, khó bảo trì | Scope tự do; kiểm tra tiêu đề PR vì squash dùng nó làm commit message |
| 16 | 🟡 | Alias của shadcn chưa trỏ về FSD; chưa có quy tắc về việc sửa primitive | Cấu hình `components.json` và quy tắc mở rộng (mục 3.5) |
| 17 | 🟡 | Form: chưa xử lý trường hợp type input khác output, double-submit, form bẩn trong dialog | Mục 8 |
| 18 | 🟡 | `CLAUDE.md` có nguy cơ quá dài, AI dễ bỏ sót quy tắc | Giữ ngắn và link sang docs; skill trỏ về module mẫu (mục 10.1) |
| 19 | 🟡 | Typecheck trong pre-commit (ngầm hiểu từ v1) làm hook chậm | Chỉ chạy lint-staged; typecheck đưa lên CI |
| 20 | 🟡 | Ước lượng 10–13 ngày là lạc quan, chưa tính RBAC riêng, runtime env và buffer | 15–16 ngày, có buffer và kế hoạch onboarding |
| 21 | 🟡 | Thiếu quy tắc dùng token màu khi làm theme; thiếu bảo mật cơ bản (CSP, `VITE_*`, DOMPurify) | Mục 7 và 9.2 |
| 22 | 🟡 | Version Node và pnpm không được ghim | `.nvmrc`, `packageManager`, `engines` |
