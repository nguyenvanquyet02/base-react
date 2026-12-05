---
name: review-fsd
description: Review thay đổi theo kiến trúc FSD và convention của dự án, tập trung vào những gì lint không bắt được. Dùng trước khi mở merge request hoặc khi được nhờ review.
---

# Review FSD

1. Lấy diff: `git diff develop...HEAD` (hoặc thay đổi chưa commit).
2. Chạy `pnpm lint && pnpm steiger && pnpm typecheck && pnpm test`.
3. Đối chiếu với module mẫu `contracts` và kiểm tra:

**Đặt code**

- Code một trang dùng bị đẩy lên features/entities/shared quá sớm?
- `shared` có biết gì về nghiệp vụ không?
- `index.ts` export thừa?

**State và dữ liệu**

- Server state bị copy sang `useState`/Zustand?
- Filter hay phân trang nằm ngoài URL?
- DTO lọt vào UI thay vì qua mapper?
- Query key thiếu tham số; `queryFn` thiếu `signal`?
- Mutation quên invalidate; optimistic update thiếu rollback?

**Form, lỗi, quyền**

- Lỗi 422 có hiện đúng ô? Có chặn double-submit?
- Route mới có `staticData.permission`; menu và `<Can>` khớp?

**UI**

- Chữ hardcode ngoài `t()`; thiếu bản tiếng Anh?
- Sửa trực tiếp primitive shadcn?
- Nút chỉ có icon thiếu `aria-label`?

**Test và bảo mật**

- Hành vi mới có test; API mới có handler mock?
- Token hay dữ liệu cá nhân bị log hoặc lưu storage; secret trong `VITE_*`?
- Chạm `shared/api/auth`, `app/` hoặc config build: cần 2 người approve và chạy `pnpm e2e`.

Báo cáo: mỗi phát hiện ghi file, dòng, hậu quả cụ thể và cách sửa; xếp theo mức nghiêm trọng.
