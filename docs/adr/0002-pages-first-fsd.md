# 0002. FSD theo cách pages-first

Trạng thái: chấp nhận, 2026-12

## Bối cảnh

Team 5–8 người. Chia mỗi hành động thành một feature tạo nhiều slice rỗng và tranh cãi.

## Quyết định

FSD v2.1: code mặc định ở page, chỉ tách khi dùng từ 2 nơi. API và query key của entity luôn ở
entity. Ép bằng ESLint boundaries và Steiger.

## Hệ quả

- Ít file hơn; phải chủ động tách khi nơi dùng thứ hai xuất hiện.
- Code vi phạm tầng làm lint và CI fail.
