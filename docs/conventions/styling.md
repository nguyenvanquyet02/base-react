# Style và theme

- Tailwind v4; token màu là CSS variables trong `app/styles/globals.css`.
- **Chỉ dùng token**: `bg-background`, `text-foreground`, `text-muted-foreground`, `bg-primary`,
  `border-border`. Màu bảng Tailwind (`bg-white`, `text-gray-900`) bị lint chặn.
- Ghép class bằng `cn()`. Biến thể bằng `cva`.
- Không viết CSS riêng nếu Tailwind làm được.
- Mobile trước: kiểm tra ở bề rộng 390px, bảng rộng phải cuộn bên trong khung.

## Theme

- Ba chế độ light, dark, system; lưu `localStorage['theme']`; đồng bộ giữa các tab.
- Inline script trong `index.html` gắn class `dark` trước khi bundle chạy. Logic phải khớp
  `shared/lib/theme/theme.ts` (có test kiểm tra). **Sửa script thì phải cập nhật hash CSP của
  nginx.**
- Màu mới: thêm token ở cả `:root` và `.dark`.
