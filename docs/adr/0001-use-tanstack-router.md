# 0001. Dùng TanStack Router (file-based)

Trạng thái: chấp nhận, 2026-12

## Bối cảnh

Filter, tìm kiếm, phân trang phải nằm trên URL và có type.

## Quyết định

TanStack Router với route file-based trong `app/routes`, search params validate bằng Zod,
`autoCodeSplitting`.

## Hệ quả

- Search params sai type bị compiler bắt; `Link` kiểm tra đường dẫn.
- `routeTree.gen.ts` được sinh và commit.
- Tên file route theo quy định của router, là ngoại lệ của `kebab-case`.
