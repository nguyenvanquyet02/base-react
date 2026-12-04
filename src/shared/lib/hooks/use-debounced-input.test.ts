import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { useDebouncedInput } from './use-debounced-input';

function setup(initial = '') {
  const onCommit = vi.fn();
  const view = renderHook(({ value }) => useDebouncedInput({ value, onCommit }), {
    initialProps: { value: initial },
  });
  return {
    onCommit,
    input: () => view.result.current,
    type: (draft: string) => {
      act(() => {
        view.result.current.setDraft(draft);
      });
    },
    wait: (ms: number) => {
      act(() => {
        vi.advanceTimersByTime(ms);
      });
    },
    setValue: (value: string) => {
      view.rerender({ value });
    },
    unmount: view.unmount,
  };
}

describe('useDebouncedInput', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('chỉ gửi một lần sau khi ngừng gõ 300ms', () => {
    const field = setup();

    field.type('a');
    field.wait(200);
    field.type('an');
    field.wait(299);
    expect(field.onCommit).not.toHaveBeenCalled();

    field.wait(1);
    expect(field.onCommit).toHaveBeenCalledExactlyOnceWith('an');
  });

  it('giữ phần đang gõ khi nhận lại chính giá trị vừa gửi', () => {
    const field = setup();
    field.type('an');
    field.wait(300);
    field.type('an b');

    field.setValue('an');

    expect(field.input().draft).toBe('an b');
    field.wait(300);
    expect(field.onCommit).toHaveBeenLastCalledWith('an b');
  });

  it('giá trị đổi từ bên ngoài thì đồng bộ và huỷ lần gửi đang chờ', () => {
    const field = setup('cũ');
    field.type('đang gõ');

    field.setValue('mới');
    field.wait(1000);

    expect(field.input().draft).toBe('mới');
    expect(field.onCommit).not.toHaveBeenCalled();
  });

  it('flush gửi ngay và không gửi lại lần nữa', () => {
    const field = setup();
    field.type(' an ');

    act(() => {
      field.input().flush();
    });
    field.wait(1000);

    expect(field.onCommit).toHaveBeenCalledExactlyOnceWith('an');
  });

  it('chỉ thêm khoảng trắng thì không gửi', () => {
    const field = setup('an');

    field.type('an  ');
    field.wait(1000);

    expect(field.onCommit).not.toHaveBeenCalled();
  });

  it('unmount thì huỷ lần gửi đang chờ', () => {
    const field = setup();
    field.type('an');

    field.unmount();
    vi.advanceTimersByTime(1000);

    expect(field.onCommit).not.toHaveBeenCalled();
  });
});
