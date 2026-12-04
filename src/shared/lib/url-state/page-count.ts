/** Danh sách rỗng vẫn tính là có một trang. */
export function getPageCount(total: number, pageSize: number): number {
  return Math.max(1, Math.ceil(total / pageSize));
}
