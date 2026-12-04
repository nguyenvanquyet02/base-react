/**
 * Dấu vết lần refresh gần nhất, dùng chung giữa các tab (không chứa token).
 *
 * Web Locks và BroadcastChannel không đảm bảo thứ tự với nhau: một tab có thể bị 401 và nhận
 * lock TRƯỚC khi token mới từ tab khác tới nơi. Mỗi tab nhớ lần refresh mà nó đã thực sự nhận
 * token; nếu storage ghi một lần mới hơn thì token đang trên đường tới, cần chờ thay vì gọi
 * refresh lần nữa.
 */
export type RefreshMarker = {
  /** Tab này vừa nhận token mới từ server. Trả về id để gửi cho tab khác. */
  publish: () => string;
  /** Tab này đã nhận được token của lần refresh `id` từ tab khác. */
  acknowledge: (id: string) => void;
  /** Có lần refresh mà tab này chưa nhận được token. */
  hasUnseenRefresh: () => boolean;
};

const STORAGE_KEY = 'auth:last-refresh';

export function createRefreshMarker(key: string = STORAGE_KEY): RefreshMarker {
  // Các lần refresh trước khi tab mở thì không có gì để chờ
  let seen = localStorage.getItem(key);

  return {
    publish: () => {
      seen = `${Date.now()}:${Math.random()}`;
      localStorage.setItem(key, seen);
      return seen;
    },
    acknowledge: (id) => {
      seen = id;
    },
    hasUnseenRefresh: () => {
      const latest = localStorage.getItem(key);
      return latest !== null && latest !== seen;
    },
  };
}

export const refreshMarker: RefreshMarker = createRefreshMarker();
