import { describe, expect, it } from 'vitest';

import {
  type ContractFormInput,
  contractFormSchema,
  toContractFormValues,
} from './contract-form-schema';

const VALID: ContractFormInput = {
  code: ' hd-01 ',
  title: 'Hợp đồng thử',
  type: 'sale',
  partnerName: 'Đối tác',
  partnerTaxCode: '0101234567',
  partnerRepresentative: 'Người đại diện',
  partnerEmail: 'doitac@example.com',
  partnerPhone: '0901 234 567',
  partnerAddress: 'Số 1 Đường Thử',
  paymentMethod: 'cash',
  paymentTermDays: 30,
  mainFile: { id: 'file-1', name: 'hop-dong.pdf', size: 10 },
  appendices: [],
  value: 1_000_000,
  signedAt: new Date(2026, 0, 5),
  startsAt: new Date(2026, 0, 12, 8),
  endsAt: null,
  note: '   ',
};

/** Mỗi ô chỉ hiện lỗi đầu tiên của nó */
function firstErrors(input: ContractFormInput): Record<string, string> {
  const errors: Record<string, string> = {};
  for (const issue of contractFormSchema.safeParse(input).error?.issues ?? []) {
    errors[issue.path.join('.')] ??= issue.message;
  }
  return errors;
}

const errorsOf = (changes: Partial<ContractFormInput>) => firstErrors({ ...VALID, ...changes });

describe('contractFormSchema', () => {
  it('chuẩn hoá: cắt khoảng trắng, viết hoa mã, ghi chú rỗng thành null', () => {
    expect(contractFormSchema.parse(VALID)).toMatchObject({
      code: 'HD-01',
      partnerPhone: '0901234567',
      note: null,
    });
  });

  it('form trống: mọi ô bắt buộc đều báo "bắt buộc"', () => {
    const required = [
      ...['code', 'title', 'type', 'partnerName', 'partnerTaxCode', 'partnerRepresentative'],
      ...['partnerEmail', 'partnerPhone', 'partnerAddress', 'value', 'paymentMethod'],
      ...['paymentTermDays', 'signedAt', 'startsAt', 'mainFile'],
    ];

    expect(firstErrors(toContractFormValues())).toEqual(
      Object.fromEntries(required.map((name) => [name, 'Trường này là bắt buộc'])),
    );
  });

  it('mã chỉ nhận chữ, số và gạch ngang', () => {
    expect(errorsOf({ code: 'HĐ 01' }).code).toBe('Mã chỉ gồm chữ không dấu, số và dấu gạch ngang');
  });

  it.each([
    ['partnerTaxCode', '123'],
    ['partnerEmail', 'khong-phai-email'],
    ['partnerPhone', '12ab'],
    ['paymentTermDays', 366],
  ])('%s = %s không hợp lệ', (name, value) => {
    expect(errorsOf({ [name]: value })).toHaveProperty(name);
  });

  it.each([0, -1, 1.5, 10 ** 13 + 1])('giá trị %d không hợp lệ', (value) => {
    expect(errorsOf({ value })).toHaveProperty('value');
  });

  it.each([new Date(2026, 0, 12, 8), new Date(2026, 0, 12, 7, 59)])(
    'kết thúc %s không sau lúc bắt đầu thì báo ở ô kết thúc',
    (endsAt) => {
      expect(errorsOf({ endsAt }).endsAt).toBe('Thời điểm kết thúc phải sau lúc bắt đầu');
    },
  );

  it('ràng buộc ngày vẫn báo khi ô khác còn sai', () => {
    const errors = errorsOf({ title: '', endsAt: new Date(2025, 0, 1) });

    expect(Object.keys(errors).toSorted()).toEqual(['endsAt', 'title']);
  });

  it('kết thúc sau lúc bắt đầu thì hợp lệ', () => {
    expect(errorsOf({ endsAt: new Date(2026, 0, 12, 8, 1) })).toEqual({});
  });
});
