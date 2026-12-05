# State

| Loại                | Lưu ở           | Ví dụ                                    | Cấm                              |
| ------------------- | --------------- | ---------------------------------------- | -------------------------------- |
| Server state        | TanStack Query  | danh sách, chi tiết, người dùng hiện tại | Copy vào Zustand hoặc `useState` |
| URL state           | Search params   | `page`, `pageSize`, `q`, filter, sort    | Giữ filter bằng `useState`       |
| Global client state | Zustand         | sidebar thu gọn, theme                   | Lưu dữ liệu server               |
| Local UI state      | `useState`      | dialog mở/đóng                           |                                  |
| Form state          | React Hook Form |                                          | Đồng bộ tay với `useState`       |

## URL state

1. Schema search params ở `pages/<page>/model`, trải `tableSearchShape` rồi thêm filter.
   Mọi field có `.catch()` để URL bị sửa tay không làm hỏng trang.
2. Route: `validateSearch` và `stripSearchParams(tableSearchDefaults)`.
3. Page: `useTableSearch({ search, navigate, total })`.

Hành vi có sẵn: đổi filter, sort hoặc số dòng thì về trang 1; gõ tìm kiếm dùng `replace`; trang
vượt quá trang cuối thì lùi về trang cuối; `?q=123` vẫn là chuỗi.

## Zustand

- Một store nhỏ cho một việc; đọc bằng selector.
- Cần giữ qua lần tải lại thì dùng `persist`.
- Không có `sessionStore`: token ở `shared/api/auth` (memory), người dùng hiện tại ở query cache.
