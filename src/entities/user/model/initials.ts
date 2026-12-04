/** Chữ cái đầu của từ đầu và từ cuối: "Nguyễn Văn An" → "NA". Bỏ qua số và ký hiệu. */
export function initials(name: string): string {
  const words = name.split(/\s+/).filter((word) => /^\p{L}/u.test(word));
  const picked = words.length > 1 ? [words[0], words.at(-1)] : words;
  return picked.map((word) => word?.charAt(0).toUpperCase()).join('');
}
