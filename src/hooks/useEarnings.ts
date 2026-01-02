'use client';

import { useState, useEffect, useCallback } from 'react';

export interface EarningsEvent {
  symbol: string;
  date: string;
  hour: 'bmo' | 'amc' | 'dmh' | '';
  epsEstimate: number | null;
  epsActual: number | null;
  revenueEstimate: number | null;
  revenueActual: number | null;
  quarter: number;
  year: number;
}

interface UseEarningsOptions {
  ticker?: string;
}

export function useEarnings(options: UseEarningsOptions = {}) {
  const { ticker } = options;
  const [earnings, setEarnings] = useState<EarningsEvent[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchEarnings = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const params = ticker ? `?ticker=${ticker}` : '';
      const response = await fetch(`/api/earnings${params}`);
      const data = await response.json();

      if (data.success) {
        setEarnings(data.earnings);
      } else {
        setError(data.error || 'Failed to fetch earnings');
      }
    } catch (err) {
      setError('Failed to fetch earnings calendar');
      console.error('Earnings fetch error:', err);
    } finally {
      setIsLoading(false);
    }
  }, [ticker]);

  useEffect(() => {
    fetchEarnings();
  }, [fetchEarnings]);

  return {
    earnings,
    isLoading,
    error,
    refresh: fetchEarnings,
  };
}
