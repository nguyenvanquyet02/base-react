import { describe, expect, it } from 'vitest';

import type { Contract } from '@/entities/contract';

import { toContractSheet } from './export-contracts';

const CONTRACT: Contract = {
  id: 'contract-1',
  code: 'HD-1',
  title: 'Hợp đồng thử',
  type: 'sale',
  partnerName: 'Đối tác',
  partnerTaxCode: '0101234567',
  partnerRepresentative: 'Người đại diện',
  partnerEmail: 'doitac@example.com',
  partnerPhone: '0901234567',
  partnerAddress: 'Số 1 Đường Thử',
  value: 1_500_000,
  paymentMethod: 'cash',
  paymentTermDays: 30,
  signedAt: new Date(2026, 0, 5),
  startsAt: new Date(2026, 0, 12, 8, 30),
  endsAt: null,
  mainFile: { id: 'file-1', name: 'hop-dong.pdf', size: 10 },
  appendices: [],
  note: null,
  status: 'pending',
  createdAt: new Date(2026, 0, 4),
  updatedAt: new Date(2026, 0, 4),
  approvedAt: null,
  approvedBy: null,
  cancelledAt: null,
  cancelledBy: null,
  cancelReason: null,
};

describe('toContractSheet', () => {
  const { data, columns } = toContractSheet([CONTRACT]);
  const [header = [], row = []] = data;
  const cell = (title: string) =>
    row[header.findIndex((item) => (item as { value: string }).value === title)];

  it('một dòng tiêu đề, mỗi hợp đồng một dòng, đủ độ rộng cho mọi cột', () => {
    expect(data).toHaveLength(2);
    expect(row).toHaveLength(header.length);
    expect(columns).toHaveLength(header.length);
  });

  it('số giữ kiểu số, mã giữ kiểu chữ, ô trống là null', () => {
    expect(cell('Giá trị')).toMatchObject({ value: 1_500_000, type: Number });
    expect(cell('Mã số thuế')).toMatchObject({ value: '0101234567', type: String });
    expect(cell('Hiệu lực đến')).toBeNull();
  });

  it('ngày giờ hiện đúng theo giờ địa phương dù Excel đọc theo UTC', () => {
    const { value } = cell('Hiệu lực từ') as { value: Date };

    expect(value.toISOString()).toBe('2026-01-12T08:30:00.000Z');
  });
});
