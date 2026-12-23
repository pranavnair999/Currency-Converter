import { describe, expect, it } from 'vitest';
import {
  computeFeeBreakdown,
  computeSeriesStats,
  convertAmount,
  getAlertGapPercent,
  getExchangeRate,
  isAlertTriggered,
  parseAmount,
  rebaseRates,
  sanitizeAmountInput,
} from './conversion';
import { buildHistoryCsv } from './export';
import { formatPercent, formatRate, getStartDateForRange } from './format';

const SAMPLE_USD_RATES: Record<string, number> = {
  USD: 1,
  EUR: 0.9,
  GBP: 0.8,
  INR: 84,
  JPY: 150,
};

describe('amount parsing and sanitization', () => {
  it('strips non-numeric characters and preserves a single decimal point', () => {
    expect(sanitizeAmountInput('$1,234.56')).toBe('1234.56');
    expect(sanitizeAmountInput('12.3.4')).toBe('12.34');
    expect(sanitizeAmountInput('abc')).toBe('');
  });

  it('parses valid amounts and falls back to 0 for invalid input', () => {
    expect(parseAmount('1,000.50')).toBe(1000.5);
    expect(parseAmount('')).toBe(0);
    expect(parseAmount('.')).toBe(0);
    expect(parseAmount('-50')).toBe(50); // hyphen stripped by sanitizer
  });
});

describe('exchange rate calculations', () => {
  it('returns 1 for identical currencies', () => {
    expect(getExchangeRate('USD', 'USD', 'USD', SAMPLE_USD_RATES)).toBe(1);
    expect(getExchangeRate('EUR', 'EUR', 'USD', SAMPLE_USD_RATES)).toBe(1);
  });

  it('converts directly from base and across non-base pairs', () => {
    expect(getExchangeRate('USD', 'INR', 'USD', SAMPLE_USD_RATES)).toBe(84);
    expect(getExchangeRate('EUR', 'GBP', 'USD', SAMPLE_USD_RATES)).toBeCloseTo(0.8 / 0.9, 6);
    expect(convertAmount(100, 'USD', 'EUR', 'USD', SAMPLE_USD_RATES)).toBeCloseTo(90, 6);
    expect(convertAmount(90, 'EUR', 'USD', 'USD', SAMPLE_USD_RATES)).toBeCloseTo(100, 6);
  });

  it('returns null when currency rate is missing or amount is invalid', () => {
    expect(getExchangeRate('USD', 'XYZ', 'USD', SAMPLE_USD_RATES)).toBeNull();
    expect(convertAmount(-10, 'USD', 'EUR', 'USD', SAMPLE_USD_RATES)).toBeNull();
  });

  it('re-bases a rate table onto another base currency', () => {
    const eurBased = rebaseRates('EUR', 'USD', SAMPLE_USD_RATES);
    expect(eurBased.EUR).toBe(1);
    expect(eurBased.USD).toBeCloseTo(1 / 0.9, 6);
    expect(eurBased.INR).toBeCloseTo(84 / 0.9, 6);
  });
});

describe('series statistics', () => {
  it('computes high, low, average, and percentage change', () => {
    const stats = computeSeriesStats([
      { date: '2026-01-01', rate: 80 },
      { date: '2026-01-02', rate: 84 },
      { date: '2026-01-03', rate: 82 },
    ]);
    expect(stats).not.toBeNull();
    expect(stats?.min).toBe(80);
    expect(stats?.max).toBe(84);
    expect(stats?.average).toBeCloseTo(82, 6);
    expect(stats?.change).toBeCloseTo(2, 6);
    expect(stats?.changePercent).toBeCloseTo(2.5, 6);
  });

  it('returns null for an empty series', () => {
    expect(computeSeriesStats([])).toBeNull();
  });
});

describe('formatting helpers', () => {
  it('formats rates with adaptive precision', () => {
    expect(formatRate(154.236)).toBe('154.24');
    expect(formatRate(84.5123)).toBe('84.512');
    expect(formatRate(0.92345)).toBe('0.9235');
    expect(formatRate(0.006492)).toBe('0.006492');
  });

  it('formats percentage deltas with explicit sign', () => {
    expect(formatPercent(1.234)).toBe('+1.23%');
    expect(formatPercent(-0.5)).toBe('-0.50%');
    expect(formatPercent(0)).toBe('0.00%');
  });

  it('computes ISO start dates deterministically', () => {
    const fixed = new Date('2026-06-15T12:00:00Z');
    expect(getStartDateForRange('7D', fixed)).toBe('2026-06-05');
    expect(getStartDateForRange('1M', fixed)).toBe('2026-05-15');
    expect(getStartDateForRange('3M', fixed)).toBe('2026-03-15');
    expect(getStartDateForRange('1Y', fixed)).toBe('2025-06-15');
  });
});

describe('fee estimator', () => {
  it('calculates fee cost, net payout, and effective rate', () => {
    const breakdown = computeFeeBreakdown(1000, 84, 2.5);
    expect(breakdown.midMarketResult).toBe(84000);
    expect(breakdown.feeInSource).toBe(25);
    expect(breakdown.feeInTarget).toBe(2100);
    expect(breakdown.netResult).toBe(81900);
    expect(breakdown.effectiveRate).toBeCloseTo(81.9, 6);
  });

  it('clamps out-of-range fee percentages', () => {
    expect(computeFeeBreakdown(100, 1, -5).feeInTarget).toBe(0);
    expect(computeFeeBreakdown(100, 1, 50).feeInTarget).toBe(25);
  });
});

describe('rate target alerts and CSV export', () => {
  it('evaluates above/below target conditions and percentage gap', () => {
    expect(isAlertTriggered(85, 'above', 84)).toBe(true);
    expect(isAlertTriggered(83, 'above', 84)).toBe(false);
    expect(isAlertTriggered(83, 'below', 84)).toBe(true);
    expect(isAlertTriggered(85, 'below', 84)).toBe(false);
    expect(getAlertGapPercent(80, 84)).toBeCloseTo(5, 6);
  });

  it('formats conversion history into valid CSV rows', () => {
    const csv = buildHistoryCsv([
      {
        id: '1',
        amount: 100,
        from: 'USD',
        to: 'EUR',
        result: 90,
        rate: 0.9,
        feePercent: 1.5,
        timestamp: Date.UTC(2026, 0, 1, 12, 0, 0),
      },
    ]);
    const lines = csv.split('\n');
    expect(lines).toHaveLength(2);
    expect(lines[0]).toBe('Timestamp,From,Amount,To,Converted Result,Rate,Fee (%)');
    expect(lines[1]).toContain('USD,100,EUR,90.0000,0.900000,1.5');
  });
});
