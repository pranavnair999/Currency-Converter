import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CheatSheetCard } from './components/CheatSheetCard';
import { ConverterCard } from './components/ConverterCard';
import { Header } from './components/Header';
import { HistoryCard } from './components/HistoryCard';
import { RateAlertsCard } from './components/RateAlertsCard';
import { RateChart } from './components/RateChart';
import { WatchlistCard } from './components/WatchlistCard';
import { DEFAULT_WATCHLIST } from './data/currencies';
import { useHistoricalRates, useLatestRates } from './hooks/useExchangeRates';
import { useLocalStorage } from './hooks/useLocalStorage';
import { useTheme } from './hooks/useTheme';
import type { ConversionRecord, RateAlert, TimeRange } from './types/currency';
import {
  computeFeeBreakdown,
  getExchangeRate,
  parseAmount,
  sanitizeAmountInput,
} from './utils/conversion';

const MAX_HISTORY_ITEMS = 6;

function formatEditableNumber(value: number): string {
  if (!Number.isFinite(value) || value <= 0) return '';
  if (value >= 100) return value.toFixed(2).replace(/\.00$/, '');
  if (value >= 1) return value.toFixed(2).replace(/\.?0+$/, '');
  return value.toFixed(4).replace(/\.?0+$/, '');
}

export function App() {
  const { theme, toggleTheme } = useTheme();
  const amountInputRef = useRef<HTMLInputElement | null>(null);

  const [activeSide, setActiveSide] = useState<'from' | 'to'>('from');
  const [fromInput, setFromInput] = useState('1000');
  const [toInput, setToInput] = useState('');
  const [fromCurrency, setFromCurrency] = useLocalStorage('rateflow:from', 'USD');
  const [toCurrency, setToCurrency] = useLocalStorage('rateflow:to', 'INR');
  const [feePercent, setFeePercent] = useLocalStorage<number>('rateflow:fee', 0);
  const [range, setRange] = useState<TimeRange>('1M');
  const [watchlist, setWatchlist] = useLocalStorage<string[]>(
    'rateflow:watchlist',
    DEFAULT_WATCHLIST,
  );
  const [history, setHistory] = useLocalStorage<ConversionRecord[]>('rateflow:history', []);
  const [alerts, setAlerts] = useLocalStorage<RateAlert[]>('rateflow:alerts', []);

  const {
    data: latest,
    isLoading: isLatestLoading,
    isRefreshing,
    refresh,
  } = useLatestRates(fromCurrency);

  const { data: historical, isLoading: isHistoryLoading } = useHistoricalRates(
    fromCurrency,
    toCurrency,
    range,
  );

  const unitRate = useMemo(() => {
    if (!latest) return null;
    return getExchangeRate(fromCurrency, toCurrency, latest.base, latest.rates);
  }, [latest, fromCurrency, toCurrency]);

  const effectiveFactor = unitRate !== null ? unitRate * (1 - feePercent / 100) : null;

  const numericFromAmount = useMemo(() => {
    if (activeSide === 'from') return parseAmount(fromInput);
    const targetVal = parseAmount(toInput);
    if (effectiveFactor === null || effectiveFactor <= 0) return 0;
    return targetVal / effectiveFactor;
  }, [activeSide, fromInput, toInput, effectiveFactor]);

  const convertedValue = useMemo(() => {
    if (unitRate === null) return null;
    if (activeSide === 'to') return parseAmount(toInput);
    return numericFromAmount * unitRate;
  }, [activeSide, toInput, numericFromAmount, unitRate]);

  const displayFromText = useMemo(() => {
    if (activeSide === 'from') return fromInput;
    if (!toInput || numericFromAmount <= 0) return '';
    return formatEditableNumber(numericFromAmount);
  }, [activeSide, fromInput, toInput, numericFromAmount]);

  const displayToText = useMemo(() => {
    if (activeSide === 'to') return toInput;
    if (unitRate === null || numericFromAmount <= 0) return '';
    const net =
      feePercent > 0
        ? computeFeeBreakdown(numericFromAmount, unitRate, feePercent).netResult
        : numericFromAmount * unitRate;
    return formatEditableNumber(net);
  }, [activeSide, toInput, unitRate, numericFromAmount, feePercent]);

  const handleFromAmountChange = (raw: string) => {
    setActiveSide('from');
    setFromInput(sanitizeAmountInput(raw));
  };

  const handleToAmountChange = (raw: string) => {
    setActiveSide('to');
    setToInput(sanitizeAmountInput(raw));
  };

  const handleSwap = useCallback(() => {
    setFromCurrency(toCurrency);
    setToCurrency(fromCurrency);
  }, [fromCurrency, toCurrency, setFromCurrency, setToCurrency]);

  // Global keyboard shortcuts: "/" focuses amount, "s" swaps currencies
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const isTyping =
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.tagName === 'SELECT' ||
        target?.isContentEditable;

      if (isTyping || event.ctrlKey || event.metaKey || event.altKey) return;

      if (event.key === '/') {
        event.preventDefault();
        amountInputRef.current?.focus();
        amountInputRef.current?.select();
      } else if (event.key === 's' || event.key === 'S') {
        event.preventDefault();
        handleSwap();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleSwap]);

  const handleFromChange = (code: string) => {
    if (code === toCurrency) {
      setToCurrency(fromCurrency);
    }
    setFromCurrency(code);
  };

  const handleToChange = (code: string) => {
    if (code === fromCurrency) {
      setFromCurrency(toCurrency);
    }
    setToCurrency(code);
  };

  const handleSelectPair = (from: string, to: string) => {
    setFromCurrency(from);
    setToCurrency(to);
  };

  const handleSaveConversion = () => {
    if (unitRate === null || numericFromAmount <= 0) return;
    const netResult =
      feePercent > 0
        ? computeFeeBreakdown(numericFromAmount, unitRate, feePercent).netResult
        : numericFromAmount * unitRate;

    const record: ConversionRecord = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      amount: numericFromAmount,
      from: fromCurrency,
      to: toCurrency,
      result: netResult,
      rate: unitRate,
      feePercent: feePercent > 0 ? feePercent : undefined,
      timestamp: Date.now(),
    };
    setHistory((prev) => [record, ...prev].slice(0, MAX_HISTORY_ITEMS));
  };

  const handleRestore = (record: ConversionRecord) => {
    setActiveSide('from');
    setFromCurrency(record.from);
    setToCurrency(record.to);
    setFromInput(String(record.amount));
    if (typeof record.feePercent === 'number') {
      setFeePercent(record.feePercent);
    }
  };

  const handleAddWatchlist = (code: string) => {
    setWatchlist((prev) => (prev.includes(code) ? prev : [...prev, code]));
  };

  const handleRemoveWatchlist = (code: string) => {
    setWatchlist((prev) => prev.filter((item) => item !== code));
  };

  const handleAddAlert = (alert: Omit<RateAlert, 'id' | 'createdAt'>) => {
    const newAlert: RateAlert = {
      ...alert,
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      createdAt: Date.now(),
    };
    setAlerts((prev) => [newAlert, ...prev]);
  };

  const handleRemoveAlert = (id: string) => {
    setAlerts((prev) => prev.filter((item) => item.id !== id));
  };

  return (
    <div className="flex min-h-screen flex-col">
      <Header
        source={latest?.source}
        fetchedAt={latest?.fetchedAt}
        rateDate={latest?.date}
        isRefreshing={isRefreshing}
        onRefresh={refresh}
        theme={theme}
        onToggleTheme={toggleTheme}
      />

      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 px-4 pt-2 pb-12 sm:px-6">
        <ConverterCard
          amountInputRef={amountInputRef}
          fromText={displayFromText}
          toText={displayToText}
          activeSide={activeSide}
          onFromAmountChange={handleFromAmountChange}
          onToAmountChange={handleToAmountChange}
          fromCurrency={fromCurrency}
          toCurrency={toCurrency}
          onFromChange={handleFromChange}
          onToChange={handleToChange}
          onSwap={handleSwap}
          numericFromAmount={numericFromAmount}
          convertedValue={convertedValue}
          unitRate={unitRate}
          feePercent={feePercent}
          onFeeChange={setFeePercent}
          rateDate={latest?.date}
          source={latest?.source}
          isLoading={isLatestLoading}
          onSaveConversion={handleSaveConversion}
        />

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <RateChart
              fromCurrency={fromCurrency}
              toCurrency={toCurrency}
              range={range}
              onRangeChange={setRange}
              points={historical?.points ?? []}
              source={historical?.source}
              isLoading={isHistoryLoading}
            />
          </div>
          <div className="lg:col-span-5">
            <WatchlistCard
              amount={numericFromAmount}
              fromCurrency={fromCurrency}
              activeTarget={toCurrency}
              watchlist={watchlist}
              ratesBase={latest?.base ?? fromCurrency}
              rates={latest?.rates ?? {}}
              onSelectTarget={handleToChange}
              onAddCurrency={handleAddWatchlist}
              onRemoveCurrency={handleRemoveWatchlist}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <RateAlertsCard
              fromCurrency={fromCurrency}
              toCurrency={toCurrency}
              currentRate={unitRate}
              ratesBase={latest?.base ?? fromCurrency}
              rates={latest?.rates ?? {}}
              alerts={alerts}
              onAddAlert={handleAddAlert}
              onRemoveAlert={handleRemoveAlert}
              onSelectPair={handleSelectPair}
            />
          </div>
          <div className="lg:col-span-7">
            <CheatSheetCard
              fromCurrency={fromCurrency}
              toCurrency={toCurrency}
              unitRate={unitRate}
            />
          </div>
        </div>

        <HistoryCard
          records={history}
          onRestore={handleRestore}
          onClear={() => setHistory([])}
        />
      </main>

      <footer
        className="border-t py-6 text-center text-xs"
        style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-muted)' }}
      >
        <p>
          Exchange rates provided by the{' '}
          <a
            href="https://frankfurter.dev/"
            target="_blank"
            rel="noreferrer"
            className="font-medium underline underline-offset-2 transition-colors hover:text-[var(--accent)]"
          >
            Frankfurter API
          </a>{' '}
          (ECB reference data). Rates are mid-market estimates for informational purposes.
        </p>
      </footer>
    </div>
  );
}

export default App;
