export type PageItem = number | 'gap-start' | 'gap-end';

/** Tới ngưỡng này thì hiện đủ mọi số trang */
const SHOW_ALL_LIMIT = 7;

/**
 * Các mục của thanh phân trang: hai trang đầu, hai trang cuối, trang hiện tại và hai trang kề.
 * Ví dụ trang 1 trên 81: 1 2 3 … 80 81.
 */
export function getPageItems(page: number, pageCount: number): PageItem[] {
  const all = Array.from({ length: pageCount }, (_, index) => index + 1);
  if (pageCount <= SHOW_ALL_LIMIT) return all;

  const visible = new Set([1, 2, page - 1, page, page + 1, pageCount - 1, pageCount]);
  // Đứng ở rìa vẫn hiện đủ ba số liền nhau
  if (page <= 2) visible.add(3);
  if (page >= pageCount - 1) visible.add(pageCount - 2);

  return all.flatMap((value): PageItem[] => {
    if (visible.has(value)) return [value];
    const afterVisible = visible.has(value - 1);
    // Chỗ trống đúng một trang thì hiện luôn số, dấu … không tiết kiệm được gì
    if (afterVisible && visible.has(value + 1)) return [value];
    if (!afterVisible) return [];
    return [value < page ? 'gap-start' : 'gap-end'];
  });
}
