# Form

Mẫu: `features/user-upsert`.

- Schema Zod đặt ở `model/` của slice chứa form. Type bằng `z.input` và `z.output`:
  `useForm<Input, unknown, Output>`.
- Giới hạn trong schema khớp `openapi.yaml`.
- Ô trống báo "bắt buộc": đặt `.min(1)` trước `.min(n)`.
- Thông báo validate lấy từ `shared/i18n` (đã nối với Zod); không viết message trong schema.
- `FormField` lo label, lỗi, `aria-invalid`. Dùng control dựng sẵn trước khi tự ghép.

## Control dựng sẵn (`shared/ui/form-field`)

| Component           | Giá trị trong form | Ghi chú                                         |
| ------------------- | ------------------ | ----------------------------------------------- |
| `FormSelect`        | `string`           | Danh sách ngắn, cố định                         |
| `FormCombobox`      | `string \| null`   | Tìm qua API; nơi dùng giữ `search` và gọi query |
| `FormDatePicker`    | `Date \| null`     | Nửa đêm giờ địa phương                          |
| `FormTextarea`      | `string`           |                                                 |
| `FormCheckboxGroup` | `string[]`         |                                                 |
| `FormNumberInput`   | `number \| null`   | Nhận cả dấu phẩy thập phân                      |

Trường bắt buộc có thể đang là `null`: schema `z.number().nullable().pipe(z.number())` (tương tự
với `z.date()`, `z.string()`); `null` báo "bắt buộc".

```tsx
const [search, setSearch] = useState('');
const users = useQuery(userQueries.list({ page: 1, pageSize: 20, q: search || undefined }));

<FormCombobox
  control={form.control}
  name="managerId"
  label={t('fields.manager')}
  search={search}
  onSearchChange={setSearch}
  options={users.data?.data.map((user) => ({ value: user.id, label: user.name }))}
  isFetching={users.isFetching}
  isError={users.isError}
  selectedLabel={managerName}
/>;
```

## Gửi form

- `applyServerErrors(form, error)`: `fieldErrors` vào đúng ô, phần còn lại vào `FormRootError`.
- Mutation đặt `meta: { silent: true }` để không hiện thêm toast.
- Khoá nút khi `isSubmitting || mutation.isPending`.
- Lưu xong `form.reset(...)` để `isDirty` về false.

## Form trong dialog

- Nội dung unmount khi đóng, nên mở lại là form sạch.
- Đang sửa dở thì hỏi trước khi đóng; đang gửi thì không cho đóng.
- Sửa dữ liệu server: truyền `values` kèm `resetOptions: { keepDirtyValues: true }`.
