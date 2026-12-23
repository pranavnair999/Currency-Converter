import { FALLBACK_RATES_DATE, FALLBACK_USD_RATES } from '../data/currencies';
import type {
  HistoricalPoint,
  HistoricalRatesResponse,
  LatestRatesResponse,
  TimeRange,
} from '../types/currency';
import { getExchangeRate, rebaseRates } from '../utils/conversion';
import { getStartDateForRange } from '../utils/format';

const API_BASE =
  (import.meta.env.VITE_RATES_API_BASE_URL as string | undefined)?.replace(/\/$/, '') ||
  'https://api.frankfurter.dev/v1';

const OPEN_ER_API_URL = 'https://open.er-api.com/v6/latest';

const LATEST_TTL_MS = 10 * 60 * 1000; // 10 minutes
const HISTORY_TTL_MS = 60 * 60 * 1000; // 1 hour

interface CacheEntry<T> {
  data: T;
  storedAt: number;
}

function readCache<T>(key: string, maxAgeMs: number): T | null {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CacheEntry<T>;
    if (!parsed || typeof parsed.storedAt !== 'number') return null;
    if (Date.now() - parsed.storedAt > maxAgeMs) return null;
    return parsed.data;
  } catch {
    return null;
  }
}

function readStaleCache<T>(key: string): T | null {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CacheEntry<T>;
    return parsed?.data ?? null;
  } catch {
    return null;
  }
}

function writeCache<T>(key: string, data: T): void {
  try {
    const entry: CacheEntry<T> = { data, storedAt: Date.now() };
    window.localStorage.setItem(key, JSON.stringify(entry));
  } catch {
    // Ignore storage quota or private-browsing errors
  }
}

async function fetchJsonWithTimeout<T>(url: string, timeoutMs = 8000): Promise<T> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(url, { signal: controller.signal });
    if (!response.ok) {
      throw new Error(`HTTP ${response.status} from ${url}`);
    }
    return (await response.json()) as T;
  } finally {
    window.clearTimeout(timer);
  }
}

interface FrankfurterLatestPayload {
  base: string;
  date: string;
  rates: Record<string, number>;
}

interface OpenErLatestPayload {
  result: string;
  base_code: string;
  time_last_update_utc: string;
  rates: Record<string, number>;
}

/**
 * Fetches latest exchange rates for `base`.
 * Order of resolution: fresh cache -> Frankfurter live API -> Open ER API -> stale cache -> offline fallback.
 */
export async function fetchLatestRates(
  base: string,
  options: { forceRefresh?: boolean } = {},
): Promise<LatestRatesResponse> {
  const cacheKey = `rateflow:latest:${base}`;

  if (!options.forceRefresh) {
    const cached = readCache<LatestRatesResponse>(cacheKey, LATEST_TTL_MS);
    if (cached) {
      return { ...cached, source: 'cache' };
    }
  }

  // Primary: Frankfurter (ECB data, open-source, no key required)
  try {
    const data = await fetchJsonWithTimeout<FrankfurterLatestPayload>(
      `${API_BASE}/latest?base=${encodeURIComponent(base)}`,
    );
    const result: LatestRatesResponse = {
      base: data.base,
      date: data.date,
      rates: { ...data.rates, [data.base]: 1 },
      source: 'live',
      fetchedAt: Date.now(),
    };
    writeCache(cacheKey, result);
    return result;
  } catch {
    // Fall through to secondary endpoint
  }

  // Secondary: Open ExchangeRate API
  try {
    const data = await fetchJsonWithTimeout<OpenErLatestPayload>(
      `${OPEN_ER_API_URL}/${encodeURIComponent(base)}`,
    );
    if (data.result === 'success' && data.rates) {
      const parsedDate = data.time_last_update_utc
        ? new Date(data.time_last_update_utc).toISOString().slice(0, 10)
        : new Date().toISOString().slice(0, 10);
      const result: LatestRatesResponse = {
        base: data.base_code,
        date: parsedDate,
        rates: { ...data.rates, [data.base_code]: 1 },
        source: 'live',
        fetchedAt: Date.now(),
      };
      writeCache(cacheKey, result);
      return result;
    }
  } catch {
    // Fall through to stale cache / bundled snapshot
  }

  const stale = readStaleCache<LatestRatesResponse>(cacheKey);
  if (stale) {
    return { ...stale, source: 'cache' };
  }

  return {
    base,
    date: FALLBACK_RATES_DATE,
    rates: rebaseRates(base, 'USD', FALLBACK_USD_RATES),
    source: 'fallback',
    fetchedAt: Date.now(),
  };
}

interface FrankfurterHistoryPayload {
  base: string;
  start_date: string;
  end_date: string;
  rates: Record<string, Record<string, number>>;
}

/**
 * Generates a deterministic illustrative series if offline so the chart layout stays coherent.
 * Returned with `source: 'fallback'` so the UI explicitly labels it as offline data.
 */
function buildFallbackHistory(base: string, target: string, range: TimeRange): HistoricalPoint[] {
  const baseRate = getExchangeRate(base, target, 'USD', FALLBACK_USD_RATES) ?? 1;
  const days = range === '7D' ? 7 : range === '1M' ? 30 : range === '3M' ? 90 : 365;
  const step = range === '1Y' ? 7 : range === '3M' ? 3 : 1;
  const points: HistoricalPoint[] = [];
  const today = new Date();
  const seed = base.charCodeAt(0) + target.charCodeAt(0) * 3;

  for (let i = days; i >= 0; i -= step) {
    const d = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate() - i));
    const wave =
      Math.sin((i + seed) * 0.25) * 0.008 + Math.cos((i + seed) * 0.07) * 0.012;
    const rate = Number((baseRate * (1 + wave)).toFixed(6));
    points.push({ date: d.toISOString().slice(0, 10), rate });
  }
  return points;
}

/**
 * Fetches historical exchange rate points for `base -> target` across `range`.
 */
export async function fetchHistoricalRates(
  base: string,
  target: string,
  range: TimeRange,
): Promise<HistoricalRatesResponse> {
  if (base === target) {
    const today = new Date().toISOString().slice(0, 10);
    return {
      base,
      target,
      range,
      points: [
        { date: getStartDateForRange(range), rate: 1 },
        { date: today, rate: 1 },
      ],
      source: 'live',
      fetchedAt: Date.now(),
    };
  }

  const cacheKey = `rateflow:history:${base}:${target}:${range}`;
  const cached = readCache<HistoricalRatesResponse>(cacheKey, HISTORY_TTL_MS);
  if (cached) {
    return { ...cached, source: 'cache' };
  }

  const startDate = getStartDateForRange(range);
  try {
    const data = await fetchJsonWithTimeout<FrankfurterHistoryPayload>(
      `${API_BASE}/${startDate}..?base=${encodeURIComponent(base)}&symbols=${encodeURIComponent(target)}`,
    );

    const points: HistoricalPoint[] = Object.entries(data.rates)
      .sort(([dateA], [dateB]) => dateA.localeCompare(dateB))
      .map(([date, map]) => ({ date, rate: map[target] }))
      .filter((pt) => typeof pt.rate === 'number' && Number.isFinite(pt.rate));

    const trimmedPoints = range === '7D' && points.length > 7 ? points.slice(-7) : points;

    if (trimmedPoints.length > 0) {
      const result: HistoricalRatesResponse = {
        base,
        target,
        range,
        points: trimmedPoints,
        source: 'live',
        fetchedAt: Date.now(),
      };
      writeCache(cacheKey, result);
      return result;
    }
  } catch {
    // Fall through to stale cache / fallback
  }

  const stale = readStaleCache<HistoricalRatesResponse>(cacheKey);
  if (stale) {
    return { ...stale, source: 'cache' };
  }

  return {
    base,
    target,
    range,
    points: buildFallbackHistory(base, target, range),
    source: 'fallback',
    fetchedAt: Date.now(),
  };
}
