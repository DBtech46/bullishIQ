'use client';

import { useState, useEffect, useCallback } from 'react';
import { FinancialMetrics } from '@/lib/api/yahoo-finance';
import { ScoreBreakdown, StockScores } from '@/lib/scoring/calculate-scores';

interface StockAnalysisData {
  ticker: string;
  name: string;
  metrics: FinancialMetrics;
  breakdown: ScoreBreakdown;
  lastUpdated: string;
}

interface UseStockAnalysisResult {
  data: StockAnalysisData | null;
  scores: StockScores | null;
  metrics: FinancialMetrics | null;
  isLoading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

export function useStockAnalysis(ticker: string): UseStockAnalysisResult {
  const [data, setData] = useState<StockAnalysisData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAnalysis = useCallback(async () => {
    if (!ticker) {
      setError('No ticker provided');
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch(`/api/stocks/analysis?ticker=${encodeURIComponent(ticker)}`);
      const result = await response.json();

      if (!result.success) {
        setError(result.error || 'Failed to fetch stock analysis');
        setData(null);
      } else {
        setData({
          ticker: result.ticker,
          name: result.name,
          metrics: result.metrics,
          breakdown: result.breakdown,
          lastUpdated: result.lastUpdated,
        });
        setError(null);
      }
    } catch (err) {
      setError('Failed to connect to analysis service');
      setData(null);
    } finally {
      setIsLoading(false);
    }
  }, [ticker]);

  useEffect(() => {
    fetchAnalysis();
  }, [fetchAnalysis]);

  return {
    data,
    scores: data?.breakdown.scores ?? null,
    metrics: data?.metrics ?? null,
    isLoading,
    error,
    refetch: fetchAnalysis,
  };
}

export function useMultipleStockAnalysis(tickers: string[]) {
  const [data, setData] = useState<Map<string, StockAnalysisData>>(new Map());
  const [isLoading, setIsLoading] = useState(true);
  const [errors, setErrors] = useState<Map<string, string>>(new Map());

  const fetchAll = useCallback(async () => {
    if (tickers.length === 0) {
      setIsLoading(false);
      return;
    }

    setIsLoading(true);

    const results = await Promise.allSettled(
      tickers.map(async (ticker) => {
        const response = await fetch(`/api/stocks/analysis?ticker=${encodeURIComponent(ticker)}`);
        const result = await response.json();
        return { ticker, result };
      })
    );

    const newData = new Map<string, StockAnalysisData>();
    const newErrors = new Map<string, string>();

    results.forEach((result, index) => {
      const ticker = tickers[index];
      if (result.status === 'fulfilled') {
        if (result.value.result.success) {
          newData.set(ticker, {
            ticker: result.value.result.ticker,
            name: result.value.result.name,
            metrics: result.value.result.metrics,
            breakdown: result.value.result.breakdown,
            lastUpdated: result.value.result.lastUpdated,
          });
        } else {
          newErrors.set(ticker, result.value.result.error);
        }
      } else {
        newErrors.set(ticker, 'Failed to fetch');
      }
    });

    setData(newData);
    setErrors(newErrors);
    setIsLoading(false);
  }, [tickers]);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  return { data, isLoading, errors, refetch: fetchAll };
}

