import '@tanstack/react-query';

type RequestMeta = {
  /** true: không hiện toast lỗi chung, nơi gọi tự xử lý. */
  silent?: boolean;
};

declare module '@tanstack/react-query' {
  // Module augmentation bắt buộc dùng interface
  // eslint-disable-next-line @typescript-eslint/consistent-type-definitions
  interface Register {
    queryMeta: RequestMeta;
    mutationMeta: RequestMeta;
  }
}
