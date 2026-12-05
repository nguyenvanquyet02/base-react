# 0003. Token trong memory, refresh single-flight giữa các tab

Trạng thái: chấp nhận, 2026-12. Phần cookie chờ backend xác nhận.

## Bối cảnh

Nhiều request và nhiều tab cùng nhận 401. Backend dự kiến xoay vòng refresh token, nên refresh
song song sẽ bị coi là dùng lại token cũ.

## Quyết định

- Access token ở memory; refresh token là cookie httpOnly, Secure, `Path=/api/auth`.
- Trong tab: một promise refresh dùng chung. Giữa các tab: Web Locks.
- So sánh token đã gửi với token hiện tại trước khi refresh.
- BroadcastChannel gửi token mới, đăng nhập, đăng xuất.
- Mỗi lần refresh có id ghi vào `localStorage` (không chứa token). Tab lấy được lock mà chưa
  nhận bản tin của lần refresh mới nhất sẽ chờ tối đa 1 giây, vì bản tin có thể đến sau lock.
- Chỉ kết thúc phiên khi server trả 401/403 cho refresh; lỗi mạng thì giữ phiên.
- Đăng xuất không liên lạc được server thì giữ phiên và báo người dùng, vì cookie vẫn còn
  hiệu lực.

## Hệ quả

- XSS không đọc được token từ storage.
- Mở tab mới tốn một lần gọi refresh (chưa làm xin token từ tab khác).
- Không có Web Locks (ví dụ truy cập qua http ngoài localhost) thì chỉ còn single-flight trong
  từng tab.
