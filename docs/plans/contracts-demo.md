# Kế hoạch: 4 màn kiểm chứng base (module Hợp đồng)

Đã chốt: nghiệp vụ Hợp đồng; thêm tài khoản `sales@`; không có field "Người phụ trách";
đưa `feat/form-controls` vào `develop` rồi tạo nhánh `feat/contracts-demo`; chưa commit.

## 1. Nghiệp vụ

| Field         | Kiểu                                   | Control              | Ràng buộc                                            |
| ------------- | -------------------------------------- | -------------------- | ---------------------------------------------------- |
| `code`        | string                                 | Input                | Bắt buộc, 3–30 `[A-Z0-9-]`, tự viết hoa, không trùng |
| `title`       | string                                 | Input                | 3–200                                                |
| `partnerName` | string                                 | Input                | 2–200                                                |
| `type`        | `sale \| purchase \| service \| labor` | `FormSelect`         | Bắt buộc                                             |
| `value`       | number (VND)                           | `FormNumberInput`    | Nguyên, > 0, ≤ 10¹³                                  |
| `signedAt`    | ngày                                   | `FormDatePicker`     | Bắt buộc; API `YYYY-MM-DD`                           |
| `startsAt`    | ngày giờ                               | `FormDateTimePicker` | Bắt buộc; API ISO date-time                          |
| `endsAt`      | ngày giờ \| null                       | `FormDateTimePicker` | Nếu có thì sau `startsAt`                            |
| `note`        | string \| null                         | `FormTextarea`       | ≤ 1000                                               |
| `status`      | `pending \| approved \| cancelled`     | không có             | Tạo mới là `pending`                                 |

Quy tắc: sửa và duyệt chỉ khi `pending`; huỷ khi `pending` hoặc `approved`, bắt buộc có lý do.

Quyền: `contract.read|create|update|approve|cancel`. Tài khoản: `admin` tất cả; `staff` chỉ
đọc; `guest` không có; `sales` đọc, tạo, sửa.

## 2. API và mock

| Endpoint                       | Quyền              | Ghi chú                                                                                                                              |
| ------------------------------ | ------------------ | ------------------------------------------------------------------------------------------------------------------------------------ |
| `GET /contracts`               | `contract.read`    | `page`, `pageSize`, `q`, `status`, `signedFrom`, `signedTo` (cả hai đầu), `sortBy` = `signedAt\|value\|code\|createdAt`, `sortOrder` |
| `POST /contracts`              | `contract.create`  | 201; 422                                                                                                                             |
| `GET /contracts/{id}`          | `contract.read`    | 404                                                                                                                                  |
| `PATCH /contracts/{id}`        | `contract.update`  | 404; 409; 422                                                                                                                        |
| `POST /contracts/{id}/approve` | `contract.approve` | 409                                                                                                                                  |
| `POST /contracts/{id}/cancel`  | `contract.cancel`  | `{ reason }`; 409; 422                                                                                                               |

Mock: khoảng 64 bản ghi cố định, key `mock:contracts`, kiểm tra theo thứ tự
401 → 403 → 404 → 409 → 422.

## 3. Bổ sung `shared`

- S1 `shared/lib/date`: `toIsoDate`, `parseIsoDate` theo giờ địa phương.
- S2 `shared/lib/url-state`: `isoDateParam`.
- S3 `shared/lib/format`: `formatCurrency`.
- S4 `shared/ui/form-field`: `FormDateTimePicker`.
- S5 `shared/ui/date-range-picker`.
- S6 `shared/ui/unsaved-changes-guard` (`useBlocker` + `beforeunload` + `ConfirmDialog`).
- S7 `app/setup/handle-session-end.ts`: `ignoreBlocker: true`.

Kèm catalog design system và docs.

## 4. Cấu trúc

- `entities/contract`: api, queries, types, mapper, rules, status badge, i18n.
- `features/contract-upsert`: schema, hooks, `ContractForm` (kèm `UnsavedChangesGuard`).
- `pages/contract-list`, `contract-detail` (gồm Duyệt/Huỷ), `contract-new`, `contract-edit`.
- Route `_app/contracts/`: `route`, `index`, `new`, `$contractId/{route,index,edit}`.

## 5. Màn hình

- Đăng nhập: giữ logic; thêm `sales@` vào `DemoAccounts`; thêm test.
- Danh sách: cột Mã, Tên, Đối tác, Loại, Giá trị, Ngày ký, Trạng thái; sort Mã, Giá trị, Ngày ký;
  mặc định ngày ký mới nhất. Lọc trên URL; `from > to` thì đổi chỗ.
- Tạo/sửa: dùng chung form; cảnh báo rời trang; lưu xong `ignoreBlocker`; hợp đồng không còn
  `pending` thì trang sửa hiện `StatusView`.
- Chi tiết: nút Sửa/Duyệt/Huỷ theo quyền và trạng thái; lịch sử; huỷ có lý do 5–500; 409 thì
  toast và tải lại.

## 6. Test

Unit cho S1–S3, rules, mapper, schema form, search schema. Tích hợp `tests/contracts.test.tsx`.
E2E `e2e/contracts.spec.ts` (deep link qua đăng nhập, `beforeunload`, ma trận quyền).

## 7. Phase

P1 S1–S3 · P2 S4–S7 · P3 OpenAPI + mock · P4 entity · P5 danh sách · P6 tạo/sửa ·
P7 chi tiết · P8 test đăng nhập + E2E · P9 rà soát (`pnpm check`, `pnpm build`, chạy thử, review).

Mỗi phase kết thúc bằng `pnpm lint && pnpm typecheck && pnpm test`.

## 8. Kết quả và chỗ khác kế hoạch

Đã làm xong P1–P9.

Khác kế hoạch:

- Không có `toContractError`: tên field của DTO trùng domain nên lỗi 422 gắn thẳng vào form.
- Nút "Thêm hợp đồng" và link ở cột Mã được nối ở P6, P7 vì route đích chưa có ở P5.
- P6 tạo trước trang chi tiết tối giản để form có nơi chuyển tới; P7 hoàn thiện.
- Bộ lọc tên là "Khoảng ngày ký" để không trùng tên nút sort cột "Ngày ký".
- Nút Back chỉ kiểm bằng E2E: history trong memory của router không chặn Back.
- Nới ô lịch ở `DateRangePicker` và `DatePickerInput` để tên thứ tiếng Việt không dính nhau.

Hạn chế còn lại:

- Ô giờ dùng `<input type="time">` nên 12/24 giờ theo ngôn ngữ trình duyệt, không theo ngôn ngữ app.
- Bỏ "Hiệu lực đến" bằng cách bấm lại ngày đang chọn; chưa có nút xoá riêng.
- `DateRangePicker` chỉ chọn được khoảng đủ hai đầu; khoảng một đầu chỉ có khi gõ URL.
- Đăng xuất chủ động khi form đang sửa dở không hỏi lại (theo S7).
