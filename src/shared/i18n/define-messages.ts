/** Cùng cấu trúc key với bản gốc, giá trị là chuỗi bất kỳ. */
export type Translation<TMessages> = {
  readonly [Key in keyof TMessages]: TMessages[Key] extends string
    ? string
    : Translation<TMessages[Key]>;
};

/**
 * Khai báo bản dịch của một namespace. Tiếng Việt là bản gốc: thiếu hoặc thừa key ở
 * tiếng Anh là lỗi type.
 */
export function defineMessages<const TMessages>(
  vi: TMessages,
  en: NoInfer<Translation<TMessages>>,
) {
  return { vi, en };
}
