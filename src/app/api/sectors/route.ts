// Sector Performance API - Tracks sector ETFs as proxies for sector performance
// Uses Yahoo Finance for sector ETF data

import { NextRequest, NextResponse } from 'next/server';
import { getStockQuote } from '@/lib/api/yahoo-finance';

// Sector ETFs as proxies for sector performance
const SECTOR_ETFS = [
  { symbol: 'XLK', name: 'Technology', sector: 'Technology' },
  { symbol: 'XLF', name: 'Financials', sector: 'Financial Services' },
  { symbol: 'XLV', name: 'Healthcare', sector: 'Healthcare' },
  { symbol: 'XLE', name: 'Energy', sector: 'Energy' },
  { symbol: 'XLY', name: 'Consumer Discretionary', sector: 'Consumer Cyclical' },
  { symbol: 'XLP', name: 'Consumer Staples', sector: 'Consumer Defensive' },
  { symbol: 'XLI', name: 'Industrials', sector: 'Industrials' },
  { symbol: 'XLU', name: 'Utilities', sector: 'Utilities' },
  { symbol: 'XLB', name: 'Materials', sector: 'Basic Materials' },
  { symbol: 'XLRE', name: 'Real Estate', sector: 'Real Estate' },
  { symbol: 'XLC', name: 'Communication Services', sector: 'Communication Services' },
];

export interface SectorPerformance {
  symbol: string;
  name: string;
  sector: string;
  price: number;
  change: number;
  changePercent: number;
}

async function getSectorPerformance(): Promise<SectorPerformance[]> {
  const results: SectorPerformance[] = [];

  // Fetch all sector ETFs in parallel
  const promises = SECTOR_ETFS.map(async (etf) => {
    try {
      const quote = await getStockQuote(etf.symbol);

      if (quote) {
        return {
          symbol: etf.symbol,
          name: etf.name,
          sector: etf.sector,
          price: quote.price || 0,
          change: quote.change || 0,
          changePercent: quote.changePercent || 0,
        };
      }
      return null;
    } catch (error) {
      console.error(`Failed to fetch ${etf.symbol}:`, error);
      return null;
    }
  });

  const settled = await Promise.all(promises);

  for (const result of settled) {
    if (result) {
      results.push(result);
    }
  }

  // Sort by performance (best to worst)
  return results.sort((a, b) => b.changePercent - a.changePercent);
}

export async function GET(request: NextRequest) {
  try {
    const sectors = await getSectorPerformance();

    // Calculate market breadth
    const gainers = sectors.filter(s => s.changePercent > 0).length;
    const losers = sectors.filter(s => s.changePercent < 0).length;
    const avgChange = sectors.reduce((sum, s) => sum + s.changePercent, 0) / sectors.length;

    return NextResponse.json({
      success: true,
      sectors,
      summary: {
        gainers,
        losers,
        unchanged: sectors.length - gainers - losers,
        averageChange: avgChange,
      },
      timestamp: Date.now(),
    });
  } catch (error) {
    console.error('Sectors API error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch sector data', sectors: [] },
      { status: 500 }
    );
  }
}
