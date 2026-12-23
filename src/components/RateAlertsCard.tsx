import { useState, type FormEvent } from 'react';
import { Bell, BellRing, Plus, Trash2 } from 'lucide-react';
import type { RateAlert } from '../types/currency';
import { getAlertGapPercent, getExchangeRate, isAlertTriggered } from '../utils/conversion';
import { formatPercent, formatRate } from '../utils/format';
import { CurrencyFlag } from './CurrencyFlag';

interface RateAlertsCardProps {
  fromCurrency: string;
  toCurrency: string;
  currentRate: number | null;
  ratesBase: string;
  rates: Record<string, number>;
  alerts: RateAlert[];
  onAddAlert: (alert: Omit<RateAlert, 'id' | 'createdAt'>) => void;
  onRemoveAlert: (id: string) => void;
  onSelectPair: (from: string, to: string) => void;
}

export function RateAlertsCard({
  fromCurrency,
  toCurrency,
  currentRate,
  ratesBase,
  rates,
  alerts,
  onAddAlert,
  onRemoveAlert,
  onSelectPair,
}: RateAlertsCardProps) {
  const [condition, setCondition] = useState<'above' | 'below'>('above');
  const [targetInput, setTargetInput] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const parsed = Number.parseFloat(targetInput);
    if (!Number.isFinite(parsed) || parsed <= 0 || fromCurrency === toCurrency) return;
    onAddAlert({
      from: fromCurrency,
      to: toCurrency,
      condition,
      targetRate: parsed,
    });
    setTargetInput('');
  };

  const suggestedRate =
    currentRate !== null
      ? Number((currentRate * (condition === 'above' ? 1.02 : 0.98)).toFixed(4))
      : '';

  return (
    <section
      className="card-surface flex h-full flex-col rounded-3xl p-5 sm:p-6"
      aria-label="Target rate alerts"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Bell className="h-4 w-4" style={{ color: 'var(--accent)' }} />
          <h2 className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
            Rate targets
          </h2>
        </div>
        <span className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
          Track {fromCurrency}/{toCurrency}
        </span>
      </div>

      {/* Add alert form */}
      <form onSubmit={handleSubmit} className="mt-4 flex flex-wrap items-center gap-2">
        <select
          value={condition}
          onChange={(e) => setCondition(e.target.value as 'above' | 'below')}
          aria-label="Target condition"
          className="rounded-xl border px-2.5 py-2 text-xs font-semibold outline-none focus:border-[var(--accent)]"
          style={{
            backgroundColor: 'var(--bg-input)',
            borderColor: 'var(--border-subtle)',
            color: 'var(--text-primary)',
          }}
        >
          <option value="above">≥ Reaches</option>
          <option value="below">≤ Drops to</option>
        </select>

        <input
          type="text"
          inputMode="decimal"
          value={targetInput}
          onChange={(e) => setTargetInput(e.target.value.replace(/[^\d.]/g, ''))}
          placeholder={suggestedRate !== '' ? `e.g. ${suggestedRate}` : 'Target rate'}
          aria-label="Target exchange rate"
          className="tabular-nums min-w-[110px] flex-1 rounded-xl border px-3 py-2 font-mono text-xs font-medium outline-none focus:border-[var(--accent)]"
          style={{
            backgroundColor: 'var(--bg-input)',
            borderColor: 'var(--border-subtle)',
            color: 'var(--text-primary)',
          }}
        />

        <button
          type="submit"
          disabled={fromCurrency === toCurrency}
          className="inline-flex items-center gap-1 rounded-xl px-3 py-2 text-xs font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-40"
          style={{ backgroundColor: 'var(--accent)' }}
        >
          <Plus className="h-3.5 w-3.5" />
          Set
        </button>
      </form>

      {/* Active alerts list */}
      <ul className="mt-4 flex flex-1 flex-col gap-2">
        {alerts.length === 0 ? (
          <li
            className="flex flex-1 flex-col items-center justify-center rounded-2xl px-4 py-8 text-center text-xs"
            style={{ backgroundColor: 'var(--bg-subtle)', color: 'var(--text-muted)' }}
          >
            <Bell className="mb-2 h-5 w-5 opacity-40" />
            <p className="font-medium">No targets saved yet</p>
            <p className="mt-0.5 opacity-80">
              Add a goal rate above to see how close the market is whenever rates refresh.
            </p>
          </li>
        ) : (
          alerts.map((alert) => {
            const pairRate = getExchangeRate(alert.from, alert.to, ratesBase, rates);
            const reached =
              pairRate !== null && isAlertTriggered(pairRate, alert.condition, alert.targetRate);
            const gapPercent =
              pairRate !== null ? getAlertGapPercent(pairRate, alert.targetRate) : null;

            return (
              <li
                key={alert.id}
                className="flex items-center justify-between gap-3 rounded-2xl border px-3 py-2.5 transition-colors hover:border-[var(--border-strong)]"
                style={{
                  backgroundColor: reached ? 'var(--positive-soft)' : 'var(--bg-input)',
                  borderColor: reached ? 'var(--positive)' : 'var(--border-subtle)',
                }}
              >
                <button
                  type="button"
                  onClick={() => onSelectPair(alert.from, alert.to)}
                  className="flex min-w-0 flex-1 items-center gap-2.5 text-left"
                  title={`Open ${alert.from} to ${alert.to}`}
                >
                  <div className="flex -space-x-2">
                    <CurrencyFlag code={alert.from} size="sm" />
                    <CurrencyFlag code={alert.to} size="sm" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <span
                        className="text-xs font-semibold"
                        style={{ color: 'var(--text-primary)' }}
                      >
                        {alert.from} → {alert.to}
                      </span>
                      {reached && (
                        <span
                          className="inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 text-[10px] font-semibold"
                          style={{ backgroundColor: 'var(--positive)', color: '#ffffff' }}
                        >
                          <BellRing className="h-2.5 w-2.5" />
                          Reached
                        </span>
                      )}
                    </div>
                    <p
                      className="mt-0.5 tabular-nums font-mono text-[11px]"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      Goal {alert.condition === 'above' ? '≥' : '≤'}{' '}
                      <span style={{ color: 'var(--text-primary)' }}>
                        {formatRate(alert.targetRate)}
                      </span>
                      {pairRate !== null && !reached && gapPercent !== null && (
                        <span> • {formatPercent(gapPercent)} away</span>
                      )}
                      {pairRate !== null && reached && (
                        <span> • Now {formatRate(pairRate)}</span>
                      )}
                    </p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => onRemoveAlert(alert.id)}
                  aria-label={`Remove ${alert.from} to ${alert.to} target`}
                  className="rounded-lg p-1.5 transition-colors hover:bg-[var(--negative-soft)] hover:text-[var(--negative)]"
                  style={{ color: 'var(--text-muted)' }}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </li>
            );
          })
        )}
      </ul>
    </section>
  );
}
