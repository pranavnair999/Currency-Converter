import { ArrowRight, Clock, Download, Trash2 } from 'lucide-react';
import type { ConversionRecord } from '../types/currency';
import { downloadHistoryCsv } from '../utils/export';
import { formatCurrencyAmount, formatRate, formatRelativeTime } from '../utils/format';
import { CurrencyFlag } from './CurrencyFlag';

interface HistoryCardProps {
  records: ConversionRecord[];
  onRestore: (record: ConversionRecord) => void;
  onClear: () => void;
}

export function HistoryCard({ records, onRestore, onClear }: HistoryCardProps) {
  if (records.length === 0) return null;

  return (
    <section
      className="card-surface rounded-3xl p-5 sm:p-6"
      aria-label="Recent saved conversions"
    >
      <div className="mb-4 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Clock className="h-4 w-4" style={{ color: 'var(--accent)' }} />
          <h2 className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
            Recent conversions
          </h2>
          <span
            className="rounded-full px-2 py-0.5 text-[11px] font-semibold"
            style={{ backgroundColor: 'var(--bg-subtle)', color: 'var(--text-muted)' }}
          >
            {records.length}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => downloadHistoryCsv(records)}
            className="inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors hover:border-[var(--border-strong)]"
            style={{
              backgroundColor: 'var(--bg-subtle)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-secondary)',
            }}
          >
            <Download className="h-3.5 w-3.5" />
            Export CSV
          </button>

          <button
            type="button"
            onClick={onClear}
            className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium transition-colors hover:bg-[var(--negative-soft)] hover:text-[var(--negative)]"
            style={{ color: 'var(--text-muted)' }}
          >
            <Trash2 className="h-3.5 w-3.5" />
            Clear
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
        {records.map((rec) => (
          <button
            key={rec.id}
            type="button"
            onClick={() => onRestore(rec)}
            className="flex items-center justify-between gap-3 rounded-2xl border p-3 text-left transition-colors hover:border-[var(--accent)]"
            style={{
              backgroundColor: 'var(--bg-input)',
              borderColor: 'var(--border-subtle)',
            }}
          >
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <CurrencyFlag code={rec.from} size="sm" />
                <span
                  className="tabular-nums truncate font-mono text-xs font-semibold"
                  style={{ color: 'var(--text-primary)' }}
                >
                  {formatCurrencyAmount(rec.amount, rec.from)} {rec.from}
                </span>
                <ArrowRight className="h-3 w-3 shrink-0" style={{ color: 'var(--text-muted)' }} />
                <CurrencyFlag code={rec.to} size="sm" />
              </div>
              <p
                className="mt-1 tabular-nums font-mono text-sm font-bold"
                style={{ color: 'var(--accent)' }}
              >
                {formatCurrencyAmount(rec.result, rec.to)} {rec.to}
              </p>
            </div>

            <div className="shrink-0 text-right">
              <span
                className="tabular-nums block font-mono text-[10px]"
                style={{ color: 'var(--text-muted)' }}
              >
                @{formatRate(rec.rate)}
                {rec.feePercent && rec.feePercent > 0 ? ` • ${rec.feePercent}%` : ''}
              </span>
              <span className="mt-0.5 block text-[10px]" style={{ color: 'var(--text-muted)' }}>
                {formatRelativeTime(rec.timestamp)}
              </span>
            </div>
          </button>
        ))}
      </div>
    </section>
  );
}
