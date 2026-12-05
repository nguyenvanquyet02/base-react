import { describe, expect, it } from 'vitest';

import type { ApiSchemas } from '@/shared/api';

import { toContract, toContractInput } from './mapper';

const DTO: ApiSchemas['Contract'] = {
  id: 'contract-1',
  code: 'HD-1',
  title: 'Hợp đồng thử',
  partnerName: 'Đối tác',
  partnerTaxCode: '0101234567',
  partnerRepresentative: 'Người đại diện',
  partnerEmail: 'doitac@example.com',
  partnerPhone: '0901234567',
  partnerAddress: 'Số 1 Đường Thử',
  paymentMethod: 'cash',
  paymentTermDays: 30,
  mainFile: { id: 'file-1', name: 'hop-dong.pdf', size: 10 },
  appendices: [{ id: 'file-2', name: 'phu-luc.pdf', size: 20 }],
  mainFileId: 'file-1',
  appendixFileIds: ['file-2'],
  type: 'sale',
  value: 1000,
  signedAt: '2026-01-05',
  startsAt: '2026-01-12T01:00:00.000Z',
  endsAt: null,
  note: null,
  status: 'pending',
  createdAt: '2026-01-04T00:00:00.000Z',
  updatedAt: '2026-01-04T00:00:00.000Z',
  approvedAt: null,
  approvedBy: null,
  cancelledAt: null,
  cancelledBy: null,
  cancelReason: null,
};

describe('contract mapper', () => {
  it('ngày ký là nửa đêm địa phương, thời điểm giữ nguyên, null giữ null', () => {
    const contract = toContract(DTO);

    expect(contract.signedAt).toEqual(new Date(2026, 0, 5));
    expect(contract.startsAt.toISOString()).toBe(DTO.startsAt);
    expect(contract.endsAt).toBeNull();
    expect(contract.approvedAt).toBeNull();
  });

  it('đi và về không đổi ngày ký và thời điểm', () => {
    const input = toContractInput(toContract({ ...DTO, endsAt: '2027-01-12T10:30:00.000Z' }));

    expect(input).toMatchObject({
      signedAt: '2026-01-05',
      mainFileId: 'file-1',
      appendixFileIds: ['file-2'],
      startsAt: DTO.startsAt,
      endsAt: '2027-01-12T10:30:00.000Z',
    });
    expect(input).not.toHaveProperty('status');
    expect(input).not.toHaveProperty('id');
  });

  it('ngày ký sai từ API thì báo lỗi thay vì hiện ngày bậy', () => {
    expect(() => toContract({ ...DTO, signedAt: '05/01/2026' })).toThrow('Ngày không hợp lệ');
  });
});
