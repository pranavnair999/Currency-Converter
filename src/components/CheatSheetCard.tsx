import { useState } from 'react';
import { Check, Copy, Table2 } from 'lucide-react';
import { CURRENCY_MAP } from '../data/currencies';
import { formatCurrencyAmount } from '../utils/format';

const SHEET_AMOUNTS = [1, 5, 10, 50, 100, 500, 1000, 5000];

interface CheatSheetCardProps {
  fromCurrency: string;
  toCurrency: string;
  unitRate: number | null;
}

export function CheatSheetCard({ fromCurrency, toCurrency, unitRate }: CheatSheetCardProps) {
  const [copied, setCopied] = useState(false);

  const fromSymbol = CURRENCY_MAP[fromCurrency]?.symbol ?? '';
  const toSymbol = CURRENCY_MAP[toCurrency]?.symbol ?? '';
  const inverseRate = unitRate && unitRate > 0 ? 1 / unitRate : null;

  const handleCopyTable = async () => {
    if (!unitRate) return;
    const lines = [
      `${fromCurrency} → ${toCurrency} Quick Reference`,
      ...SHEET_AMOUNTS.map(
        (amt) =>
          `${amt} ${fromCurrency} = ${formatCurrencyAmount(amt * unitRate, toCurrency)} ${toCurrency}`,
      ),
    ];
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failures
    }
  };

  return (
    <section
      className="card-surface flex h-full flex-col rounded-3xl p-5 sm:p-6"
      aria-label="Quick conversion reference table"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Table2 className="h-4 w-4" style={{ color: 'var(--accent)' }} />
          <h2 className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
            Quick cheat sheet
          </h2>
        </div>
        <button
          type="button"
          onClick={handleCopyTable}
          disabled={!unitRate}
          className="inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[11px] font-medium transition-colors hover:border-[var(--border-strong)] disabled:opacity-50"
          style={{
            backgroundColor: copied ? 'var(--positive-soft)' : 'var(--bg-subtle)',
            borderColor: 'transparent',
            color: copied ? 'var(--positive)' : 'var(--text-secondary)',
          }}
        >
          {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
          {copied ? 'Copied' : 'Copy'}
        </button>
      </div>

      <div className="mt-4 grid flex-1 grid-cols-2 gap-3">
        {/* Forward table */}
        <div
          className="overflow-hidden rounded-2xl border"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <div
            className="border-b px-3 py-2 text-[11px] font-semibold"
            style={{
              backgroundColor: 'var(--bg-subtle)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-secondary)',
            }}
          >
            {fromCurrency} → {toCurrency}
          </div>
          <ul className="divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
            {SHEET_AMOUNTS.map((amt) => (
              <li
                key={`f-${amt}`}
                className="flex items-center justify-between gap-2 px-3 py-1.5 text-xs"
                style={{ borderColor: 'var(--border-subtle)' }}
              >
                <span className="tabular-nums font-mono" style={{ color: 'var(--text-muted)' }}>
                  {fromSymbol}
                  {amt.toLocaleString('en-US')}
                </span>
                <span
                  className="tabular-nums font-mono font-semibold"
                  style={{ color: 'var(--text-primary)' }}
                >
                  {unitRate !== null
                    ? `${toSymbol}${formatCurrencyAmount(amt * unitRate, toCurrency)}`
                    : '—'}
                </span>
              </li>
            ))}
          </ul>
        </div>

        {/* Reverse table */}
        <div
          className="overflow-hidden rounded-2xl border"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <div
            className="border-b px-3 py-2 text-[11px] font-semibold"
            style={{
              backgroundColor: 'var(--bg-subtle)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-secondary)',
            }}
          >
            {toCurrency} → {fromCurrency}
          </div>
          <ul className="divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
            {SHEET_AMOUNTS.map((amt) => (
              <li
                key={`r-${amt}`}
                className="flex items-center justify-between gap-2 px-3 py-1.5 text-xs"
                style={{ borderColor: 'var(--border-subtle)' }}
              >
                <span className="tabular-nums font-mono" style={{ color: 'var(--text-muted)' }}>
                  {toSymbol}
                  {amt.toLocaleString('en-US')}
                </span>
                <span
                  className="tabular-nums font-mono font-semibold"
                  style={{ color: 'var(--text-primary)' }}
                >
                  {inverseRate !== null
                    ? `${fromSymbol}${formatCurrencyAmount(amt * inverseRate, fromCurrency)}`
                    : '—'}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
