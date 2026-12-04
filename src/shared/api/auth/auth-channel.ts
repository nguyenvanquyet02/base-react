export type AuthMessage =
  | { type: 'TOKEN_REFRESHED'; accessToken: string; expiresIn: number; refreshId: string }
  | { type: 'LOGIN'; userId: string }
  | { type: 'LOGOUT' };

export type AuthChannel = {
  post: (message: AuthMessage) => void;
  /** Chỉ nhận message từ tab khác. Trả về hàm huỷ đăng ký. */
  subscribe: (listener: (message: AuthMessage) => void) => () => void;
  close: () => void;
};

export function createAuthChannel(name = 'auth'): AuthChannel {
  // BroadcastChannel không gửi lại cho chính instance đã post
  const channel = new BroadcastChannel(name);

  return {
    post: (message) => {
      channel.postMessage(message);
    },
    subscribe: (listener) => {
      const handle = (event: MessageEvent<AuthMessage>) => {
        listener(event.data);
      };
      channel.addEventListener('message', handle);
      return () => {
        channel.removeEventListener('message', handle);
      };
    },
    close: () => {
      channel.close();
    },
  };
}

export const authChannel: AuthChannel = createAuthChannel();
