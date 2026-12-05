# Git

## Nhánh

```
main      ← production (nhận từ release/* hoặc hotfix/*)
develop   ← staging, tích hợp hằng ngày
feat/<ticket>-<mô-tả-ngắn>   fix/…   chore/…   refactor/…   hotfix/…
```

| Merge                | Kiểu                                  | Lý do                             |
| -------------------- | ------------------------------------- | --------------------------------- |
| `feat/*` → `develop` | Squash                                | Mỗi merge request một commit      |
| `develop` → `main`   | Merge commit                          | Squash làm hai nhánh lệch lịch sử |
| `hotfix/*` → `main`  | Squash, rồi merge `main` về `develop` |                                   |

## Commit

Conventional Commits: `type(scope): subject`.

- type: `feat`, `fix`, `refactor`, `perf`, `test`, `docs`, `chore`, `ci`, `build`, `style`,
  `revert`.
- scope tuỳ chọn, thường là tên slice.
- subject viết thường, thể mệnh lệnh, ≤ 72 ký tự, không dấu chấm cuối.

Hook: pre-commit chạy lint-staged; commit-msg chạy commitlint. Không dùng `--no-verify`.

## Merge request

- Tiêu đề đúng Conventional Commits (squash dùng nó làm commit message; CI kiểm tra). Đổi tiêu
  đề xong phải chạy pipeline mới.
- Mô tả, link ticket, ảnh hoặc video khi đổi giao diện, checklist.
- 1 approve; **2 approve** nếu chạm `shared/api/auth`, `app/` hoặc config build.
- Nên dưới khoảng 400 dòng (không tính file sinh tự động).
- Nhánh `main` và `develop` được bảo vệ: không push thẳng, CI phải pass.
