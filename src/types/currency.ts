export interface CurrencyMeta {
  code: string;
  name: string;
  symbol: string;
  /** ISO 3166-1 alpha-2 country code (lowercase) used for crisp flag SVGs. */
  flagCode: string;
  /** Fallback region/code badge colors for environments without network flag loading. */
  region: string;
}

export type RateSource = 'live' | 'cache' | 'fallback';

export interface LatestRatesResponse {
  base: string;
  date: string;
  rates: Record<string, number>;
  source: RateSource;
  fetchedAt: number;
}

export interface HistoricalPoint {
  date: string;
  rate: number;
}

export interface HistoricalRatesResponse {
  base: string;
  target: string;
  range: TimeRange;
  points: HistoricalPoint[];
  source: RateSource;
  fetchedAt: number;
}

export type TimeRange = '7D' | '1M' | '3M' | '1Y';

export interface ConversionRecord {
  id: string;
  amount: number;
  from: string;
  to: string;
  result: number;
  rate: number;
  feePercent?: number;
  timestamp: number;
}

export interface RateAlert {
  id: string;
  from: string;
  to: string;
  condition: 'above' | 'below';
  targetRate: number;
  createdAt: number;
}

export type ThemeMode = 'light' | 'dark';
