import { type AuthContext, defaultAuthContext } from './context';

type TabEvents = {
  /** Tab khác đã đăng xuất hoặc phiên hết hạn. Token ở tab này đã được xoá. */
  onRemoteLogout: () => void;
  /** Tab khác vừa đăng nhập, có thể bằng tài khoản khác. */
  onRemoteLogin: (userId: string) => void;
};

/** Giữ token của tab này đồng bộ với các tab khác. */
export function syncSessionAcrossTabs(
  { onRemoteLogout, onRemoteLogin }: TabEvents,
  { tokenStore, channel, marker }: AuthContext = defaultAuthContext,
): () => void {
  return channel.subscribe((message) => {
    switch (message.type) {
      case 'TOKEN_REFRESHED':
        marker.acknowledge(message.refreshId);
        tokenStore.set(message.accessToken, message.expiresIn);
        break;
      case 'LOGOUT':
        tokenStore.clear();
        onRemoteLogout();
        break;
      case 'LOGIN':
        onRemoteLogin(message.userId);
        break;
    }
  });
}
