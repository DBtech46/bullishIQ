'use client';

import { useState, useEffect, useCallback } from 'react';

export interface NewsItem {
  id: string;
  headline: string;
  summary: string;
  source: string;
  url: string;
  image: string;
  datetime: number;
  related: string[];
  category: string;
}

interface UseNewsOptions {
  ticker?: string;
  autoRefresh?: boolean;
  refreshInterval?: number;
}

export function useNews(options: UseNewsOptions = {}) {
  const { ticker, autoRefresh = false, refreshInterval = 300000 } = options;
  const [news, setNews] = useState<NewsItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchNews = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const params = new URLSearchParams();
      if (ticker) {
        params.set('ticker', ticker);
        params.set('type', 'stock');
      } else {
        params.set('type', 'market');
      }

      const response = await fetch(`/api/news?${params.toString()}`);
      const data = await response.json();

      if (data.success) {
        setNews(data.news);
      } else {
        setError(data.error || 'Failed to fetch news');
      }
    } catch (err) {
      setError('Failed to fetch news');
      console.error('News fetch error:', err);
    } finally {
      setIsLoading(false);
    }
  }, [ticker]);

  useEffect(() => {
    fetchNews();

    if (autoRefresh) {
      const interval = setInterval(fetchNews, refreshInterval);
      return () => clearInterval(interval);
    }
  }, [fetchNews, autoRefresh, refreshInterval]);

  return {
    news,
    isLoading,
    error,
    refresh: fetchNews,
  };
}
