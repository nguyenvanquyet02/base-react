import { type AuthChannel, authChannel } from './auth-channel';
import { type AuthLock, withAuthLock } from './auth-lock';
import { type RefreshMarker, refreshMarker } from './refresh-marker';
import { type TokenStore, tokenStore } from './token-store';

/** Các thành phần mà luồng auth phụ thuộc. Test thay bằng bản riêng để mô phỏng nhiều tab. */
export type AuthContext = {
  tokenStore: TokenStore;
  channel: AuthChannel;
  lock: AuthLock;
  marker: RefreshMarker;
};

export const defaultAuthContext: AuthContext = {
  tokenStore,
  channel: authChannel,
  lock: withAuthLock,
  marker: refreshMarker,
};
