# Utility và hook dùng chung

- Tìm trong `shared/lib` trước khi viết mới.
- Chỉ đưa lên `shared` khi có từ 2 nơi dùng; trước đó giữ trong slice.
- Hàm thuần, không phụ thuộc React nếu không cần, có unit test cạnh file.
- Mỗi nhóm là một thư mục trong `shared/lib` có `index.ts`.

| Có sẵn                                               | Ở đâu                    |
| ---------------------------------------------------- | ------------------------ |
| `cn`                                                 | `@/shared/lib/utils`     |
| `formatDate`, `formatDateTime` (theo ngôn ngữ)       | `@/shared/lib/format`    |
| `useTableSearch`, `tableSearchShape`, `getPageCount` | `@/shared/lib/url-state` |
| `useDebouncedInput`, `useIsMobile`                   | `@/shared/lib/hooks`     |
| `applyServerErrors`                                  | `@/shared/lib/form`      |
| Theme                                                | `@/shared/lib/theme`     |
| `env`, `ROUTES`, `PAGE_SIZES`                        | `@/shared/config`        |
| `getErrorMessage`, `toAppError`                      | `@/shared/api`           |
