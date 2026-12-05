import { describe, expect, it } from 'vitest';

import { canApproveContract, canCancelContract, isContractEditable } from './rules';

describe('quy tắc trạng thái hợp đồng', () => {
  it.each([
    ['pending', true, true, true],
    ['approved', false, false, true],
    ['cancelled', false, false, false],
  ] as const)('%s: sửa %s, duyệt %s, huỷ %s', (status, edit, approve, cancel) => {
    expect(isContractEditable({ status })).toBe(edit);
    expect(canApproveContract({ status })).toBe(approve);
    expect(canCancelContract({ status })).toBe(cancel);
  });
});
