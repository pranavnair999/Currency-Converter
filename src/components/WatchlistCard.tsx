import { useMemo } from 'react';
import { Plus, X } from 'lucide-react';
import { CURRENCIES, CURRENCY_MAP } from '../data/currencies';
import { convertAmount, getExchangeRate } from '../utils/conversion';
import { formatCurrencyAmount, formatRate } from '../utils/format';
import { CurrencyFlag } from './CurrencyFlag';

interface WatchlistCardProps {
  amount: number;
  fromCurrency: string;
  activeTarget: string;
  watchlist: string[];
  ratesBase: string;
  rates: Record<string, number>;
  onSelectTarget: (code: string) => void;
  onAddCurrency: (code: string) => void;
  onRemoveCurrency: (code: string) => void;
}

export function WatchlistCard({
  amount,
  fromCurrency,
  activeTarget,
  watchlist,
  ratesBase,
  rates,
  onSelectTarget,
  onAddCurrency,
  onRemoveCurrency,
}: WatchlistCardProps) {
  const availableToAdd = useMemo(() => {
    const used = new Set([...watchlist, fromCurrency]);
    return CURRENCIES.filter((c) => !used.has(c.code));
  }, [watchlist, fromCurrency]);

  const rows = useMemo(
    () =>
      watchlist
        .filter((code) => code !== fromCurrency)
        .map((code) => ({
          code,
          meta: CURRENCY_MAP[code],
          rate: getExchangeRate(fromCurrency, code, ratesBase, rates),
          converted: convertAmount(amount, fromCurrency, code, ratesBase, rates),
        })),
    [watchlist, fromCurrency, ratesBase, rates, amount],
  );

  return (
    <section
      className="card-surface flex h-full flex-col rounded-3xl p-5 sm:p-6"
      aria-label="Multi-currency comparison"
    >
      <div className="flex items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
            Compare rates
          </h2>
          <p className="mt-0.5 tabular-nums text-xs" style={{ color: 'var(--text-muted)' }}>
            {formatCurrencyAmount(amount, fromCurrency)} {fromCurrency} across currencies
          </p>
        </div>

        {availableToAdd.length > 0 && (
          <div className="relative">
            <label htmlFor="add-watchlist" className="sr-only">
              Add currency to comparison
            </label>
            <div
              className="flex items-center gap-1 rounded-xl border px-2 py-1 text-xs font-medium"
              style={{
                backgroundColor: 'var(--bg-subtle)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-secondary)',
              }}
            >
              <Plus className="h-3.5 w-3.5 shrink-0" style={{ color: 'var(--accent)' }} />
              <select
                id="add-watchlist"
                defaultValue=""
                onChange={(e) => {
                  if (e.target.value) {
                    onAddCurrency(e.target.value);
                    e.target.value = '';
                  }
                }}
                className="cursor-pointer bg-transparent pr-1 text-xs font-semibold outline-none"
                style={{ color: 'var(--text-primary)' }}
              >
                <option value="" disabled>
                  Add
                </option>
                {availableToAdd.map((c) => (
                  <option
                    key={c.code}
                    value={c.code}
                    style={{
                      backgroundColor: 'var(--bg-surface)',
                      color: 'var(--text-primary)',
                    }}
                  >
                    {c.code} — {c.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
        )}
      </div>

      <ul className="mt-4 flex flex-1 flex-col gap-2">
        {rows.length === 0 ? (
          <li
            className="flex flex-1 items-center justify-center rounded-2xl px-4 py-8 text-center text-xs"
            style={{ backgroundColor: 'var(--bg-subtle)', color: 'var(--text-muted)' }}
          >
            Add currencies above to compare values side by side.
          </li>
        ) : (
          rows.map(({ code, meta, rate, converted }) => {
            const isActive = code === activeTarget;
            return (
              <li key={code} className="group relative">
                <div
                  className="flex items-center justify-between gap-3 rounded-2xl border px-3 py-2.5 transition-colors hover:border-[var(--border-strong)]"
                  style={{
                    backgroundColor: isActive ? 'var(--accent-soft)' : 'var(--bg-input)',
                    borderColor: isActive ? 'var(--accent-border)' : 'var(--border-subtle)',
                  }}
                >
                  <button
                    type="button"
                    onClick={() => onSelectTarget(code)}
                    className="flex min-w-0 flex-1 items-center justify-between gap-3 text-left"
                    title={`Switch target currency to ${code}`}
                  >
                    <span className="flex min-w-0 items-center gap-2.5">
                      <CurrencyFlag code={code} size="md" />
                      <span className="min-w-0">
                        <span
                          className="block text-sm font-semibold leading-tight"
                          style={{ color: isActive ? 'var(--accent)' : 'var(--text-primary)' }}
                        >
                          {code}
                        </span>
                        <span
                          className="block truncate text-[11px]"
                          style={{ color: 'var(--text-muted)' }}
                        >
                          {meta?.name ?? code}
                        </span>
                      </span>
                    </span>

                    <span className="text-right">
                      <span
                        className="tabular-nums block font-mono text-sm font-semibold leading-tight"
                        style={{ color: 'var(--text-primary)' }}
                      >
                        {converted !== null
                          ? `${meta?.symbol ?? ''}${formatCurrencyAmount(converted, code)}`
                          : '—'}
                      </span>
                      <span
                        className="tabular-nums block font-mono text-[11px]"
                        style={{ color: 'var(--text-muted)' }}
                      >
                        1 = {rate !== null ? formatRate(rate) : '—'}
                      </span>
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onRemoveCurrency(code)}
                    aria-label={`Remove ${code} from comparison`}
                    className="ml-1 rounded-lg p-1 opacity-50 transition-opacity hover:bg-black/5 hover:opacity-100 dark:hover:bg-white/10"
                    style={{ color: 'var(--text-muted)' }}
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              </li>
            );
          })
        )}
      </ul>
    </section>
  );
}
