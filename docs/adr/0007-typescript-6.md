# 0007. Giữ TypeScript 6.x

Trạng thái: chấp nhận, 2026-12

## Bối cảnh

Tại thời điểm dựng base, `typescript-eslint` chưa hỗ trợ TypeScript 7.

## Quyết định

Ghim TypeScript 6.0.3.

## Hệ quả

Lint có type information hoạt động. Xem lại khi `typescript-eslint` hỗ trợ bản 7; một số
`peerDependencyRules` trong `pnpm-workspace.yaml` cần rà lại cùng lúc.
