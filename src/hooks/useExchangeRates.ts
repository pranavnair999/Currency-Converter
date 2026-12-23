import { useCallback, useEffect, useRef, useState } from 'react';
import { fetchHistoricalRates, fetchLatestRates } from '../api/ratesApi';
import type {
  HistoricalRatesResponse,
  LatestRatesResponse,
  TimeRange,
} from '../types/currency';

export function useLatestRates(base: string) {
  const [data, setData] = useState<LatestRatesResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const requestIdRef = useRef(0);

  const load = useCallback(
    async (forceRefresh = false) => {
      const requestId = ++requestIdRef.current;
      if (forceRefresh) {
        setIsRefreshing(true);
      } else {
        setIsLoading(true);
      }

      try {
        const result = await fetchLatestRates(base, { forceRefresh });
        if (requestId === requestIdRef.current) {
          setData(result);
        }
      } finally {
        if (requestId === requestIdRef.current) {
          setIsLoading(false);
          setIsRefreshing(false);
        }
      }
    },
    [base],
  );

  useEffect(() => {
    void load(false);
  }, [load]);

  const refresh = useCallback(() => {
    void load(true);
  }, [load]);

  return { data, isLoading, isRefreshing, refresh };
}

export function useHistoricalRates(base: string, target: string, range: TimeRange) {
  const [data, setData] = useState<HistoricalRatesResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const requestIdRef = useRef(0);

  useEffect(() => {
    const requestId = ++requestIdRef.current;
    setIsLoading(true);

    fetchHistoricalRates(base, target, range)
      .then((result) => {
        if (requestId === requestIdRef.current) {
          setData(result);
        }
      })
      .finally(() => {
        if (requestId === requestIdRef.current) {
          setIsLoading(false);
        }
      });
  }, [base, target, range]);

  return { data, isLoading };
}
