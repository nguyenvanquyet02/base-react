---
name: create-page
description: Tạo trang mới gồm route, search params trên URL, page và bảng dữ liệu theo mẫu pages/user-list. Dùng khi thêm màn hình danh sách, chi tiết hoặc tạo mới.
---

# Tạo trang

Khuôn mẫu:

| Loại trang | Route                               | Page                |
| ---------- | ----------------------------------- | ------------------- |
| Danh sách  | `app/routes/_app/users/index.tsx`   | `pages/user-list`   |
| Chi tiết   | `app/routes/_app/users/$userId.tsx` | `pages/user-detail` |
| Tạo mới    | `app/routes/_app/users/new.tsx`     | `pages/user-new`    |

## Các bước

1. `pages/<tên>/`: `ui/<tên>-page.tsx`, `model/`, `i18n/messages.ts`, `index.ts`.
2. Trang danh sách:
   - `model/search-schema.ts`: `z.object({ ...tableSearchShape, <filter>, sortBy: z.enum(...) })`,
     mọi filter có `.optional().catch(undefined)`; hàm chọn tham số API (như `toUserListParams`).
   - `model/use-<x>-list.ts`: `useQuery` + `useTableSearch` (không truyền `total` khi
     `isPlaceholderData`).
   - Cột: `createDataTableColumnHelper`; cột sort được đặt `enableSorting: true`, `id` trùng
     `sortBy` của API. Bọc trong `useMemo`.
   - `SearchInput` cho từ khoá, `setFilter` cho filter, `DataTable` cho bảng.
3. Route:
   - Danh sách: `validateSearch`, `stripSearchParams(tableSearchDefaults)`, `loaderDeps`,
     loader `void queryClient.query(...).catch(...)` (không await).
   - Chi tiết: loader `await queryClient.query({ ...options, staleTime: 'static' })`, page dùng
     `useSuspenseQuery`.
   - `staticData`: `title: () => i18n.t(...)` và `permission`.
4. Đăng ký namespace trong `app/providers/resources.ts`; đường dẫn dùng ngoài `Link` thêm vào
   `shared/config/routes.ts`; mục menu thêm vào `widgets/app-sidebar/config/navigation.ts` với
   cùng `permission`.
5. `routeTree.gen.ts` được sinh khi `pnpm dev` hoặc `pnpm build` chạy. Không sửa tay.

## Test

Thêm test tích hợp như `tests/users.test.tsx`: URL mặc định sạch, mở URL có filter ra đúng kết
quả, người thiếu quyền bị chuyển sang `/403`.

## Kiểm tra

`pnpm build && pnpm check`
