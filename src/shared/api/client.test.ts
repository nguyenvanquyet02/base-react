import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';

import { server } from '@mocks/node';

import { request } from './client';
import { getErrorMessage } from './error-message';
import { AppError, ERROR_CODE, toAppError } from './errors';

describe('request', () => {
  it('trả về body và gửi các header chung', async () => {
    let headers: Headers | undefined;
    server.use(
      http.get('/api/ping', ({ request: incoming }) => {
        headers = incoming.headers;
        return HttpResponse.json({ ok: true });
      }),
    );

    await expect(request({ url: '/ping' })).resolves.toEqual({ ok: true });
    expect(headers?.get('accept-language')).toBe('vi');
    expect(headers?.get('x-requested-with')).toBe('XMLHttpRequest');
  });

  it('chuẩn hoá lỗi từ server, giữ code và fieldErrors', async () => {
    server.use(
      http.post('/api/ping', () =>
        HttpResponse.json(
          { code: 'VALIDATION_ERROR', message: 'Sai dữ liệu', fieldErrors: { email: 'Đã có' } },
          { status: 422 },
        ),
      ),
    );

    const error = await request({ url: '/ping', method: 'POST' }).catch((e: unknown) => e);

    expect(error).toBeInstanceOf(AppError);
    expect(error).toMatchObject({
      status: 422,
      code: 'VALIDATION_ERROR',
      message: 'Sai dữ liệu',
      fieldErrors: { email: 'Đã có' },
    });
  });

  it('giữ message của server khi request tải file (blob) bị lỗi', async () => {
    server.use(
      http.get('/api/ping', () =>
        HttpResponse.json(
          { code: 'FILE_NOT_FOUND', message: 'Không tìm thấy file' },
          { status: 404 },
        ),
      ),
    );

    await expect(request({ url: '/ping', responseType: 'blob' })).rejects.toMatchObject({
      status: 404,
      code: 'FILE_NOT_FOUND',
      message: 'Không tìm thấy file',
    });
  });

  it('vẫn tạo được AppError khi body lỗi không đúng format', async () => {
    server.use(http.get('/api/ping', () => new HttpResponse('<html>502</html>', { status: 502 })));

    await expect(request({ url: '/ping' })).rejects.toMatchObject({
      status: 502,
      code: 'HTTP_502',
    });
  });

  it('lỗi mạng có status 0 và thông báo dễ hiểu', async () => {
    server.use(http.get('/api/ping', () => HttpResponse.error()));

    const error = await request({ url: '/ping' }).catch((e: unknown) => e);

    expect(error).toMatchObject({ status: 0, code: ERROR_CODE.network });
    expect(getErrorMessage(error)).toMatch(/Không kết nối được máy chủ/);
  });

  it('giữ nguyên lỗi huỷ request', async () => {
    server.use(http.get('/api/ping', () => HttpResponse.json({})));
    const controller = new AbortController();
    controller.abort();

    const error = await request({ url: '/ping', signal: controller.signal }).catch(
      (e: unknown) => e,
    );

    expect(error).not.toBeInstanceOf(AppError);
  });
});

describe('toAppError', () => {
  it('bọc lỗi bất kỳ', () => {
    expect(toAppError(new Error('boom'))).toMatchObject({ code: ERROR_CODE.unknown, status: 0 });
    expect(toAppError('boom').message).toBe('boom');
  });
});

describe('getErrorMessage', () => {
  it.each([
    [403, 'Bạn không có quyền thực hiện thao tác này.'],
    [500, 'Máy chủ đang gặp sự cố. Vui lòng thử lại sau.'],
    [409, 'message từ server'],
  ])('status %i', (status, expected) => {
    const error = new AppError({ status, code: 'X', message: 'message từ server' });
    expect(getErrorMessage(error)).toBe(expected);
  });
});
