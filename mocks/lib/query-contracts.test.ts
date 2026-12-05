import { describe, expect, it } from 'vitest';

import { contractTable } from '../db/contracts';
import { queryContracts } from './query-contracts';

const run = (query: string) =>
  queryContracts(contractTable.all(), new URLSearchParams(`page=1&pageSize=100&${query}`));
const codes = (query: string) => run(query).data.map((item) => item.code);

describe('GET /contracts giả', () => {
  it('mặc định ngày ký mới nhất trước', () => {
    const dates = run('').data.map((item) => item.signedAt);

    expect(dates).toHaveLength(64);
    expect(dates).toEqual(dates.toSorted().toReversed());
  });

  it('khoảng ngày ký tính cả hai đầu', () => {
    // Ba hợp đồng đầu ký ngày 01, 10 và 19 tháng 01/2025
    expect(codes('signedFrom=2025-01-01&signedTo=2025-01-19')).toEqual([
      'HD-2025-003',
      'HD-2025-002',
      'HD-2025-001',
    ]);
    expect(codes('signedFrom=2025-01-02&signedTo=2025-01-18')).toEqual(['HD-2025-002']);
  });

  it('lọc trạng thái', () => {
    expect(run('status=cancelled').meta.total).toBe(9);
    expect(run('status=approved').meta.total).toBe(18);
    expect(run('status=pending').meta.total).toBe(37);
  });

  it('tìm theo mã, tên, đối tác, không cần dấu', () => {
    expect(codes('q=hd-2025-005')).toEqual(['HD-2025-005']);
    expect(run('q=dai%20duong').meta.total).toBe(8);
  });

  it('sort theo giá trị là sort số', () => {
    const values = run('sortBy=value').data.map((item) => item.value);

    expect(values).toEqual(values.toSorted((a, b) => a - b));
  });
});
