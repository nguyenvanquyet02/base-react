const DARK_QUERY = '(prefers-color-scheme: dark)';

let isSystemDark = false;
const lists = new Set<FakeMediaQueryList>();

class FakeMediaQueryList extends EventTarget {
  constructor(readonly media: string) {
    super();
  }

  get matches(): boolean {
    return this.media === DARK_QUERY && isSystemDark;
  }
}

/** jsdom không có matchMedia: bản giả cho phép test đổi theme của hệ điều hành. */
export function installMatchMedia(): void {
  window.matchMedia = (query: string) => {
    const list = new FakeMediaQueryList(query);
    lists.add(list);
    // Chỉ giả lập phần ứng dụng dùng: media, matches và sự kiện change
    return list as unknown as MediaQueryList;
  };
}

export function setSystemDark(isDark: boolean): void {
  isSystemDark = isDark;
  for (const list of lists) list.dispatchEvent(new Event('change'));
}

export function resetMatchMedia(): void {
  isSystemDark = false;
  lists.clear();
}
