import 'axios';

declare module 'axios' {
  // Module augmentation: phải là interface và giữ nguyên type parameter của axios
  /* eslint-disable @typescript-eslint/consistent-type-definitions, @typescript-eslint/no-explicit-any, @typescript-eslint/no-unused-vars */
  export interface AxiosRequestConfig<D = any, P = any> {
    /** true: 401 của request này được trả thẳng cho nơi gọi (dùng cho /auth/*) */
    skipAuthRefresh?: boolean;
    /** Nội bộ: request đã được gửi lại một lần */
    _retry?: boolean;
    /** Nội bộ: access token đã gắn vào request */
    _sentToken?: string | null;
  }
}
