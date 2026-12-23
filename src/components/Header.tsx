import { ArrowLeftRight, Moon, RefreshCw, Sun, WifiOff } from 'lucide-react';
import type { RateSource, ThemeMode } from '../types/currency';
import { formatRelativeTime } from '../utils/format';

interface HeaderProps {
  source?: RateSource;
  fetchedAt?: number;
  rateDate?: string;
  isRefreshing: boolean;
  onRefresh: () => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
}

export function Header({
  source,
  fetchedAt,
  rateDate,
  isRefreshing,
  onRefresh,
  theme,
  onToggleTheme,
}: HeaderProps) {
  const isFallback = source === 'fallback';
  const isLive = source === 'live';

  const statusLabel = isFallback
    ? 'Offline reference rates'
    : isLive
      ? `Live • ${rateDate ?? 'ECB'}`
      : fetchedAt
        ? `Cached • ${formatRelativeTime(fetchedAt)}`
        : 'Loading rates…';

  return (
    <header className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-4 pt-6 pb-4 sm:px-6 sm:pt-8">
      <div className="flex items-center gap-3">
        <div
          className="flex h-10 w-10 items-center justify-center rounded-xl text-white shadow-sm"
          style={{ backgroundColor: 'var(--accent)' }}
        >
          <ArrowLeftRight className="h-5 w-5" strokeWidth={2.25} />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <h1
              className="text-lg font-bold tracking-tight sm:text-xl"
              style={{ color: 'var(--text-primary)' }}
            >
              RateFlow
            </h1>
            <span
              className="rounded-md px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider"
              style={{
                backgroundColor: 'var(--accent-soft)',
                color: 'var(--accent)',
                border: '1px solid var(--accent-border)',
              }}
            >
              FX
            </span>
          </div>
          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
            Real-time mid-market currency converter
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onRefresh}
          disabled={isRefreshing}
          title="Refresh exchange rates"
          className="inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors hover:border-[var(--border-strong)] disabled:opacity-60"
          style={{
            backgroundColor: isFallback ? 'var(--negative-soft)' : 'var(--bg-surface)',
            borderColor: isFallback ? 'transparent' : 'var(--border-subtle)',
            color: isFallback ? 'var(--negative)' : 'var(--text-secondary)',
          }}
        >
          {isFallback ? (
            <WifiOff className="h-3.5 w-3.5" />
          ) : (
            <span
              className={`h-2 w-2 rounded-full ${isLive ? 'animate-pulse' : ''}`}
              style={{
                backgroundColor: isLive ? 'var(--positive)' : 'var(--accent)',
              }}
            />
          )}
          <span className="hidden sm:inline">{statusLabel}</span>
          <RefreshCw
            className={`h-3.5 w-3.5 ${isRefreshing ? 'animate-spin' : ''}`}
            style={{ color: isFallback ? 'var(--negative)' : 'var(--text-muted)' }}
          />
        </button>

        <button
          type="button"
          onClick={onToggleTheme}
          aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
          className="inline-flex h-9 w-9 items-center justify-center rounded-full border transition-colors hover:border-[var(--border-strong)]"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-subtle)',
            color: 'var(--text-secondary)',
          }}
        >
          {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </button>
      </div>
    </header>
  );
}
