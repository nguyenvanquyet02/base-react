# Code style

Format và phần lớn quy tắc do Prettier, ESLint, Steiger ép. File này ghi phần máy không bắt được.

## Đặt tên

| Thứ             | Kiểu                        | Ví dụ                  |
| --------------- | --------------------------- | ---------------------- |
| File, thư mục   | `kebab-case`                | `user-form-dialog.tsx` |
| Component, type | `PascalCase`                | `UserFormDialog`       |
| Hook            | `useXxx`                    | `useToggleUserStatus`  |
| Zustand store   | `useXxxStore`               | `useThemeStore`        |
| Schema Zod      | `xxxSchema`                 | `userFormSchema`       |
| Hằng số         | `UPPER_SNAKE_CASE`          | `USER_ROLES`           |
| Callback prop   | `onXxx`                     | `onSaved`              |
| Boolean         | `isXxx`, `hasXxx`, `canXxx` | `isBusy`               |

Tên theo nghiệp vụ: `toUserListParams`, không `convertData`.

## TypeScript

- Không `any`. Hạn chế `as`: ưu tiên type guard, `find` trên danh sách hằng, hoặc Zod parse.
- `type` thay vì `interface` (ngoại trừ module augmentation).
- `noUncheckedIndexedAccess` đang bật: xử lý `undefined`, đừng dùng `!`.
- TypeScript giữ ở 6.x ([ADR 0007](../adr/0007-typescript-6.md)).

## Export và import

- Chỉ named export (config và route file là ngoại lệ do công cụ yêu cầu).
- `import * as z from 'zod'`.
- Thứ tự import do `simple-import-sort` sắp xếp.

## Comment

Viết tiếng Việt, giải thích **tại sao**: ràng buộc, bẫy, quyết định. Không mô tả lại code.

## Dependency

Ghim version chính xác. Thêm thư viện mới phải nêu lý do trong merge request. Nâng cấp qua
Renovate, mỗi đợt một merge request.
