import type { CurrencyMeta } from '../types/currency';

/**
 * Currencies supported by the European Central Bank via the Frankfurter API,
 * ensuring both live conversion and historical time-series charts work for every pair.
 */
export const CURRENCIES: CurrencyMeta[] = [
  { code: 'USD', name: 'US Dollar', symbol: '$', flagCode: 'us', region: 'Americas' },
  { code: 'EUR', name: 'Euro', symbol: '€', flagCode: 'eu', region: 'Europe' },
  { code: 'GBP', name: 'British Pound', symbol: '£', flagCode: 'gb', region: 'Europe' },
  { code: 'INR', name: 'Indian Rupee', symbol: '₹', flagCode: 'in', region: 'Asia-Pacific' },
  { code: 'JPY', name: 'Japanese Yen', symbol: '¥', flagCode: 'jp', region: 'Asia-Pacific' },
  { code: 'AUD', name: 'Australian Dollar', symbol: 'A$', flagCode: 'au', region: 'Asia-Pacific' },
  { code: 'CAD', name: 'Canadian Dollar', symbol: 'C$', flagCode: 'ca', region: 'Americas' },
  { code: 'CHF', name: 'Swiss Franc', symbol: 'CHF', flagCode: 'ch', region: 'Europe' },
  { code: 'CNY', name: 'Chinese Yuan', symbol: '¥', flagCode: 'cn', region: 'Asia-Pacific' },
  { code: 'SGD', name: 'Singapore Dollar', symbol: 'S$', flagCode: 'sg', region: 'Asia-Pacific' },
  { code: 'HKD', name: 'Hong Kong Dollar', symbol: 'HK$', flagCode: 'hk', region: 'Asia-Pacific' },
  { code: 'NZD', name: 'New Zealand Dollar', symbol: 'NZ$', flagCode: 'nz', region: 'Asia-Pacific' },
  { code: 'KRW', name: 'South Korean Won', symbol: '₩', flagCode: 'kr', region: 'Asia-Pacific' },
  { code: 'SEK', name: 'Swedish Krona', symbol: 'kr', flagCode: 'se', region: 'Europe' },
  { code: 'NOK', name: 'Norwegian Krone', symbol: 'kr', flagCode: 'no', region: 'Europe' },
  { code: 'DKK', name: 'Danish Krone', symbol: 'kr', flagCode: 'dk', region: 'Europe' },
  { code: 'PLN', name: 'Polish Zloty', symbol: 'zł', flagCode: 'pl', region: 'Europe' },
  { code: 'CZK', name: 'Czech Koruna', symbol: 'Kč', flagCode: 'cz', region: 'Europe' },
  { code: 'HUF', name: 'Hungarian Forint', symbol: 'Ft', flagCode: 'hu', region: 'Europe' },
  { code: 'RON', name: 'Romanian Leu', symbol: 'lei', flagCode: 'ro', region: 'Europe' },
  { code: 'BGN', name: 'Bulgarian Lev', symbol: 'лв', flagCode: 'bg', region: 'Europe' },
  { code: 'ISK', name: 'Icelandic Króna', symbol: 'kr', flagCode: 'is', region: 'Europe' },
  { code: 'TRY', name: 'Turkish Lira', symbol: '₺', flagCode: 'tr', region: 'Europe' },
  { code: 'BRL', name: 'Brazilian Real', symbol: 'R$', flagCode: 'br', region: 'Americas' },
  { code: 'MXN', name: 'Mexican Peso', symbol: 'MX$', flagCode: 'mx', region: 'Americas' },
  { code: 'ZAR', name: 'South African Rand', symbol: 'R', flagCode: 'za', region: 'Africa & ME' },
  { code: 'ILS', name: 'Israeli Shekel', symbol: '₪', flagCode: 'il', region: 'Africa & ME' },
  { code: 'MYR', name: 'Malaysian Ringgit', symbol: 'RM', flagCode: 'my', region: 'Asia-Pacific' },
  { code: 'THB', name: 'Thai Baht', symbol: '฿', flagCode: 'th', region: 'Asia-Pacific' },
  { code: 'IDR', name: 'Indonesian Rupiah', symbol: 'Rp', flagCode: 'id', region: 'Asia-Pacific' },
  { code: 'PHP', name: 'Philippine Peso', symbol: '₱', flagCode: 'ph', region: 'Asia-Pacific' },
];

export const CURRENCY_MAP: Record<string, CurrencyMeta> = Object.fromEntries(
  CURRENCIES.map((c) => [c.code, c]),
);

export const POPULAR_CURRENCIES = ['USD', 'EUR', 'GBP', 'INR', 'JPY', 'AUD', 'CAD', 'CHF'];

export const DEFAULT_WATCHLIST = ['EUR', 'GBP', 'INR', 'JPY', 'CAD', 'AUD'];

export const QUICK_AMOUNTS = [100, 500, 1000, 5000];

/**
 * Bundled reference rates (relative to USD) used strictly as a last-resort
 * offline fallback when live APIs and localStorage cache are both unavailable.
 */
export const FALLBACK_USD_RATES: Record<string, number> = {
  USD: 1,
  EUR: 0.92,
  GBP: 0.79,
  INR: 84.5,
  JPY: 154.0,
  AUD: 1.54,
  CAD: 1.4,
  CHF: 0.88,
  CNY: 7.24,
  SGD: 1.34,
  HKD: 7.78,
  NZD: 1.69,
  KRW: 1395.0,
  SEK: 10.9,
  NOK: 11.05,
  DKK: 6.87,
  PLN: 4.01,
  CZK: 23.2,
  HUF: 378.0,
  RON: 4.58,
  BGN: 1.8,
  ISK: 138.0,
  TRY: 34.6,
  BRL: 5.82,
  MXN: 20.3,
  ZAR: 18.1,
  ILS: 3.68,
  MYR: 4.46,
  THB: 34.4,
  IDR: 15850.0,
  PHP: 58.6,
};

export const FALLBACK_RATES_DATE = 'Reference snapshot';
