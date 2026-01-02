'use client';

import { useState, useEffect, useCallback } from 'react';

export interface SectorPerformance {
  symbol: string;
  name: string;
  sector: string;
  price: number;
  change: number;
  changePercent: number;
}

export interface SectorSummary {
  gainers: number;
  losers: number;
  unchanged: number;
  averageChange: number;
}

export function useSectors() {
  const [sectors, setSectors] = useState<SectorPerformance[]>([]);
  const [summary, setSummary] = useState<SectorSummary | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchSectors = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/sectors');
      const data = await response.json();

      if (data.success) {
        setSectors(data.sectors);
        setSummary(data.summary);
      } else {
        setError(data.error || 'Failed to fetch sector data');
      }
    } catch (err) {
      setError('Failed to fetch sector performance');
      console.error('Sectors fetch error:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSectors();

    // Refresh every 5 minutes
    const interval = setInterval(fetchSectors, 300000);
    return () => clearInterval(interval);
  }, [fetchSectors]);

  return {
    sectors,
    summary,
    isLoading,
    error,
    refresh: fetchSectors,
  };
}
