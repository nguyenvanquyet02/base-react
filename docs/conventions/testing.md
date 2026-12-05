# Testing

| Loại                   | Vị trí                    | Công cụ              |
| ---------------------- | ------------------------- | -------------------- |
| Unit                   | cạnh file, `*.test.ts(x)` | Vitest               |
| Tích hợp (cả ứng dụng) | `tests/*.test.tsx`        | Testing Library, MSW |
| E2E                    | `e2e/*.spec.ts`           | Playwright           |

```bash
pnpm test
pnpm test:coverage
pnpm exec playwright install chromium   # một lần
pnpm e2e
```

## Quy tắc

- Tìm phần tử theo role, label, chữ người dùng thấy.
- Gọi API chưa mock trong test là lỗi. Ghi đè từng test bằng `server.use(...)`.
- Test tích hợp: `renderApp({ path, as: 'admin' })`, `cleanupApp()` trong `afterEach`.
- Không `sleep`; chờ điều kiện (`findBy*`, `waitFor`).
- Sửa bug thì viết test tái hiện trước.

## Cần test gì

| Thay đổi             | Tối thiểu                                               |
| -------------------- | ------------------------------------------------------- |
| Util, mapper, schema | Unit test                                               |
| Trang danh sách      | URL mặc định sạch; mở URL có filter ra đúng; phân quyền |
| Form                 | Validate, lỗi 422 đúng ô, không gửi hai lần             |
| Auth                 | Cả unit (`shared/api/auth`) và E2E                      |

## E2E

Chạy trên bản build ở mode `e2e` (có tách chunk, backend giả), cổng 4174. Điều khiển backend giả
qua các key trong `mocks/db/keys.ts`. Bản production không chứa mock.
