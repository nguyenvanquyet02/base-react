export type DateRangeValue = { from: Date | undefined; to: Date | undefined };

/** Một lần bấm trên lịch: lần đầu nhớ ngày bắt đầu, lần hai cho ra khoảng đã sắp thứ tự. */
export function pickRangeDay(
  start: Date | null,
  day: Date,
): { start: Date | null; range?: { from: Date; to: Date } } {
  if (!start) return { start: day };
  const range = day < start ? { from: day, to: start } : { from: start, to: day };
  return { start: null, range };
}
