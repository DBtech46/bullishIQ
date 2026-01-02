'use client';

import { useState, useCallback, useEffect, useRef } from 'react';

interface SearchResult {
  symbol: string;
  name: string;
  exchange: string;
  type: string;
}

interface StockQuote {
  ticker: string;
  price: number;
  change: number;
  changePercent: number;
  marketCap: number;
  name: string;
  volume: number;
}

interface TrendingData {
  gainers: StockQuote[];
  losers: StockQuote[];
  mostActive: StockQuote[];
  trending: StockQuote[];
}

interface MarketIndex {
  symbol: string;
  name: string;
  price: number;
  change: number;
  changePercent: number;
}

export function useStockSearch() {
  const [results, setResults] = useState<SearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  const search = useCallback(async (query: string) => {
    if (!query || query.length < 1) {
      setResults([]);
      return;
    }

    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    abortControllerRef.current = new AbortController();
    setIsSearching(true);
    setError(null);

    try {
      const response = await fetch(
        `/api/stocks/search?q=${encodeURIComponent(query)}`,
        { signal: abortControllerRef.current.signal }
      );

      if (!response.ok) {
        throw new Error('Search failed');
      }

      const data = await response.json();
      setResults(data);
    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') {
        return;
      }
      console.error('Search error:', err);
      setError('Failed to search stocks');
      setResults([]);
    } finally {
      setIsSearching(false);
    }
  }, []);

  const clearResults = useCallback(() => {
    setResults([]);
  }, []);

  return { results, isSearching, error, search, clearResults };
}

export function useAnyStockQuote(ticker: string | null) {
  const [quote, setQuote] = useState<StockQuote | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchQuote = useCallback(async () => {
    if (!ticker) {
      setQuote(null);
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch(`/api/stocks?ticker=${ticker}`);

      if (!response.ok) {
        throw new Error('Stock not found');
      }

      const data = await response.json();
      setQuote(data);
    } catch (err) {
      console.error('Quote fetch error:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch quote');
      setQuote(null);
    } finally {
      setIsLoading(false);
    }
  }, [ticker]);

  useEffect(() => {
    fetchQuote();
  }, [fetchQuote]);

  return { quote, isLoading, error, refresh: fetchQuote };
}

export function useTrendingStocks() {
  const [data, setData] = useState<TrendingData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchTrending = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/stocks/trending');

      if (!response.ok) {
        throw new Error('Failed to fetch trending stocks');
      }

      const data = await response.json();
      setData(data);
    } catch (err) {
      console.error('Trending fetch error:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch trending');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTrending();
    
    const interval = setInterval(fetchTrending, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, [fetchTrending]);

  return { data, isLoading, error, refresh: fetchTrending };
}

export function useMarketIndices() {
  const [indices, setIndices] = useState<MarketIndex[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchIndices = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/stocks/trending?type=indices');

      if (!response.ok) {
        throw new Error('Failed to fetch market indices');
      }

      const data = await response.json();
      setIndices(data);
    } catch (err) {
      console.error('Indices fetch error:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch indices');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchIndices();
    
    const interval = setInterval(fetchIndices, 2 * 60 * 1000);
    return () => clearInterval(interval);
  }, [fetchIndices]);

  return { indices, isLoading, error, refresh: fetchIndices };
}

