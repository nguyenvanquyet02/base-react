/** Chạy tuần tự các thao tác làm thay đổi phiên (login, refresh, logout) giữa mọi tab. */
export type AuthLock = <TResult>(task: () => Promise<TResult>) => Promise<TResult>;

const LOCK_NAME = 'auth:session';

export const withAuthLock: AuthLock = <TResult>(task: () => Promise<TResult>) => {
  // Web Locks chỉ có trong secure context (https hoặc localhost). Thiếu thì mỗi tab
  // vẫn single-flight, chỉ không phối hợp được giữa các tab.
  if (!('locks' in navigator)) return task();
  return navigator.locks.request(LOCK_NAME, task) as Promise<TResult>;
};
