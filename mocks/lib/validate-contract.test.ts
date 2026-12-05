import { describe, expect, it } from 'vitest';

import { rejectInvalidContract } from './validate-contract';

const request = new Request('http://localhost/api/contracts', { method: 'POST' });

describe('rejectInvalidContract', () => {
  it('nhận địa chỉ nhiều dòng vì form nhập bằng ô nhiều dòng', () => {
    expect(
      rejectInvalidContract(request, { partnerAddress: 'Số 1 Lê Lợi\nQuận 1' }),
    ).toBeUndefined();
  });

  it('vẫn từ chối địa chỉ quá ngắn', () => {
    expect(rejectInvalidContract(request, { partnerAddress: ' abc ' })?.status).toBe(422);
  });
});
