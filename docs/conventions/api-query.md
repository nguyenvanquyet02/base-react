# API và TanStack Query

Mẫu: `entities/user`.

## Luồng dữ liệu

```
openapi.yaml ──gen:api──▶ DTO (ApiSchemas) ──mapper──▶ domain model ──▶ UI
```

- Gọi API chỉ bằng `request` từ `@/shared/api`; mọi lỗi trả về là `AppError`.
- Backend đổi tên field thì chỉ sửa mapper.

## Query

- `queryOptions` + key factory (`all → lists → list(params)`, `details → detail(id)`).
- `queryFn` truyền `signal`.
- Danh sách: `placeholderData: keepPreviousData`.
- Ngoài component dùng `queryClient.query(options)`:

| Cần                            | Viết                                                           |
| ------------------------------ | -------------------------------------------------------------- |
| Lấy dữ liệu (theo `staleTime`) | `await queryClient.query(options)`                             |
| Có cache là dùng               | `await queryClient.query({ ...options, staleTime: 'static' })` |
| Prefetch không chờ             | `void queryClient.query(options).catch(() => undefined)`       |

## Mặc định (`app/providers/query-client.ts`)

`staleTime` 30 giây; không refetch khi focus cửa sổ; không retry lỗi 4xx; mutation không retry.

## Mutation

- Thành công: `setQueryData` chi tiết, `invalidateQueries` danh sách.
- Optimistic chỉ cho thao tác nhẹ, phải có rollback (xem `use-toggle-user-status.ts`).
- Đăng xuất hoặc đổi người dùng thì `queryClient.clear()` (đã làm sẵn).

## Lỗi

| Tình huống                     | Hiển thị                            |
| ------------------------------ | ----------------------------------- |
| Query hoặc mutation lỗi        | Toast chung                         |
| `meta: { silent: true }`       | Nơi gọi tự hiển thị                 |
| Loader hoặc suspense query lỗi | Error boundary: 403, 404, trang lỗi |
| 401                            | Luồng auth xử lý, không toast       |
| 403                            | Không refresh, không đăng xuất      |

## Hợp đồng đang giả định

`openapi/openapi.yaml` là giả định của frontend, chờ backend xác nhận. Có Swagger thật thì thay
file, `pnpm gen:api`, sửa mapper và mock theo lỗi type.
