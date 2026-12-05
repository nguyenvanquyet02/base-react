/** Kiểm tra cấu hình triển khai khớp với mã nguồn. */
import { describe, expect, it } from 'vitest';
import * as z from 'zod';

import { parseEnv } from '@/shared/config';

import envTemplate from '../docker/env.js.template?raw';
import nginxConfig from '../docker/nginx/default.conf.template?raw';
import indexHtml from '../index.html?raw';
import bootScript from '../public/boot.js?raw';

async function sha256Base64(text: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return btoa(String.fromCharCode(...new Uint8Array(digest)));
}

describe('CSP của nginx', () => {
  it('chứa hash của mọi inline script trong index.html', async () => {
    const scripts = [...indexHtml.matchAll(/<script>([\s\S]*?)<\/script>/g)];
    expect(scripts).toHaveLength(1);

    for (const [, source = ''] of scripts) {
      // Lỗi ở đây: cập nhật hash trong docker/nginx/default.conf.template bằng giá trị mong đợi
      expect(nginxConfig).toContain(`'sha256-${await sha256Base64(source)}'`);
    }
  });

  it('không cho phép script inline hay eval tuỳ ý', () => {
    const scriptSrc = /script-src ([^;]+);/.exec(nginxConfig)?.[1];

    expect(scriptSrc).toBeDefined();
    expect(scriptSrc).not.toContain('unsafe');
  });
});

describe('boot.js', () => {
  it('chạy trước env.js và bundle', () => {
    const boot = indexHtml.indexOf('src="/boot.js"');

    expect(boot).toBeGreaterThan(-1);
    expect(boot).toBeLessThan(indexHtml.indexOf('type="module"'));
  });

  it('đặt cờ jitless đúng nơi Zod đọc cấu hình', () => {
    expect(bootScript).toContain('window.__zod_globalConfig = { jitless: true }');
    // Tên biến toàn cục là chi tiết của Zod: đổi version mà đổi tên thì test này fail
    expect(Reflect.get(globalThis, '__zod_globalConfig')).toBe(z.config());
  });
});

describe('env.js của container', () => {
  const keys = [...envTemplate.matchAll(/^ {2}(\w+): "\$\{\1\}"/gm)].map((match) => match[1]);

  it('chỉ khai các key mà ứng dụng đọc, và để trống thì dùng mặc định', () => {
    expect(keys).toEqual(['APP_NAME', 'API_URL']);
    const known = Object.keys(parseEnv());
    for (const key of keys) expect(known).toContain(key);

    expect(parseEnv({ APP_NAME: '', API_URL: '' })).toEqual(parseEnv());
  });
});
