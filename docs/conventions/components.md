# Component

- Tối đa khoảng 200 dòng (lint). Tách logic sang hook trong `model/`.
- Props có type rõ ràng. Không truyền props quá 2 tầng: dùng composition (`children`,
  slot như `actions`).
- Component hiển thị ở `entities/*/ui` không tự gọi mutation hay điều hướng.

## shadcn

| Loại               | Vị trí                           | Được sửa?                                    |
| ------------------ | -------------------------------- | -------------------------------------------- |
| Primitive shadcn   | `shared/ui/*.tsx` (file phẳng)   | Hạn chế. Thêm variant qua `cva` nếu thật cần |
| Component của mình | `shared/ui/<tên>/` có `index.ts` | Có                                           |

Thêm primitive: `pnpm exec shadcn add <tên>`. Cập nhật:
`pnpm exec shadcn add <tên> --overwrite`, rồi `pnpm lint:fix && pnpm format`, xem lại diff.

## Component dùng chung có sẵn

| Component                     | Dùng cho                                |
| ----------------------------- | --------------------------------------- |
| `DataTable`                   | Bảng với sort và phân trang phía server |
| `SearchInput`                 | Ô tìm kiếm có debounce                  |
| `FormField`, `FormRootError`  | Ô nhập của React Hook Form              |
| `FormSelect`, `FormCombobox`… | Control dựng sẵn, xem [forms](forms.md) |
| `ConfirmDialog`               | Xác nhận hành động                      |
| `PageHeader`                  | Tiêu đề trang và nút chính              |
| `StatusView`                  | Trạng thái rỗng, trang lỗi              |
| `PageLoader`                  | Đang tải cả trang                       |

Tìm ở đây trước khi viết mới.

## Truy cập (a11y)

- Nút chỉ có icon phải có `aria-label`.
- Control phải có tên: `FieldLabel` hoặc `aria-label`.
- Menu mở dialog: `DropdownMenu modal={false}`.
- Test tìm phần tử theo role và tên; tìm không được thường là lỗi a11y.

## Danh mục component

Chạy `pnpm dev` rồi mở `/design-system` (mục "Design system" ở sidebar) để xem mọi component,
form control và tiện ích đang có. Trang chỉ có ở bản dev.

Thêm module vào `shared/ui` hoặc slice mới ở `widgets`, `features`, `entities` thì thêm mục vào
`pages/design-system/model/catalog.ts`, mô tả vào `i18n/messages.ts` và bản chạy thử vào
`ui/sections/`. `catalog.test.ts` báo lỗi nếu quên thêm vào danh mục.
