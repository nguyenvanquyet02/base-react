# Form

Mẫu: `features/user-upsert`.

- Schema Zod đặt ở `model/` của slice chứa form. Type bằng `z.input` và `z.output`:
  `useForm<Input, unknown, Output>`.
- Giới hạn trong schema khớp `openapi.yaml`.
- Ô trống báo "bắt buộc": đặt `.min(1)` trước `.min(n)`.
- Thông báo validate lấy từ `shared/i18n` (đã nối với Zod); không viết message trong schema.
- `FormField` lo label, lỗi, `aria-invalid`. Với `Select`, bỏ qua `onValueChange('')`
  (xem `user-select-field.tsx`).

## Gửi form

- `applyServerErrors(form, error)`: `fieldErrors` vào đúng ô, phần còn lại vào `FormRootError`.
- Mutation đặt `meta: { silent: true }` để không hiện thêm toast.
- Khoá nút khi `isSubmitting || mutation.isPending`.
- Lưu xong `form.reset(...)` để `isDirty` về false.

## Form trong dialog

- Nội dung unmount khi đóng, nên mở lại là form sạch.
- Đang sửa dở thì hỏi trước khi đóng; đang gửi thì không cho đóng.
- Sửa dữ liệu server: truyền `values` kèm `resetOptions: { keepDirtyValues: true }`.
