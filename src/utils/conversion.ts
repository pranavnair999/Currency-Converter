import type { HistoricalPoint } from '../types/currency';

/**
 * Sanitizes a user-typed amount string, keeping digits and at most one decimal point.
 */
export function sanitizeAmountInput(raw: string): string {
  const cleaned = raw.replace(/,/g, '').replace(/[^\d.]/g, '');
  const firstDot = cleaned.indexOf('.');
  if (firstDot === -1) return cleaned;
  const intPart = cleaned.slice(0, firstDot);
  const fracPart = cleaned.slice(firstDot + 1).replace(/\./g, '');
  return `${intPart}.${fracPart}`;
}

/**
 * Parses a sanitized amount string into a finite non-negative number.
 */
export function parseAmount(value: string): number {
  const normalized = sanitizeAmountInput(value);
  if (!normalized || normalized === '.') return 0;
  const parsed = Number.parseFloat(normalized);
  if (!Number.isFinite(parsed) || parsed < 0) return 0;
  return parsed;
}

/**
 * Computes a direct exchange rate from a rates table keyed to `base`.
 * Works even when converting between two non-base currencies via cross-rates.
 */
export function getExchangeRate(
  from: string,
  to: string,
  base: string,
  rates: Record<string, number>,
): number | null {
  if (from === to) return 1;

  const fromRate = from === base ? 1 : rates[from];
  const toRate = to === base ? 1 : rates[to];

  if (
    typeof fromRate !== 'number' ||
    typeof toRate !== 'number' ||
    !Number.isFinite(fromRate) ||
    !Number.isFinite(toRate) ||
    fromRate <= 0
  ) {
    return null;
  }

  return toRate / fromRate;
}

/**
 * Converts an amount from one currency to another using the given base rates table.
 */
export function convertAmount(
  amount: number,
  from: string,
  to: string,
  base: string,
  rates: Record<string, number>,
): number | null {
  if (!Number.isFinite(amount) || amount < 0) return null;
  const rate = getExchangeRate(from, to, base, rates);
  if (rate === null) return null;
  return amount * rate;
}

/**
 * Re-bases a rates table (including the original base) onto a new base currency.
 */
export function rebaseRates(
  targetBase: string,
  currentBase: string,
  rates: Record<string, number>,
): Record<string, number> {
  const divisor = targetBase === currentBase ? 1 : rates[targetBase];
  if (!divisor || divisor <= 0) return {};

  const rebased: Record<string, number> = { [currentBase]: 1 / divisor };
  for (const [code, value] of Object.entries(rates)) {
    if (code === targetBase) {
      rebased[code] = 1;
    } else if (Number.isFinite(value)) {
      rebased[code] = value / divisor;
    }
  }
  return rebased;
}

export interface SeriesStats {
  current: number;
  start: number;
  min: number;
  max: number;
  average: number;
  change: number;
  changePercent: number;
}

/**
 * Calculates summary statistics for a historical exchange rate series.
 */
export function computeSeriesStats(points: HistoricalPoint[]): SeriesStats | null {
  if (points.length === 0) return null;
  const values = points.map((p) => p.rate);
  const start = values[0];
  const current = values[values.length - 1];
  const min = Math.min(...values);
  const max = Math.max(...values);
  const average = values.reduce((sum, v) => sum + v, 0) / values.length;
  const change = current - start;
  const changePercent = start > 0 ? (change / start) * 100 : 0;

  return { current, start, min, max, average, change, changePercent };
}

export interface FeeBreakdown {
  midMarketResult: number;
  feeInTarget: number;
  feeInSource: number;
  netResult: number;
  effectiveRate: number;
}

/**
 * Calculates bank/card conversion markup impact on a currency conversion.
 * `feePercent` is expressed as a percentage (e.g. 2.5 for 2.5%).
 */
export function computeFeeBreakdown(
  amount: number,
  rate: number,
  feePercent: number,
): FeeBreakdown {
  const safeFee = Math.max(0, Math.min(25, Number.isFinite(feePercent) ? feePercent : 0));
  const midMarketResult = amount * rate;
  const fraction = safeFee / 100;
  const feeInSource = amount * fraction;
  const feeInTarget = midMarketResult * fraction;
  const netResult = midMarketResult - feeInTarget;
  const effectiveRate = rate * (1 - fraction);

  return {
    midMarketResult,
    feeInTarget,
    feeInSource,
    netResult,
    effectiveRate,
  };
}

/**
 * Checks whether a rate alert condition is currently satisfied.
 */
export function isAlertTriggered(
  currentRate: number,
  condition: 'above' | 'below',
  targetRate: number,
): boolean {
  if (!Number.isFinite(currentRate) || !Number.isFinite(targetRate) || targetRate <= 0) {
    return false;
  }
  return condition === 'above' ? currentRate >= targetRate : currentRate <= targetRate;
}

/**
 * Formats an alert's relative percentage gap from the current rate.
 */
export function getAlertGapPercent(currentRate: number, targetRate: number): number {
  if (!Number.isFinite(currentRate) || currentRate <= 0 || !Number.isFinite(targetRate)) {
    return 0;
  }
  return ((targetRate - currentRate) / currentRate) * 100;
}
