# Utility và hook dùng chung

- Tìm trong `shared/lib` trước khi viết mới.
- Chỉ đưa lên `shared` khi có từ 2 nơi dùng; trước đó giữ trong slice.
- Hàm thuần, không phụ thuộc React nếu không cần, có unit test cạnh file.
- Mỗi nhóm là một thư mục trong `shared/lib` có `index.ts`.

| Có sẵn                                               | Ở đâu                    |
| ---------------------------------------------------- | ------------------------ |
| `cn`                                                 | `@/shared/lib/utils`     |
| `formatDate`, `formatDateTime`, `formatCurrency`     | `@/shared/lib/format`    |
| `formatFileSize`                                     | `@/shared/lib/format`    |
| `saveBlob` (lưu dữ liệu thành file tải về)           | `@/shared/lib/download`  |
| `toIsoDate`, `parseIsoDate` (ngày không kèm giờ)     | `@/shared/lib/date`      |
| `isoDateParam` (ngày trên URL)                       | `@/shared/lib/url-state` |
| `useTableSearch`, `tableSearchShape`, `getPageCount` | `@/shared/lib/url-state` |
| `useDebouncedInput`, `useIsMobile`                   | `@/shared/lib/hooks`     |
| `applyServerErrors`                                  | `@/shared/lib/form`      |
| Theme                                                | `@/shared/lib/theme`     |
| `env`, `ROUTES`, `PAGE_SIZES`                        | `@/shared/config`        |
| `getErrorMessage`, `toAppError`                      | `@/shared/api`           |
