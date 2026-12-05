# 0006. Barrel và code splitting

Trạng thái: chấp nhận, 2026-12

## Bối cảnh

Slice export qua `index.ts`. `app` import tĩnh bản dịch và schema từ barrel của page, khiến
bundler gộp cả component trang vào chunk chính, vô hiệu `autoCodeSplitting`.

## Quyết định

Khai báo `sideEffects` trong `package.json` và bật `experimental.lazyBarrel` của Rolldown.

## Hệ quả

- Trang được tách chunk đúng. E2E chạy trên bản build để phát hiện code bị loại nhầm.
- Module có side effect chỉ được `import './x'` phải khai trong `sideEffects`.
- `lazyBarrel` là tuỳ chọn thử nghiệm, dự kiến thành mặc định: khi nâng Vite, kiểm tra kích
  thước chunk.
