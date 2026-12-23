import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, ChevronDown, Search, X } from 'lucide-react';
import { CURRENCIES, CURRENCY_MAP, POPULAR_CURRENCIES } from '../data/currencies';
import { CurrencyFlag } from './CurrencyFlag';

interface CurrencySelectProps {
  value: string;
  onChange: (code: string) => void;
  label?: string;
  compact?: boolean;
  excludeCodes?: string[];
  align?: 'left' | 'right';
}

export function CurrencySelect({
  value,
  onChange,
  label,
  compact = false,
  excludeCodes = [],
  align = 'left',
}: CurrencySelectProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const selected = CURRENCY_MAP[value] ?? CURRENCIES[0];

  useEffect(() => {
    if (!open) return;
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKey);
    const frame = window.requestAnimationFrame(() => inputRef.current?.focus());
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKey);
      window.cancelAnimationFrame(frame);
    };
  }, [open]);

  const filteredCurrencies = useMemo(() => {
    const excluded = new Set(excludeCodes);
    const q = query.trim().toLowerCase();
    return CURRENCIES.filter((c) => {
      if (excluded.has(c.code)) return false;
      if (!q) return true;
      return (
        c.code.toLowerCase().includes(q) ||
        c.name.toLowerCase().includes(q) ||
        c.region.toLowerCase().includes(q)
      );
    });
  }, [excludeCodes, query]);

  const popularList = useMemo(() => {
    const excluded = new Set(excludeCodes);
    return POPULAR_CURRENCIES.filter((code) => !excluded.has(code));
  }, [excludeCodes]);

  const handleSelect = (code: string) => {
    onChange(code);
    setOpen(false);
    setQuery('');
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={label ? `${label}: ${selected.code} ${selected.name}` : `Select currency (${selected.code})`}
        className={
          compact
            ? 'inline-flex items-center gap-2 rounded-xl border px-2.5 py-1.5 text-sm font-semibold transition-colors hover:border-[var(--border-strong)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/30'
            : 'inline-flex items-center gap-2.5 rounded-xl border px-3 py-2 text-left transition-all hover:border-[var(--border-strong)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/30'
        }
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: open ? 'var(--accent)' : 'var(--border-subtle)',
          color: 'var(--text-primary)',
        }}
      >
        <CurrencyFlag code={selected.code} size={compact ? 'sm' : 'md'} />
        <span className="flex flex-col leading-tight">
          <span className={compact ? 'text-xs font-semibold tracking-wide' : 'text-sm font-semibold tracking-wide'}>
            {selected.code}
          </span>
          {!compact && (
            <span
              className="hidden max-w-[120px] truncate text-[11px] font-normal sm:block"
              style={{ color: 'var(--text-muted)' }}
            >
              {selected.name}
            </span>
          )}
        </span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 transition-transform duration-150 ${open ? 'rotate-180' : ''}`}
          style={{ color: 'var(--text-muted)' }}
        />
      </button>

      {open && (
        <div
          className={`popover-surface absolute z-50 mt-2 w-72 overflow-hidden rounded-2xl sm:w-80 ${
            align === 'right' ? 'right-0' : 'left-0'
          }`}
          role="dialog"
          aria-label="Choose currency"
        >
          <div className="border-b p-2.5" style={{ borderColor: 'var(--border-subtle)' }}>
            <div
              className="flex items-center gap-2 rounded-xl border px-3 py-2"
              style={{
                backgroundColor: 'var(--bg-input)',
                borderColor: 'var(--border-subtle)',
              }}
            >
              <Search className="h-4 w-4 shrink-0" style={{ color: 'var(--text-muted)' }} />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search code or currency…"
                className="w-full bg-transparent text-sm outline-none placeholder:text-[var(--text-muted)]"
                style={{ color: 'var(--text-primary)' }}
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="Clear search"
                  className="rounded p-0.5 transition-colors hover:bg-black/5 dark:hover:bg-white/10"
                >
                  <X className="h-3.5 w-3.5" style={{ color: 'var(--text-muted)' }} />
                </button>
              )}
            </div>

            {!query && popularList.length > 0 && (
              <div className="mt-2.5 flex flex-wrap gap-1.5 px-0.5">
                {popularList.slice(0, 6).map((code) => {
                  const active = code === value;
                  return (
                    <button
                      key={code}
                      type="button"
                      onClick={() => handleSelect(code)}
                      className="rounded-lg border px-2 py-1 text-[11px] font-semibold transition-colors"
                      style={{
                        backgroundColor: active ? 'var(--accent-soft)' : 'var(--bg-subtle)',
                        borderColor: active ? 'var(--accent-border)' : 'transparent',
                        color: active ? 'var(--accent)' : 'var(--text-secondary)',
                      }}
                    >
                      {code}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <ul className="thin-scroll max-h-64 overflow-y-auto p-1.5" role="listbox">
            {filteredCurrencies.length === 0 ? (
              <li
                className="px-3 py-6 text-center text-sm"
                style={{ color: 'var(--text-muted)' }}
              >
                No currencies match “{query}”
              </li>
            ) : (
              filteredCurrencies.map((currency) => {
                const isSelected = currency.code === value;
                return (
                  <li key={currency.code}>
                    <button
                      type="button"
                      role="option"
                      aria-selected={isSelected}
                      onClick={() => handleSelect(currency.code)}
                      className="flex w-full items-center justify-between gap-3 rounded-xl px-2.5 py-2 text-left transition-colors hover:bg-[var(--bg-subtle)]"
                      style={{
                        backgroundColor: isSelected ? 'var(--accent-soft)' : undefined,
                      }}
                    >
                      <span className="flex min-w-0 items-center gap-2.5">
                        <CurrencyFlag code={currency.code} size="md" />
                        <span className="min-w-0">
                          <span
                            className="block text-sm font-semibold leading-tight"
                            style={{ color: isSelected ? 'var(--accent)' : 'var(--text-primary)' }}
                          >
                            {currency.code}{' '}
                            <span
                              className="font-mono text-[11px] font-normal"
                              style={{ color: 'var(--text-muted)' }}
                            >
                              {currency.symbol}
                            </span>
                          </span>
                          <span
                            className="block truncate text-xs"
                            style={{ color: 'var(--text-muted)' }}
                          >
                            {currency.name}
                          </span>
                        </span>
                      </span>
                      {isSelected && (
                        <Check className="h-4 w-4 shrink-0" style={{ color: 'var(--accent)' }} />
                      )}
                    </button>
                  </li>
                );
              })
            )}
          </ul>
        </div>
      )}
    </div>
  );
}
