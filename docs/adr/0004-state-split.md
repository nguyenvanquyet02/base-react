# 0004. Tách server state, URL state, client state

Trạng thái: chấp nhận, 2026-12

## Quyết định

Server state ở TanStack Query; filter và phân trang trên URL; Zustand chỉ cho global client
state. Không có store chứa phiên đăng nhập.

## Hệ quả

Copy URL là tái hiện được màn hình. Không phải đồng bộ giữa cache và store.
