import { useCanGoBack, useRouter } from '@tanstack/react-router';

type GoBackOptions = {
  /** Dùng khi rời form vừa lưu xong */
  ignoreBlocker?: boolean;
};

/**
 * Quay về màn trước đó, giữ nguyên bộ lọc trên URL của màn ấy. Mở thẳng trang bằng link thì
 * không có màn trước, khi đó gọi `fallback`.
 */
export function useGoBack(fallback: (options: GoBackOptions) => void) {
  const router = useRouter();
  const canGoBack = useCanGoBack();

  return (options: GoBackOptions = {}) => {
    if (canGoBack) router.history.back(options);
    else fallback(options);
  };
}
