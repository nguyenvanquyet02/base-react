import { useEffect, useEffectEvent, useState } from 'react';

type UseDebouncedInputOptions = {
  /** Giá trị đang được áp dụng (ví dụ lấy từ URL) */
  value: string;
  /** Nhận giá trị đã trim sau khi người dùng ngừng gõ */
  onCommit: (value: string) => void;
  delay?: number | undefined;
};

/**
 * Ô nhập hiển thị ngay từng phím gõ nhưng chỉ báo ra ngoài sau `delay` ms. Khi `value` bị
 * đổi từ bên ngoài (Back/Forward, đặt lại bộ lọc), ô nhập đồng bộ lại và huỷ lần gửi đang chờ.
 */
export function useDebouncedInput({ value, onCommit, delay = 300 }: UseDebouncedInputOptions) {
  const [state, setState] = useState(() => ({ draft: value, seen: value, sent: value }));

  if (value !== state.seen) {
    // `value === sent` là phản hồi của chính ta: giữ nguyên những gì người dùng đang gõ tiếp
    setState({ seen: value, sent: value, draft: value === state.sent ? state.draft : value });
  }

  const pending = state.draft.trim();
  const commit = useEffectEvent((next: string) => {
    onCommit(next);
  });

  useEffect(() => {
    if (pending === state.sent) return undefined;
    const timer = setTimeout(() => {
      setState((current) => ({ ...current, sent: pending }));
      commit(pending);
    }, delay);
    return () => {
      clearTimeout(timer);
    };
  }, [pending, state.sent, delay]);

  const commitNow = (draft: string) => {
    const next = draft.trim();
    setState((current) => ({ ...current, draft, sent: next }));
    if (next !== state.sent) onCommit(next);
  };

  return {
    draft: state.draft,
    setDraft: (draft: string) => {
      setState((current) => ({ ...current, draft }));
    },
    /** Gửi ngay, ví dụ khi nhấn Enter */
    flush: () => {
      commitNow(state.draft);
    },
    clear: () => {
      commitNow('');
    },
  };
}
