import { useState, type RefObject } from 'react';
import { ArrowLeftRight, BookmarkPlus, Check, Copy, Info, Percent } from 'lucide-react';
import { CURRENCY_MAP, QUICK_AMOUNTS } from '../data/currencies';
import type { RateSource } from '../types/currency';
import { computeFeeBreakdown } from '../utils/conversion';
import { formatCurrencyAmount, formatRate } from '../utils/format';
import { CurrencySelect } from './CurrencySelect';

const FEE_PRESETS = [0, 1, 2.5, 3.5];

interface ConverterCardProps {
  amountInputRef: RefObject<HTMLInputElement | null>;
  fromText: string;
  toText: string;
  activeSide: 'from' | 'to';
  onFromAmountChange: (value: string) => void;
  onToAmountChange: (value: string) => void;
  fromCurrency: string;
  toCurrency: string;
  onFromChange: (code: string) => void;
  onToChange: (code: string) => void;
  onSwap: () => void;
  numericFromAmount: number;
  convertedValue: number | null;
  unitRate: number | null;
  feePercent: number;
  onFeeChange: (fee: number) => void;
  rateDate?: string;
  source?: RateSource;
  isLoading: boolean;
  onSaveConversion: () => void;
}

export function ConverterCard({
  amountInputRef,
  fromText,
  toText,
  activeSide,
  onFromAmountChange,
  onToAmountChange,
  fromCurrency,
  toCurrency,
  onFromChange,
  onToChange,
  onSwap,
  numericFromAmount,
  convertedValue,
  unitRate,
  feePercent,
  onFeeChange,
  rateDate,
  source,
  isLoading,
  onSaveConversion,
}: ConverterCardProps) {
  const [swapped, setSwapped] = useState(false);
  const [copied, setCopied] = useState(false);
  const [savedFlash, setSavedFlash] = useState(false);
  const [showCustomFee, setShowCustomFee] = useState(false);

  const fromMeta = CURRENCY_MAP[fromCurrency];
  const toMeta = CURRENCY_MAP[toCurrency];
  const inverseRate = unitRate && unitRate > 0 ? 1 / unitRate : null;

  const feeBreakdown =
    unitRate !== null && numericFromAmount > 0 && feePercent > 0
      ? computeFeeBreakdown(numericFromAmount, unitRate, feePercent)
      : null;

  const handleSwapClick = () => {
    setSwapped((prev) => !prev);
    onSwap();
  };

  const handleCopy = async () => {
    if (convertedValue === null) return;
    const netAmount = feeBreakdown ? feeBreakdown.netResult : convertedValue;
    const text = `${formatCurrencyAmount(netAmount, toCurrency)} ${toCurrency}`;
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

  const handleCustomFeeChange = (raw: string) => {
    const cleaned = raw.replace(/[^\d.]/g, '');
    if (!cleaned) {
      onFeeChange(0);
      return;
    }
    const parsed = Number.parseFloat(cleaned);
    if (Number.isFinite(parsed)) {
      onFeeChange(Math.max(0, Math.min(25, parsed)));
    }
  };

  const isPresetFee = FEE_PRESETS.includes(feePercent);

  return (
    <section className="card-surface rounded-3xl p-5 sm:p-7" aria-label="Currency converter">
      {/* Input / Output Pair (both editable) */}
      <div className="relative grid grid-cols-1 gap-3 md:grid-cols-2 md:gap-4">
        {/* FROM box */}
        <div
          className="rounded-2xl border p-4 transition-colors focus-within:border-[var(--accent)] focus-within:ring-2 focus-within:ring-[var(--accent)]/15 sm:p-5"
          style={{
            backgroundColor: activeSide === 'from' ? 'var(--bg-input)' : 'var(--bg-subtle)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <div className="mb-3 flex items-center justify-between gap-2">
            <label
              htmlFor="amount-input"
              className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider"
              style={{ color: 'var(--text-muted)' }}
            >
              You send
              <kbd
                className="hidden rounded border px-1 py-0.2 font-mono text-[10px] font-normal normal-case sm:inline"
                style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-muted)' }}
                title="Press / to focus"
              >
                /
              </kbd>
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
              ref={amountInputRef}
              id="amount-input"
              type="text"
              inputMode="decimal"
              value={fromText}
              onChange={(e) => onFromAmountChange(e.target.value)}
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
          title="Swap currencies (shortcut: S)"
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

        {/* TO box (also editable for reverse conversion!) */}
        <div
          className="rounded-2xl border p-4 transition-colors focus-within:border-[var(--accent)] focus-within:ring-2 focus-within:ring-[var(--accent)]/15 sm:p-5"
          style={{
            backgroundColor: activeSide === 'to' ? 'var(--bg-input)' : 'var(--bg-subtle)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <div className="mb-3 flex items-center justify-between gap-2">
            <label
              htmlFor="target-amount-input"
              className="text-xs font-semibold uppercase tracking-wider"
              style={{ color: 'var(--text-muted)' }}
            >
              {feePercent > 0 ? 'Recipient gets (after fee)' : 'Converted to'}
            </label>
            <CurrencySelect
              value={toCurrency}
              onChange={onToChange}
              label="To currency"
              align="right"
            />
          </div>

          <div className="flex items-baseline gap-2">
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
              <input
                id="target-amount-input"
                type="text"
                inputMode="decimal"
                value={toText}
                onChange={(e) => onToAmountChange(e.target.value)}
                placeholder="0.00"
                aria-label="Target amount for reverse conversion"
                className="tabular-nums w-full min-w-0 bg-transparent font-mono text-3xl font-semibold tracking-tight outline-none placeholder:text-[var(--text-muted)]/40 sm:text-4xl"
                style={{ color: 'var(--accent)' }}
              />
            )}
          </div>
        </div>
      </div>

      {/* Quick Amounts + Fee Calculator + Actions */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="mr-1 text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
            Quick:
          </span>
          {QUICK_AMOUNTS.map((preset) => {
            const active = fromText === String(preset) && activeSide === 'from';
            return (
              <button
                key={preset}
                type="button"
                onClick={() => onFromAmountChange(String(preset))}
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
            {savedFlash ? 'Saved' : 'Save'}
          </button>
        </div>
      </div>

      {/* Bank / Card Fee Estimator Row */}
      <div
        className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border px-3.5 py-2.5"
        style={{
          backgroundColor: feePercent > 0 ? 'var(--accent-soft)' : 'var(--bg-subtle)',
          borderColor: feePercent > 0 ? 'var(--accent-border)' : 'transparent',
        }}
      >
        <div className="flex flex-wrap items-center gap-2">
          <span
            className="inline-flex items-center gap-1 text-xs font-semibold"
            style={{ color: feePercent > 0 ? 'var(--accent)' : 'var(--text-secondary)' }}
          >
            <Percent className="h-3.5 w-3.5" />
            Bank / card fee:
          </span>

          <div className="flex flex-wrap items-center gap-1">
            {FEE_PRESETS.map((preset) => {
              const active = feePercent === preset && !showCustomFee;
              return (
                <button
                  key={preset}
                  type="button"
                  onClick={() => {
                    setShowCustomFee(false);
                    onFeeChange(preset);
                  }}
                  className="tabular-nums rounded-lg px-2 py-0.5 font-mono text-[11px] font-semibold transition-colors"
                  style={{
                    backgroundColor: active ? 'var(--accent)' : 'var(--bg-surface)',
                    color: active ? '#ffffff' : 'var(--text-secondary)',
                    border: '1px solid var(--border-subtle)',
                  }}
                >
                  {preset === 0 ? '0% None' : `${preset}%`}
                </button>
              );
            })}

            {showCustomFee || !isPresetFee ? (
              <div
                className="inline-flex items-center gap-0.5 rounded-lg border px-2 py-0.5"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--accent)',
                }}
              >
                <input
                  type="text"
                  inputMode="decimal"
                  aria-label="Custom fee percentage"
                  value={feePercent || ''}
                  onChange={(e) => handleCustomFeeChange(e.target.value)}
                  placeholder="0"
                  className="tabular-nums w-10 bg-transparent text-right font-mono text-[11px] font-semibold outline-none"
                  style={{ color: 'var(--text-primary)' }}
                />
                <span className="font-mono text-[11px]" style={{ color: 'var(--text-muted)' }}>
                  %
                </span>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setShowCustomFee(true)}
                className="rounded-lg border px-2 py-0.5 text-[11px] font-medium transition-colors hover:border-[var(--border-strong)]"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-muted)',
                }}
              >
                Custom
              </button>
            )}
          </div>
        </div>

        {feeBreakdown ? (
          <div className="tabular-nums flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs">
            <span style={{ color: 'var(--negative)' }}>
              Fee: -{toMeta?.symbol ?? ''}
              {formatCurrencyAmount(feeBreakdown.feeInTarget, toCurrency)}
            </span>
            <span style={{ color: 'var(--text-secondary)' }}>
              Effective:{' '}
              <span className="font-mono font-semibold" style={{ color: 'var(--text-primary)' }}>
                {formatRate(feeBreakdown.effectiveRate)}
              </span>
            </span>
          </div>
        ) : (
          <span className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
            Tip: type in either box for reverse conversion
          </span>
        )}
      </div>

      {/* Live Rate Strip */}
      <div
        className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t pt-4 text-xs"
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
          <span className="hidden md:inline">• Press S to swap</span>
        </span>
      </div>
    </section>
  );
}
