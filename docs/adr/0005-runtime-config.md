# 0005. Cấu hình lúc chạy bằng env.js

Trạng thái: chấp nhận, 2026-12

## Bối cảnh

`VITE_*` bị đóng vào bundle lúc build, mỗi môi trường phải build riêng.

## Quyết định

`public/env.js` gán `window.__ENV__`, được sinh khi container khởi động. `shared/config/env.ts`
đọc theo thứ tự `window.__ENV__` → `VITE_*` → mặc định, validate bằng Zod.

## Liên quan

`public/boot.js` chạy trước mọi module để đặt `jitless` cho Zod, vì CSP cấm eval.

## Hệ quả

Build một lần, deploy nhiều môi trường. `env.js` không được cache và không chứa secret.
