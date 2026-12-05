import { describe, expect, it } from 'vitest';

import { contractListSearchSchema, toContractListParams } from './search-schema';

const parse = (input: object) => contractListSearchSchema.parse(input);

describe('contractListSearchSchema', () => {
  it('giữ khoảng ngày hợp lệ', () => {
    expect(parse({ signedFrom: '2026-01-01', signedTo: '2026-03-31' })).toMatchObject({
      signedFrom: '2026-01-01',
      signedTo: '2026-03-31',
    });
  });

  it('ngược thứ tự thì đổi chỗ', () => {
    expect(parse({ signedFrom: '2026-03-31', signedTo: '2026-01-01' })).toMatchObject({
      signedFrom: '2026-01-01',
      signedTo: '2026-03-31',
    });
  });

  it('một đầu sai thì chỉ bỏ đầu đó', () => {
    const search = parse({ signedFrom: '2026-02-30', signedTo: '2026-03-31', status: 'xyz' });

    expect(search.signedFrom).toBeUndefined();
    expect(search.status).toBeUndefined();
    expect(search.signedTo).toBe('2026-03-31');
  });

  it('param lạ không lọt vào tham số API', () => {
    expect(toContractListParams({ ...parse({}), utm: 'x' } as never)).not.toHaveProperty('utm');
  });
});
