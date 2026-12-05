import * as z from 'zod';

const envSchema = z.object({
  APP_NAME: z.string().default('Base Admin'),
  API_URL: z.string().default('/api'),
  ENABLE_MOCKS: z.stringbool().default(false),
});

export type Env = z.infer<typeof envSchema>;
type RawEnv = Record<string, unknown>;

declare global {
  // Mở rộng Window bắt buộc dùng interface
  // eslint-disable-next-line @typescript-eslint/consistent-type-definitions
  interface Window {
    /** Cấu hình lúc chạy, do public/env.js gán (container sinh lại file này khi khởi động). */
    __ENV__?: RawEnv;
  }
}

/**
 * Ưu tiên cấu hình lúc chạy (`window.__ENV__.X`), sau đó tới biến lúc build (`VITE_X`),
 * cuối cùng là giá trị mặc định. Chuỗi rỗng được coi là chưa khai báo.
 */
export function parseEnv(runtime: RawEnv = {}, buildTime: RawEnv = {}): Env {
  const raw = Object.fromEntries(
    Object.keys(envSchema.shape).map((key) => [
      key,
      [runtime[key], buildTime[`VITE_${key}`]].find((value) => value !== undefined && value !== ''),
    ]),
  );
  const result = envSchema.safeParse(raw);
  if (!result.success) {
    throw new Error(`Cấu hình môi trường không hợp lệ:\n${z.prettifyError(result.error)}`);
  }
  return result.data;
}

/** Đang chạy dev server hoặc test, không phải bản build. */
export const isDevBuild: boolean = import.meta.env.DEV;

export const env: Env = parseEnv(window.__ENV__, import.meta.env);
