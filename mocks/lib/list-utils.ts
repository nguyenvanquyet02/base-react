/** So khớp không phân biệt hoa thường và dấu tiếng Việt: "nguyen" tìm ra "Nguyễn". */
export function normalize(text: string): string {
  return text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .replace(/đ/gi, 'd')
    .toLowerCase();
}

/** Cắt trang theo `page` và `pageSize` của mọi API danh sách. */
export function paginate<TItem>(items: TItem[], params: URLSearchParams) {
  const page = Number(params.get('page')) || 1;
  const pageSize = Number(params.get('pageSize')) || 20;
  return {
    data: items.slice((page - 1) * pageSize, page * pageSize),
    meta: { page, pageSize, total: items.length },
  };
}
