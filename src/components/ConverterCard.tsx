import { useState } from 'react';
import { ArrowLeftRight, BookmarkPlus, Check, Copy, Info } from 'lucide-react';
import { CURRENCY_MAP, QUICK_AMOUNTS } from '../data/currencies';
import type { RateSource } from '../types/currency';
import { formatCurrencyAmount, formatRate } from '../utils/format';
import { CurrencySelect } from './CurrencySelect';

interface ConverterCardProps {
  amountText: string;
  onAmountChange: (value: string) => void;
  fromCurrency: string;
  toCurrency: string;
  onFromChange: (code: string) => void;
  onToChange: (code: string) => void;
  onSwap: () => void;
  convertedValue: number | null;
  unitRate: number | null;
  rateDate?: string;
  source?: RateSource;
  isLoading: boolean;
  onSaveConversion: () => void;
}

export function ConverterCard({
  amountText,
  onAmountChange,
  fromCurrency,
  toCurrency,
  onFromChange,
  onToChange,
  onSwap,
  convertedValue,
  unitRate,
  rateDate,
  source,
  isLoading,
  onSaveConversion,
}: ConverterCardProps) {
  const [swapped, setSwapped] = useState(false);
  const [copied, setCopied] = useState(false);
  const [savedFlash, setSavedFlash] = useState(false);

  const fromMeta = CURRENCY_MAP[fromCurrency];
  const toMeta = CURRENCY_MAP[toCurrency];
  const inverseRate = unitRate && unitRate > 0 ? 1 / unitRate : null;

  const handleSwapClick = () => {
    setSwapped((prev) => !prev);
    onSwap();
  };

  const handleCopy = async () => {
    if (convertedValue === null) return;
    const text = `${formatCurrencyAmount(convertedValue, toCurrency)} ${toCurrency}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API may be blocked in insecure contexts
    }
  };

  const handleSave = () => {
    if (convertedValue === null) return;
    onSaveConversion();
    setSavedFlash(true);
    window.setTimeout(() => setSavedFlash(false), 1500);
  };

  return (
    <section className="card-surface rounded-3xl p-5 sm:p-7" aria-label="Currency converter">
      {/* Input / Output Pair */}
      <div className="relative grid grid-cols-1 gap-3 md:grid-cols-2 md:gap-4">
        {/* FROM box */}
        <div
          className="rounded-2xl border p-4 transition-colors focus-within:border-[var(--accent)] focus-within:ring-2 focus-within:ring-[var(--accent)]/15 sm:p-5"
          style={{
            backgroundColor: 'var(--bg-input)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <div className="mb-3 flex items-center justify-between gap-2">
            <label
              htmlFor="amount-input"
              className="text-xs font-semibold uppercase tracking-wider"
              style={{ color: 'var(--text-muted)' }}
            >
              Amount
            </label>
            <CurrencySelect
              value={fromCurrency}
              onChange={onFromChange}
              label="From currency"
              align="right"
            />
          </div>

          <div className="flex items-baseline gap-2">
            <span
              className="select-none font-mono text-2xl font-medium sm:text-3xl"
              style={{ color: 'var(--text-muted)' }}
            >
              {fromMeta?.symbol ?? ''}
            </span>
            <input
              id="amount-input"
              type="text"
              inputMode="decimal"
              value={amountText}
              onChange={(e) => onAmountChange(e.target.value)}
              placeholder="0.00"
              aria-label="Amount to convert"
              className="tabular-nums w-full min-w-0 bg-transparent font-mono text-3xl font-semibold tracking-tight outline-none placeholder:text-[var(--text-muted)]/40 sm:text-4xl"
              style={{ color: 'var(--text-primary)' }}
            />
          </div>
        </div>

        {/* Floating Swap Button */}
        <button
          type="button"
          onClick={handleSwapClick}
          aria-label="Swap currencies"
          title="Swap currencies"
          className="card-surface absolute top-1/2 left-1/2 z-10 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border transition-all hover:scale-105 hover:border-[var(--accent)] active:scale-95"
          style={{
            color: 'var(--accent)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <ArrowLeftRight
            className="h-4.5 w-4.5 transition-transform duration-300"
            style={{ transform: swapped ? 'rotate(180deg)' : 'rotate(0deg)' }}
          />
        </button>

        {/* TO box */}
        <div
          className="rounded-2xl border p-4 sm:p-5"
          style={{
            backgroundColor: 'var(--bg-subtle)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <div className="mb-3 flex items-center justify-between gap-2">
            <span
              className="text-xs font-semibold uppercase tracking-wider"
              style={{ color: 'var(--text-muted)' }}
            >
              Converted to
            </span>
            <CurrencySelect
              value={toCurrency}
              onChange={onToChange}
              label="To currency"
              align="right"
            />
          </div>

          <div className="flex items-baseline justify-between gap-2">
            <div className="flex min-w-0 items-baseline gap-2">
              <span
                className="select-none font-mono text-2xl font-medium sm:text-3xl"
                style={{ color: 'var(--text-muted)' }}
              >
                {toMeta?.symbol ?? ''}
              </span>
              {isLoading && convertedValue === null ? (
                <span
                  className="inline-block h-9 w-40 animate-pulse rounded-lg"
                  style={{ backgroundColor: 'var(--border-subtle)' }}
                />
              ) : (
                <output
                  aria-live="polite"
                  className="tabular-nums truncate font-mono text-3xl font-semibold tracking-tight sm:text-4xl"
                  style={{ color: 'var(--accent)' }}
                >
                  {convertedValue !== null ? formatCurrencyAmount(convertedValue, toCurrency) : '—'}
                </output>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Quick Amounts + Actions */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          <span
            className="mr-1 text-xs font-medium"
            style={{ color: 'var(--text-muted)' }}
          >
            Quick:
          </span>
          {QUICK_AMOUNTS.map((preset) => {
            const active = amountText === String(preset);
            return (
              <button
                key={preset}
                type="button"
                onClick={() => onAmountChange(String(preset))}
                className="tabular-nums rounded-lg border px-2.5 py-1 font-mono text-xs font-medium transition-colors"
                style={{
                  backgroundColor: active ? 'var(--accent-soft)' : 'var(--bg-subtle)',
                  borderColor: active ? 'var(--accent-border)' : 'transparent',
                  color: active ? 'var(--accent)' : 'var(--text-secondary)',
                }}
              >
                {fromMeta?.symbol ?? ''}
                {preset.toLocaleString('en-US')}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleCopy}
            disabled={convertedValue === null}
            className="inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-medium transition-colors hover:border-[var(--border-strong)] disabled:opacity-50"
            style={{
              backgroundColor: copied ? 'var(--positive-soft)' : 'var(--bg-surface)',
              borderColor: copied ? 'transparent' : 'var(--border-subtle)',
              color: copied ? 'var(--positive)' : 'var(--text-secondary)',
            }}
          >
            {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? 'Copied' : 'Copy'}
          </button>

          <button
            type="button"
            onClick={handleSave}
            disabled={convertedValue === null}
            className="inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-semibold text-white transition-all hover:opacity-90 disabled:opacity-50"
            style={{
              backgroundColor: savedFlash ? 'var(--positive)' : 'var(--accent)',
            }}
          >
            {savedFlash ? (
              <Check className="h-3.5 w-3.5" />
            ) : (
              <BookmarkPlus className="h-3.5 w-3.5" />
            )}
            {savedFlash ? 'Saved' : 'Save conversion'}
          </button>
        </div>
      </div>

      {/* Live Rate Strip */}
      <div
        className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t pt-4 text-xs"
        style={{ borderColor: 'var(--border-subtle)' }}
      >
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <span className="tabular-nums font-medium" style={{ color: 'var(--text-primary)' }}>
            1 {fromCurrency} ={' '}
            <span className="font-mono font-semibold" style={{ color: 'var(--accent)' }}>
              {unitRate !== null ? formatRate(unitRate) : '—'} {toCurrency}
            </span>
          </span>
          <span className="tabular-nums" style={{ color: 'var(--text-muted)' }}>
            1 {toCurrency} = {inverseRate !== null ? formatRate(inverseRate) : '—'} {fromCurrency}
          </span>
        </div>

        <span className="inline-flex items-center gap-1.5" style={{ color: 'var(--text-muted)' }}>
          <Info className="h-3.5 w-3.5" />
          {source === 'fallback'
            ? 'Estimated offline snapshot — reconnect for live ECB rates'
            : `Mid-market reference • ${rateDate ?? 'updating'}`}
        </span>
      </div>
    </section>
  );
}
