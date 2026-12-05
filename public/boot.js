// Chạy trước mọi module của ứng dụng (script thường, không đi qua bundler).
//
// CSP của production cấm eval. Zod thử `new Function` để tăng tốc; dù tự bắt lỗi, trình duyệt
// vẫn ghi nhận vi phạm CSP. Cờ này phải có trước khi schema đầu tiên được tạo, mà thứ tự chạy
// giữa các chunk không bảo đảm được điều đó. `__zod_globalConfig` là nơi Zod giữ cấu hình
// toàn cục (tests/deployment.test.ts kiểm tra khi nâng version).
window.__zod_globalConfig = { jitless: true };
