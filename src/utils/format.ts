import type { TimeRange } from '../types/currency';

const ZERO_DECIMAL_CURRENCIES = new Set(['JPY', 'KRW', 'IDR', 'HUF', 'ISK']);

/**
 * Formats a monetary value according to locale and currency conventions.
 */
export function formatCurrencyAmount(value: number, currencyCode: string): string {
  if (!Number.isFinite(value)) return '—';
  const maxDigits = ZERO_DECIMAL_CURRENCIES.has(currencyCode) && value >= 10 ? 0 : 2;
  try {
    return new Intl.NumberFormat('en-US', {
      minimumFractionDigits: maxDigits,
      maximumFractionDigits: Math.abs(value) < 0.01 && value !== 0 ? 6 : maxDigits,
    }).format(value);
  } catch {
    return value.toFixed(maxDigits);
  }
}

/**
 * Formats an exchange rate with adaptive precision so small ratios (e.g. JPY -> USD) stay readable.
 */
export function formatRate(rate: number): string {
  if (!Number.isFinite(rate)) return '—';
  if (rate === 0) return '0';
  const abs = Math.abs(rate);
  let decimals = 4;
  if (abs >= 100) decimals = 2;
  else if (abs >= 10) decimals = 3;
  else if (abs < 0.01) decimals = 6;
  else if (abs < 0.1) decimals = 5;

  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: Math.min(2, decimals),
    maximumFractionDigits: decimals,
  }).format(rate);
}

/**
 * Formats a percentage delta with an explicit leading sign.
 */
export function formatPercent(value: number): string {
  if (!Number.isFinite(value)) return '0.00%';
  const sign = value > 0 ? '+' : '';
  return `${sign}${value.toFixed(2)}%`;
}

/**
 * Formats an ISO date string (YYYY-MM-DD) for display in chart axes and tooltips.
 */
export function formatShortDate(isoDate: string, includeYear = false): string {
  const parsed = new Date(`${isoDate}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    ...(includeYear ? { year: 'numeric' } : {}),
    timeZone: 'UTC',
  }).format(parsed);
}

/**
 * Returns a human-readable relative timestamp such as "just now" or "3m ago".
 */
export function formatRelativeTime(timestamp: number): string {
  const diffSeconds = Math.max(0, Math.floor((Date.now() - timestamp) / 1000));
  if (diffSeconds < 45) return 'just now';
  const diffMinutes = Math.floor(diffSeconds / 60);
  if (diffMinutes < 60) return `${diffMinutes}m ago`;
  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.floor(diffHours / 24);
  return `${diffDays}d ago`;
}

/**
 * Computes the UTC ISO start date (YYYY-MM-DD) for a given chart time range.
 */
export function getStartDateForRange(range: TimeRange, now: Date = new Date()): string {
  const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  switch (range) {
    case '7D':
      d.setUTCDate(d.getUTCDate() - 10);
      break;
    case '1M':
      d.setUTCMonth(d.getUTCMonth() - 1);
      break;
    case '3M':
      d.setUTCMonth(d.getUTCMonth() - 3);
      break;
    case '1Y':
      d.setUTCFullYear(d.getUTCFullYear() - 1);
      break;
  }
  return d.toISOString().slice(0, 10);
}
