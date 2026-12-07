import i18n from 'i18next';
import type { SheetData } from 'write-excel-file/universal';

import type { Contract, contractMessages } from '@/entities/contract';

import { toIsoDate } from '@/shared/lib/date';
import { saveBlob } from '@/shared/lib/download';

type Cell = SheetData[number][number];
type Column = { header: () => string; width: number; cell: (contract: Contract) => Cell };

const text = (value: string): Cell => ({ value, type: String });
const integer = (value: number): Cell => ({ value, type: Number, format: '#,##0' });

/** Excel không có múi giờ và thư viện ghi theo UTC: dời để ô hiện đúng giờ địa phương. */
function date(value: Date | null, format = 'dd/mm/yyyy'): Cell {
  if (!value) return null;
  const shifted = new Date(value.getTime() - value.getTimezoneOffset() * 60_000);
  return { value: shifted, type: Date, format };
}

const dateTime = (value: Date | null) => date(value, 'dd/mm/yyyy hh:mm');
type FieldName = keyof (typeof contractMessages)['vi']['fields'];

const field = (name: FieldName, width: number, cell: Column['cell']): Column => ({
  header: () => i18n.t(`contract:fields.${name}`),
  width,
  cell,
});

const COLUMNS: readonly Column[] = [
  field('code', 16, (item) => text(item.code)),
  field('title', 40, (item) => text(item.title)),
  field('type', 16, (item) => text(i18n.t(`contract:types.${item.type}`))),
  field('partnerName', 36, (item) => text(item.partnerName)),
  field('partnerTaxCode', 16, (item) => text(item.partnerTaxCode)),
  field('partnerRepresentative', 24, (item) => text(item.partnerRepresentative)),
  field('partnerEmail', 28, (item) => text(item.partnerEmail)),
  field('partnerPhone', 16, (item) => text(item.partnerPhone)),
  field('partnerAddress', 40, (item) => text(item.partnerAddress)),
  field('value', 18, (item) => integer(item.value)),
  field('paymentMethod', 22, (item) =>
    text(i18n.t(`contract:paymentMethods.${item.paymentMethod}`)),
  ),
  field('paymentTermDays', 22, (item) => integer(item.paymentTermDays)),
  field('signedAt', 14, (item) => date(item.signedAt)),
  field('startsAt', 18, (item) => dateTime(item.startsAt)),
  field('endsAt', 18, (item) => dateTime(item.endsAt)),
  field('status', 14, (item) => text(i18n.t(`contract:statuses.${item.status}`))),
  field('mainFile', 28, (item) => text(item.mainFile.name)),
  field('appendices', 40, (item) => text(item.appendices.map((file) => file.name).join(', '))),
  field('note', 40, (item) => (item.note === null ? null : text(item.note))),
];

export function toContractSheet(contracts: readonly Contract[]) {
  const header: SheetData[number] = COLUMNS.map((column) => ({
    value: column.header(),
    fontWeight: 'bold',
  }));
  return {
    data: [header, ...contracts.map((contract) => COLUMNS.map((column) => column.cell(contract)))],
    columns: COLUMNS.map(({ width }) => ({ width })),
  };
}

export async function exportContracts(contracts: readonly Contract[]): Promise<void> {
  // Chỉ tải thư viện khi người dùng thật sự xuất file
  const { default: writeExcelFile } = await import('write-excel-file/universal');
  const { data, columns } = toContractSheet(contracts);
  const blob = await writeExcelFile(data, { columns, stickyRowsCount: 1 }).toBlob();
  saveBlob(blob, `${i18n.t('contractList:exportFileName')}-${toIsoDate(new Date())}.xlsx`);
}
