# Form

Mẫu: `features/contract-upsert` (form nhiều bước, có tải file).

- Schema Zod đặt ở `model/` của slice chứa form. Type bằng `z.input` và `z.output`:
  `useForm<Input, unknown, Output>`.
- Giới hạn trong schema khớp `openapi.yaml`.
- Ô trống báo "bắt buộc": đặt `.min(1)` trước `.min(n)`.
- Thông báo validate lấy từ `shared/i18n` (đã nối với Zod); không viết message trong schema.
- `FormField` lo label, lỗi, `aria-invalid`. Dùng control dựng sẵn trước khi tự ghép.

## Control dựng sẵn (`shared/ui/form-field`)

| Component            | Giá trị trong form | Ghi chú                                         |
| -------------------- | ------------------ | ----------------------------------------------- |
| `FormSelect`         | `string`           | Danh sách ngắn, cố định                         |
| `FormCombobox`       | `string \| null`   | Tìm qua API; nơi dùng giữ `search` và gọi query |
| `FormDatePicker`     | `Date \| null`     | Nửa đêm giờ địa phương                          |
| `FormDateTimePicker` | `Date \| null`     | Giờ địa phương                                  |
| `FormTextarea`       | `string`           |                                                 |
| `FormCheckboxGroup`  | `string[]`         |                                                 |
| `FormNumberInput`    | `number \| null`   | Nhận cả dấu phẩy thập phân                      |

Trường bắt buộc có thể đang là `null`: schema `z.number().nullable().pipe(z.number())` (tương tự
với `z.date()`, `z.string()`); `null` báo "bắt buộc".

```tsx
const [search, setSearch] = useState('');
const partners = useQuery(partnerQueries.list({ page: 1, pageSize: 20, q: search || undefined }));

<FormCombobox
  control={form.control}
  name="partnerId"
  label={t('fields.partner')}
  search={search}
  onSearchChange={setSearch}
  options={partners.data?.data.map((item) => ({ value: item.id, label: item.name }))}
  isFetching={partners.isFetching}
  isError={partners.isError}
  selectedLabel={partnerName}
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

## Form nhiều bước

- Một `useForm` và một schema cho cả form; danh sách field của từng bước khai báo ở `model/`
  (`contract-steps.ts`).
- Sang bước sau: `trigger(<field của bước>)`. Lỗi khi gửi (kể cả 422) đưa người dùng về bước sớm
  nhất có lỗi.
- File tải lên ngay khi chọn; form chỉ giữ `{ id, name, size }`. Đang tải thì khoá nút.

## Cảnh báo rời trang

- Form trên trang riêng: đặt `<UnsavedChangesGuard when={isDirty} />` (`shared/ui/unsaved-changes-guard`).
- Lưu xong rồi chuyển trang: `navigate({ ..., ignoreBlocker: true })`.
- Chuyển trang bắt buộc (phiên kết thúc) đã bỏ qua câu hỏi ở `app/setup/handle-session-end.ts`.
- Form trong dialog dùng cách hỏi lại khi đóng ở trên.
