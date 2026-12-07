import { describe, expect, it } from 'vitest';

import { readUpload } from './read-upload';

const request = (body: string) =>
  new Request('http://localhost/api/contract-files', {
    method: 'POST',
    headers: { 'content-type': 'multipart/form-data; boundary=XYZ' },
    body,
  });

describe('readUpload', () => {
  it('lấy đúng tên tiếng Việt và nội dung, kể cả khi nội dung có dòng trống', async () => {
    const upload = await readUpload(
      request(
        '--XYZ\r\nContent-Disposition: form-data; name="file"; filename="hợp đồng.pdf"\r\n\r\na\r\n\r\nb\r\n--XYZ--\r\n',
      ),
    );

    expect(upload?.name).toBe('hợp đồng.pdf');
    expect(new TextDecoder().decode(upload?.bytes)).toBe('a\r\n\r\nb');
  });

  it('body không có file thì trả undefined', async () => {
    await expect(readUpload(request('rac'))).resolves.toBeUndefined();
  });
});
