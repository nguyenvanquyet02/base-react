# Base Admin

Base frontend cho hệ thống quản trị nội bộ: React 19, TypeScript, Vite, TanStack
Router/Query/Table, shadcn/ui, Tailwind v4, React Hook Form + Zod, Zustand, i18next, kiến trúc
Feature-Sliced Design.

## Bắt đầu

Cần Node 24 (xem `.nvmrc`) và pnpm 12.

```bash
corepack enable        # dùng đúng bản pnpm ghi trong package.json
pnpm install
pnpm dev               # http://localhost:5173, chạy với backend giả, không cần backend thật
```

| Tài khoản (mật khẩu `Password123`) | Quyền                      |
| ---------------------------------- | -------------------------- |
| `admin@example.com`                | Đủ quyền với hợp đồng      |
| `staff@example.com`                | Chỉ xem                    |
| `sales@example.com`                | Tạo, sửa; không duyệt, huỷ |
| `guest@example.com`                | Không có quyền nào         |

Dữ liệu giả lưu trong `localStorage`; xoá key `mock:contracts:v2` để về dữ liệu gốc.

## Lệnh

| Lệnh                                     | Việc                                                          |
| ---------------------------------------- | ------------------------------------------------------------- |
| `pnpm dev`                               | Dev server                                                    |
| `pnpm build` / `pnpm preview`            | Build production / xem thử                                    |
| `pnpm check`                             | lint, steiger, format, typecheck, test                        |
| `pnpm test:watch` / `pnpm test:coverage` | Vitest                                                        |
| `pnpm e2e`                               | Playwright (lần đầu: `pnpm exec playwright install chromium`) |
| `pnpm gen:api`                           | Sinh type từ `openapi/openapi.yaml`                           |

## Nối backend thật

Tạo `.env.local`:

```bash
VITE_ENABLE_MOCKS=false
VITE_PROXY_TARGET=http://localhost:3000   # proxy /api để tránh CORS khi dev
```

Biến `VITE_*` nằm trong bundle: không bao giờ chứa secret.

### Backend cần đáp ứng

Frontend đang theo giả định trong [openapi/openapi.yaml](openapi/openapi.yaml). Cần backend xác
nhận:

1. Refresh token đặt trong cookie `HttpOnly; Secure; SameSite=Strict; Path=/api/auth`. FE và BE
   khác site thì `SameSite=None; Secure`, CORS `credentials: true` với origin whitelist, và
   `/auth/refresh` từ chối request thiếu `X-Requested-With`.
2. Refresh token xoay vòng, phát hiện dùng lại; response có `expiresIn` (giây).
3. 401 khi access token thiếu hoặc hết hạn; 403 khi thiếu quyền.
4. Lỗi dạng `{ code, message, fieldErrors? }`; danh sách dạng
   `{ data, meta: { page, pageSize, total } }`; `message` theo `Accept-Language`.
5. `/me` trả `permissions` (ví dụ `contract.read`). Backend phải tự chặn quyền.
6. Có Swagger/OpenAPI thì thay file trên và chạy `pnpm gen:api`.

> Cookie `Secure` và Web Locks cần **https** hoặc `localhost`. Mở app qua `http://<địa-chỉ-IP>`
> sẽ không giữ được phiên đúng cách.

## Triển khai

Build một lần, chạy ở nhiều môi trường:

```bash
docker build -t base-fe .
docker run -p 8080:8080 -e APP_NAME="Admin (staging)" -e API_URL="/api" base-fe
```

| Biến              | Ý nghĩa                                                                   | Để trống        |
| ----------------- | ------------------------------------------------------------------------- | --------------- |
| `APP_NAME`        | Tên hiển thị                                                              | `Base Admin`    |
| `API_URL`         | Base URL của API                                                          | `/api`          |
| `CSP_CONNECT_SRC` | Origin API được phép gọi nếu khác origin, ví dụ `https://api.example.com` | chỉ cùng origin |

- nginx trong image chỉ phục vụ file tĩnh. `/api` cần được ingress hoặc reverse proxy chuyển tới
  backend **cùng site** với frontend.
- Chạy sau HTTPS: cookie `Secure` và Web Locks cần ngữ cảnh bảo mật. HSTS đặt ở tầng kết thúc
  TLS.
- Sửa inline script trong `index.html` thì cập nhật hash CSP trong
  `docker/nginx/default.conf.template` (test sẽ báo giá trị cần dùng).
- `pnpm analyze` tạo `stats.html` để xem kích thước các chunk.

## Thiết lập GitLab (một lần)

1. Bảo vệ nhánh `main` và `develop`: không push thẳng, pipeline phải pass.
2. Merge requests: squash commit message đặt là `%{title}`; merge `develop` → `main` không
   squash.
3. Thay `@your-group/tech-leads` trong [.gitlab/CODEOWNERS](.gitlab/CODEOWNERS). Bắt buộc code
   owner và 2 approve cho phần nhạy cảm cần GitLab Premium.
4. Tạo pipeline schedule hằng đêm trên `develop` để chạy E2E.
5. Cài Renovate (cấu hình sẵn trong `renovate.json`).

## Cấu trúc

```
src/app        khởi động, provider, router, wiring
src/pages      màn hình
src/widgets    khối UI lớn dùng lại
src/features   hành động người dùng dùng lại
src/entities   khái niệm nghiệp vụ
src/shared     phần không chứa nghiệp vụ
mocks          backend giả (MSW)
tests, e2e     test tích hợp, Playwright
openapi        hợp đồng API
docs           kiến trúc, convention, ADR
```

## Làm tính năng đầu tiên (dev mới)

1. Đọc [CLAUDE.md](CLAUDE.md) (10 phút) và [docs/architecture.md](docs/architecture.md).
2. Chạy app, đăng nhập `admin`, dùng thử trang Hợp đồng.
3. Đọc module mẫu theo thứ tự: `entities/contract` → `app/routes/_app/contracts/index.tsx` →
   `pages/contract-list` → `features/contract-upsert`.
4. Làm một module CRUD mới theo các skill trong [.claude/skills/](.claude/skills/):
   [entity](.claude/skills/create-entity/SKILL.md) →
   [page](.claude/skills/create-page/SKILL.md) →
   [feature](.claude/skills/create-feature/SKILL.md).
5. `pnpm check`, rồi mở merge request theo [docs/conventions/git.md](docs/conventions/git.md).

## Tài liệu

| Chủ đề               | File                                                     |
| -------------------- | -------------------------------------------------------- |
| Kiến trúc            | [docs/architecture.md](docs/architecture.md)             |
| Code style           | [code-style](docs/conventions/code-style.md)             |
| Component, a11y      | [components](docs/conventions/components.md)             |
| State                | [state-management](docs/conventions/state-management.md) |
| API và query         | [api-query](docs/conventions/api-query.md)               |
| Form                 | [forms](docs/conventions/forms.md)                       |
| Utility              | [utils](docs/conventions/utils.md)                       |
| Style, theme         | [styling](docs/conventions/styling.md)                   |
| Test                 | [testing](docs/conventions/testing.md)                   |
| Git                  | [git](docs/conventions/git.md)                           |
| Quyết định kiến trúc | [docs/adr/](docs/adr/)                                   |
| Kế hoạch gốc         | [docs/PLAN.md](docs/PLAN.md)                             |
