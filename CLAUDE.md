# Base Admin: frontend hệ thống quản trị nội bộ

React 19 + TypeScript strict, Vite, TanStack Router/Query/Table, shadcn/ui, Tailwind v4,
React Hook Form + Zod v4, Zustand, i18next (vi mặc định, en). Kiến trúc Feature-Sliced Design.

**Module mẫu: `contracts`.** Khi làm việc mới, mở module này và làm giống nó:
`entities/contract`, `features/contract-upsert`, `pages/contract-list`, `pages/contract-detail`,
`pages/contract-new`, `app/routes/_app/contracts/`, `mocks/handlers/contracts.ts`.

## Lệnh

| Lệnh                            | Việc                                             |
| ------------------------------- | ------------------------------------------------ |
| `pnpm dev`                      | Chạy với backend giả (MSW), cổng 5173            |
| `pnpm check`                    | lint + steiger + format:check + typecheck + test |
| `pnpm test` / `pnpm e2e`        | Vitest / Playwright                              |
| `pnpm lint:fix` / `pnpm format` | Sửa tự động                                      |
| `pnpm gen:api`                  | Sinh lại type từ `openapi/openapi.yaml`          |

Tài khoản mock (mật khẩu `Password123`): `admin@example.com` (đủ quyền),
`staff@example.com` (chỉ xem), `sales@example.com` (tạo, sửa hợp đồng; không duyệt, huỷ),
`guest@example.com` (không có quyền).

## Kiến trúc

`app → pages → widgets → features → entities → shared`. Tầng trên import tầng dưới, không
ngược lại. Slice cùng tầng không import nhau (riêng entities dùng `@x`). Import slice khác chỉ
qua `index.ts`. Chi tiết: [docs/architecture.md](docs/architecture.md).

Đặt code ở đâu (pages-first):

- Chỉ một trang dùng → giữ trong `pages/<page>/` (`ui`, `model`, `api`).
- Khối UI lớn dùng ≥ 2 trang → `widgets/`.
- Hành động người dùng (form, mutation) dùng ≥ 2 nơi → `features/`.
- Khái niệm nghiệp vụ (type, query, UI hiển thị) → `entities/`. API và query key của entity
  **luôn** ở entity.
- Không chứa nghiệp vụ → `shared/`.

Đừng tạo slice mới khi mới có một nơi dùng (Steiger `insignificant-slice` sẽ báo).

## Quy tắc cốt lõi (lint không bắt hết)

**State** ([chi tiết](docs/conventions/state-management.md))

- Server state: chỉ TanStack Query. Không copy vào Zustand hay `useState`.
- Filter, tìm kiếm, phân trang, sort: nằm trên URL (`useTableSearch`).
- Zustand: chỉ global client state. Dialog mở/đóng: `useState`. Form: React Hook Form.

**API** ([chi tiết](docs/conventions/api-query.md))

- Gọi API bằng `request` từ `@/shared/api`, đặt trong `entities/<x>/api`.
- DTO (`ApiSchemas`) chỉ đi qua `model/mapper.ts`; UI dùng domain model.
- Query dùng `queryOptions` + key factory; `queryFn` truyền `signal`.
- Dùng `queryClient.query(...)`; `ensureQueryData`, `fetchQuery`, `prefetchQuery` đã deprecated.
- Mutation tự `invalidateQueries`. Tự hiển thị lỗi thì đặt `meta: { silent: true }`.

**Route**

- File trong `app/routes/` mỏng: `validateSearch`, `beforeLoad`, `loader`, `staticData`,
  component lấy từ `pages`.
- Trang danh sách: loader prefetch **không** await. Trang chi tiết: await + `useSuspenseQuery`.
- Chỉ `pages` (và `app`) đọc search params; widget/feature nhận qua props.
- Quyền: `staticData.permission` ở route, `<Can>` / `useCan` ở UI. Backend mới là nơi chặn thật.
- Không sửa tay `app/routeTree.gen.ts` và `shared/api/generated/`.

**Form** ([chi tiết](docs/conventions/forms.md)): schema Zod ở `model/`, `FormField` dùng chung,
`applyServerErrors` cho lỗi 422, khoá nút khi đang gửi, hỏi lại khi đóng dialog đang sửa dở.

**UI và chữ** ([styling](docs/conventions/styling.md), [components](docs/conventions/components.md))

- Chỉ dùng token màu (`bg-background`, `text-muted-foreground`); ghép class bằng `cn()`.
- `shared/ui/*.tsx` là code shadcn: không sửa, muốn khác thì bọc ngoài trong `shared/ui/<tên>/`.
- Mọi chữ hiển thị đi qua `t()`. Mỗi slice có `i18n/messages.ts` (`defineMessages(vi, en)`),
  đăng ký trong `app/providers/resources.ts`.

**Auth**: logic ở `shared/api/auth`, nối dây ở `app/setup`. Không lưu token vào storage. Sửa phần
này phải chạy cả `pnpm test` và `pnpm e2e`.

## Quy ước code

- File và thư mục `kebab-case`; component `PascalCase`; hook `useXxx`; store `useXxxStore`;
  schema `xxxSchema`; hằng số `UPPER_SNAKE_CASE`.
- Named export. `type` thay vì `interface`. Không `any`; hạn chế `as`.
- `import * as z from 'zod'`.
- Component viết tay không quá 200 dòng; logic tách vào `model/`.
- Comment giải thích **tại sao**. Comment và tài liệu viết tiếng Việt.
- Dependency ghim version chính xác; không thêm thư viện khi chưa hỏi.

## Test

Logic và util: unit test cạnh file (`*.test.ts`). Luồng người dùng: test tích hợp trong `tests/`
bằng `renderApp` + MSW. API mới phải có handler trong `mocks/`.
Xem [docs/conventions/testing.md](docs/conventions/testing.md).

## Git

Conventional Commits, subject viết thường, thể mệnh lệnh. Nhánh `feat/<ticket>-<mô-tả>` từ
`develop`. Không commit hay push khi chưa được yêu cầu.
Xem [docs/conventions/git.md](docs/conventions/git.md).

## Trước khi báo xong

```bash
pnpm lint && pnpm typecheck && pnpm test
```

Cả ba phải pass. Đổi cấu trúc thư mục thì chạy thêm `pnpm steiger`. Có gì chưa kiểm tra được thì
nói rõ.
