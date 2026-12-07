---
name: create-entity
description: Tạo entity mới (type, API, query, mapper, UI hiển thị) trong src/entities theo mẫu entities/contract. Dùng khi thêm một khái niệm nghiệp vụ mới như Order, Product, Department.
---

# Tạo entity

Khuôn mẫu: `src/entities/contract`. Mở các file đó và làm cùng cấu trúc.

## Trước khi làm

- Entity chỉ đáng tạo khi có từ 2 nơi dùng, hoặc cần query key dùng chung.
- Endpoint và schema phải có trong `openapi/openapi.yaml`. Chưa có thì thêm (hoặc thay bằng
  Swagger của backend) rồi `pnpm gen:api`.

## Các bước

1. `model/types.ts`: domain model (tên field theo nghiệp vụ, ngày là `Date`), danh sách giá trị
   enum dạng `as const satisfies readonly Dto[]`, type tham số danh sách.
2. `model/mapper.ts` + test: DTO → domain, domain → DTO, đổi tên `fieldErrors` nếu khác tên.
3. `api/<x>-api.ts`: dùng `request` từ `@/shared/api`; chỉ file này và mapper chạm tới DTO.
4. `api/<x>-queries.ts`: `<x>Keys` (all, lists, list, details, detail) và `<x>Queries`
   (`queryOptions`, `signal`, `placeholderData: keepPreviousData` cho danh sách,
   `meta: { silent: true }` cho chi tiết).
5. `ui/`: chỉ component hiển thị (badge, avatar). Không mutation, không điều hướng.
6. `i18n/messages.ts` bằng `defineMessages(vi, en)`; thêm namespace vào
   `src/app/providers/resources.ts`.
7. `index.ts`: chỉ export những gì bên ngoài cần.
8. Backend giả: `mocks/db/<x>.ts`, `mocks/handlers/<x>.ts`, đăng ký trong
   `mocks/handlers/index.ts`. Kiểm tra theo thứ tự 401 → 403 → 404 → 422.

Entity cần tham chiếu entity khác: dùng `entities/<kia>/@x/<này>.ts`.

## Kiểm tra

`pnpm lint && pnpm steiger && pnpm typecheck && pnpm test`
