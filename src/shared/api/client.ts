import axios, { type AxiosRequestConfig, isCancel } from 'axios';
import i18n from 'i18next';

import { env } from '@/shared/config';

import { toAppError } from './errors';

/** Entity khai báo request qua type này, không import axios trực tiếp. */
export type RequestConfig = AxiosRequestConfig;

export const apiClient = axios.create({
  baseURL: env.API_URL,
  timeout: 20_000,
  // Gửi cookie refresh token kể cả khi API khác origin
  withCredentials: true,
  // Trình duyệt không cho site khác tự thêm header này nếu không qua CORS preflight (chống CSRF)
  headers: { 'X-Requested-With': 'XMLHttpRequest' },
});

apiClient.interceptors.request.use((config) => {
  config.headers.set('Accept-Language', i18n.language);
  return config;
});

/** Cách gọi API duy nhất của ứng dụng: trả về body, mọi lỗi là AppError. */
// TResponse là khai báo của người gọi về body trả về (lấy từ type sinh bởi OpenAPI)

export async function request<TResponse>(config: AxiosRequestConfig): Promise<TResponse> {
  try {
    const response = await apiClient.request<TResponse>(config);
    return response.data;
  } catch (error) {
    // Giữ nguyên lỗi huỷ request để TanStack Query nhận ra
    if (isCancel(error)) throw error;
    throw toAppError(error);
  }
}
