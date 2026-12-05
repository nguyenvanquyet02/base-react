/** Lưu dữ liệu đã có trong bộ nhớ thành file tải về của trình duyệt. */
export function saveBlob(blob: Blob, fileName: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  link.click();
  // Trình duyệt cần URL còn sống tới sau khi bắt đầu tải
  setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 0);
}
