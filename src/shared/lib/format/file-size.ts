const KILO = 1024;

/** 500 B, 12 KB, 1.5 MB */
export function formatFileSize(bytes: number): string {
  if (bytes < KILO) return `${bytes} B`;
  // Xét sau khi làm tròn, nếu không sát 1 MB sẽ hiện "1024 KB"
  const kilobytes = Math.round(bytes / KILO);
  if (kilobytes < KILO) return `${kilobytes} KB`;
  return `${Number((bytes / (KILO * KILO)).toFixed(1))} MB`;
}
