# Kiến trúc

Dự án theo Feature-Sliced Design v2.1, cách "pages-first".

## Tầng

```
app → pages → widgets → features → entities → shared
```

| Tầng       | Chứa gì                                             | Ví dụ                      |
| ---------- | --------------------------------------------------- | -------------------------- |
| `app`      | Khởi động, provider, router, wiring, style toàn cục | `app/setup`, `app/routes`  |
| `pages`    | Một màn hình và mọi thứ chỉ nó dùng                 | `pages/contract-list`      |
| `widgets`  | Khối UI lớn dùng ở nhiều trang                      | `widgets/app-sidebar`      |
| `features` | Hành động người dùng dùng ở nhiều nơi               | `features/contract-upsert` |
| `entities` | Khái niệm nghiệp vụ: type, API, query, UI hiển thị  | `entities/contract`        |
| `shared`   | Không biết gì về nghiệp vụ                          | `shared/ui`, `shared/api`  |

`pages`, `widgets`, `features`, `entities` chia thành **slice** (thư mục con). `app` và `shared`
chia theo **segment**.

## Quy tắc import (lint ép)

| Quy tắc                                                | Công cụ                             |
| ------------------------------------------------------ | ----------------------------------- |
| Chỉ import tầng nằm dưới                               | `eslint-plugin-boundaries`          |
| Slice cùng tầng không import nhau                      | `eslint-plugin-boundaries`, Steiger |
| Entity A cần type của entity B                         | qua `entities/B/@x/A.ts`            |
| Chỉ import slice qua `index.ts`                        | `no-restricted-imports`, Steiger    |
| `axios` chỉ dùng trong `shared/api`                    | `no-restricted-imports`             |
| `useSearch`, `getRouteApi` chỉ trong `pages` và `app`  | `no-restricted-imports`             |
| `@mocks` chỉ dùng ở `app/main.tsx` và test             | `no-restricted-imports`             |
| `import.meta.env.VITE_*` chỉ đọc trong `shared/config` | `no-restricted-syntax`              |

Trong cùng slice dùng import tương đối; khác slice dùng alias `@/`.

## Đặt code ở đâu

| Câu hỏi                                    | Nơi đặt         |
| ------------------------------------------ | --------------- |
| Chỉ một trang dùng?                        | `pages/<page>/` |
| Khối UI lớn dùng ở ≥ 2 trang?              | `widgets/`      |
| Hành động (form, mutation) dùng ở ≥ 2 nơi? | `features/`     |
| Khái niệm nghiệp vụ?                       | `entities/`     |
| Không chứa nghiệp vụ, dùng mọi nơi?        | `shared/`       |

Mặc định đặt trong page, chỉ tách khi cần dùng lại. Ngoại lệ: API và query key của một entity
luôn ở entity vì cache key phải thống nhất.

## Segment trong slice

| Segment    | Nội dung                                     |
| ---------- | -------------------------------------------- |
| `ui/`      | Component React                              |
| `model/`   | Type, schema, mapper, hook chứa logic, store |
| `api/`     | Gọi API, query options                       |
| `config/`  | Hằng số cấu hình (ví dụ menu)                |
| `i18n/`    | Bản dịch của slice                           |
| `index.ts` | Public API                                   |

## Router và FSD

File trong `app/routes/` chỉ nối URL với page: `validateSearch`, `beforeLoad`, `loader`,
`staticData`, `component`. Widget và feature không đọc search params của route; page đọc rồi
truyền xuống.

## Thư mục ngoài `src`

| Thư mục    | Nội dung                               |
| ---------- | -------------------------------------- |
| `mocks/`   | Backend giả (MSW) cho dev, test và E2E |
| `tests/`   | Tiện ích test và test tích hợp         |
| `e2e/`     | Playwright                             |
| `openapi/` | Hợp đồng API                           |

## Wiring bằng injection

`shared` không import tầng trên. Khi `shared` cần hành vi nghiệp vụ, `app` truyền vào. Ví dụ
interceptor ở `shared/api/auth` nhận hàm `refresh` và `onSessionExpired` từ
`app/setup/setup-api-client.ts`.

## Auth

```
request 401
  └─ interceptor ─ token đã đổi so với token đã gửi? ─ có ─▶ gửi lại với token mới
        └─ không ─▶ refresh (single-flight trong tab)
              └─ Web Lock giữa các tab ─ kiểm tra lại ─▶ POST /auth/refresh
                    ├─ thành công: lưu vào memory, phát BroadcastChannel
                    ├─ 401/403: kết thúc phiên một lần, mọi tab về /login
                    └─ lỗi mạng: giữ phiên, request báo lỗi
```

Access token chỉ nằm trong memory; refresh token là cookie httpOnly do server quản lý.
Lý do: [ADR 0003](adr/0003-auth-token-and-refresh.md).

## Code splitting

Route được tách chunk tự động. Vì slice export qua barrel `index.ts`, việc tách chunk cần
`sideEffects` trong `package.json` và `lazyBarrel` trong `vite.config.ts`
([ADR 0006](adr/0006-barrels-and-code-splitting.md)). **File có side effect khi import** (đăng ký
toàn cục ở top level, chỉ được `import './x'`) phải được thêm vào `sideEffects`.
