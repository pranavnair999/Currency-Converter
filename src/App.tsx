import { useMemo, useState } from 'react';
import { ConverterCard } from './components/ConverterCard';
import { Header } from './components/Header';
import { HistoryCard } from './components/HistoryCard';
import { RateChart } from './components/RateChart';
import { WatchlistCard } from './components/WatchlistCard';
import { DEFAULT_WATCHLIST } from './data/currencies';
import { useHistoricalRates, useLatestRates } from './hooks/useExchangeRates';
import { useLocalStorage } from './hooks/useLocalStorage';
import { useTheme } from './hooks/useTheme';
import type { ConversionRecord, TimeRange } from './types/currency';
import { convertAmount, getExchangeRate, parseAmount, sanitizeAmountInput } from './utils/conversion';

const MAX_HISTORY_ITEMS = 6;

export function App() {
  const { theme, toggleTheme } = useTheme();
  const [amountText, setAmountText] = useState('1000');
  const [fromCurrency, setFromCurrency] = useLocalStorage('rateflow:from', 'USD');
  const [toCurrency, setToCurrency] = useLocalStorage('rateflow:to', 'INR');
  const [range, setRange] = useState<TimeRange>('1M');
  const [watchlist, setWatchlist] = useLocalStorage<string[]>(
    'rateflow:watchlist',
    DEFAULT_WATCHLIST,
  );
  const [history, setHistory] = useLocalStorage<ConversionRecord[]>('rateflow:history', []);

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

  const numericAmount = useMemo(() => parseAmount(amountText), [amountText]);

  const unitRate = useMemo(() => {
    if (!latest) return null;
    return getExchangeRate(fromCurrency, toCurrency, latest.base, latest.rates);
  }, [latest, fromCurrency, toCurrency]);

  const convertedValue = useMemo(() => {
    if (!latest) return null;
    return convertAmount(numericAmount, fromCurrency, toCurrency, latest.base, latest.rates);
  }, [latest, numericAmount, fromCurrency, toCurrency]);

  const handleAmountChange = (raw: string) => {
    setAmountText(sanitizeAmountInput(raw));
  };

  const handleSwap = () => {
    setFromCurrency(toCurrency);
    setToCurrency(fromCurrency);
  };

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

  const handleSaveConversion = () => {
    if (convertedValue === null || unitRate === null || numericAmount <= 0) return;
    const record: ConversionRecord = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      amount: numericAmount,
      from: fromCurrency,
      to: toCurrency,
      result: convertedValue,
      rate: unitRate,
      timestamp: Date.now(),
    };
    setHistory((prev) => [record, ...prev].slice(0, MAX_HISTORY_ITEMS));
  };

  const handleRestore = (record: ConversionRecord) => {
    setFromCurrency(record.from);
    setToCurrency(record.to);
    setAmountText(String(record.amount));
  };

  const handleAddWatchlist = (code: string) => {
    setWatchlist((prev) => (prev.includes(code) ? prev : [...prev, code]));
  };

  const handleRemoveWatchlist = (code: string) => {
    setWatchlist((prev) => prev.filter((item) => item !== code));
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
          amountText={amountText}
          onAmountChange={handleAmountChange}
          fromCurrency={fromCurrency}
          toCurrency={toCurrency}
          onFromChange={handleFromChange}
          onToChange={handleToChange}
          onSwap={handleSwap}
          convertedValue={convertedValue}
          unitRate={unitRate}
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
              amount={numericAmount}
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
