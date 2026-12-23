import type { ConversionRecord } from '../types/currency';

function escapeCsvCell(value: string | number): string {
  const str = String(value);
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

/**
 * Builds a CSV string from saved conversion history records.
 */
export function buildHistoryCsv(records: ConversionRecord[]): string {
  const header = ['Timestamp', 'From', 'Amount', 'To', 'Converted Result', 'Rate', 'Fee (%)'];
  const rows = records.map((rec) => [
    new Date(rec.timestamp).toISOString(),
    rec.from,
    rec.amount,
    rec.to,
    rec.result.toFixed(4),
    rec.rate.toFixed(6),
    rec.feePercent ?? 0,
  ]);
  return [header, ...rows].map((row) => row.map(escapeCsvCell).join(',')).join('\n');
}

/**
 * Triggers a client-side file download of the conversion history as CSV.
 */
export function downloadHistoryCsv(records: ConversionRecord[]): void {
  const csv = buildHistoryCsv(records);
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `rateflow-history-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
