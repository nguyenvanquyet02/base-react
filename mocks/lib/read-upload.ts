const encoder = new TextEncoder();

function indexOfBytes(source: Uint8Array, target: Uint8Array, from = 0): number {
  for (let start = from; start <= source.length - target.length; start += 1) {
    if (target.every((byte, offset) => source[start + offset] === byte)) return start;
  }
  return -1;
}

/**
 * Đọc request multipart chỉ có một file. Không dùng `request.formData()`: khi test, jsdom thay
 * class `File` toàn cục làm bộ đọc của Node báo lỗi.
 */
export async function readUpload(request: Request) {
  const boundary = /boundary=(.+)$/.exec(request.headers.get('content-type') ?? '')?.[1];
  if (!boundary) return undefined;
  const body = new Uint8Array(await request.arrayBuffer());
  const headerEnd = indexOfBytes(body, encoder.encode('\r\n\r\n'));
  if (headerEnd === -1) return undefined;
  const name = /filename="([^"]*)"/.exec(new TextDecoder().decode(body.slice(0, headerEnd)))?.[1];
  const start = headerEnd + 4;
  const end = indexOfBytes(body, encoder.encode(`\r\n--${boundary}`), start);
  return name && end !== -1 ? { name, bytes: body.slice(start, end) } : undefined;
}
