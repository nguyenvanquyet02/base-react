---
name: commit
description: Tạo commit đúng quy ước của dự án (Conventional Commits). Chỉ dùng khi người dùng yêu cầu commit.
---

# Commit

Quy ước đầy đủ: `docs/conventions/git.md`.

1. `git status` và `git diff` để biết chính xác thay đổi. Không `git add` mù.
2. Đang ở `main` hoặc `develop` thì tạo nhánh `feat/<ticket>-<mô-tả>` (hoặc `fix/`, `chore/`,
   `refactor/`) trước, trừ khi người dùng bảo khác.
3. Không đưa vào commit: `.env.local`, secret, file build, thay đổi không liên quan.
4. Chạy `pnpm lint && pnpm typecheck && pnpm test`.
5. Message: `type(scope): subject`
   - type: feat, fix, refactor, perf, test, docs, chore, ci, build, style, revert
   - scope tuỳ chọn, thường là tên slice
   - subject viết thường, thể mệnh lệnh, ≤ 72 ký tự, không dấu chấm cuối
   - body (nếu cần) giải thích tại sao
6. Hook fail thì sửa nguyên nhân. Không dùng `--no-verify`.
7. Không push, không tạo merge request khi chưa được yêu cầu.
