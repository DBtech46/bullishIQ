// Earnings Calendar API - Fetches upcoming earnings announcements
// Uses Finnhub earnings calendar endpoint

import { NextRequest, NextResponse } from 'next/server';

const FINNHUB_API_KEY = process.env.FINNHUB_API_KEY || '';
const BASE_URL = 'https://finnhub.io/api/v1';

export interface EarningsEvent {
  symbol: string;
  date: string;
  hour: 'bmo' | 'amc' | 'dmh' | ''; // before market open, after market close, during market hours
  epsEstimate: number | null;
  epsActual: number | null;
  revenueEstimate: number | null;
  revenueActual: number | null;
  quarter: number;
  year: number;
}

// Major stocks to track - focus on high-profile earnings
const TRACKED_SYMBOLS = [
  'AAPL', 'MSFT', 'GOOGL', 'AMZN', 'META', 'NVDA', 'TSLA', 'JPM', 'V', 'JNJ',
  'WMT', 'PG', 'UNH', 'HD', 'MA', 'DIS', 'PYPL', 'NFLX', 'ADBE', 'CRM',
  'INTC', 'AMD', 'CSCO', 'PEP', 'KO', 'COST', 'ABBV', 'MRK', 'TMO', 'NKE',
  'BA', 'CAT', 'GS', 'IBM', 'GE', 'F', 'GM', 'XOM', 'CVX', 'T'
];

async function getEarningsCalendar(): Promise<EarningsEvent[]> {
  if (!FINNHUB_API_KEY) {
    return [];
  }

  // Get earnings for the next 14 days
  const from = new Date().toISOString().split('T')[0];
  const to = new Date(Date.now() + 14 * 86400000).toISOString().split('T')[0];

  try {
    const response = await fetch(
      `${BASE_URL}/calendar/earnings?from=${from}&to=${to}&token=${FINNHUB_API_KEY}`,
      { next: { revalidate: 3600 } } // Cache for 1 hour
    );

    if (!response.ok) {
      console.error('Finnhub earnings calendar error:', response.status);
      return [];
    }

    const data = await response.json();

    if (!data.earningsCalendar) {
      return [];
    }

    // Filter to tracked symbols and format
    const earnings: EarningsEvent[] = data.earningsCalendar
      .filter((item: any) => TRACKED_SYMBOLS.includes(item.symbol))
      .map((item: any) => ({
        symbol: item.symbol,
        date: item.date,
        hour: item.hour || '',
        epsEstimate: item.epsEstimate ?? null,
        epsActual: item.epsActual ?? null,
        revenueEstimate: item.revenueEstimate ?? null,
        revenueActual: item.revenueActual ?? null,
        quarter: item.quarter || 0,
        year: item.year || new Date().getFullYear(),
      }))
      .sort((a: EarningsEvent, b: EarningsEvent) =>
        new Date(a.date).getTime() - new Date(b.date).getTime()
      );

    return earnings;
  } catch (error) {
    console.error('Failed to fetch earnings calendar:', error);
    return [];
  }
}

// Get earnings for a specific stock
async function getStockEarnings(ticker: string): Promise<EarningsEvent[]> {
  if (!FINNHUB_API_KEY) {
    return [];
  }

  const from = new Date().toISOString().split('T')[0];
  const to = new Date(Date.now() + 90 * 86400000).toISOString().split('T')[0]; // 90 days out

  try {
    const response = await fetch(
      `${BASE_URL}/calendar/earnings?symbol=${ticker}&from=${from}&to=${to}&token=${FINNHUB_API_KEY}`,
      { next: { revalidate: 3600 } }
    );

    if (!response.ok) {
      return [];
    }

    const data = await response.json();

    if (!data.earningsCalendar) {
      return [];
    }

    return data.earningsCalendar.map((item: any) => ({
      symbol: item.symbol,
      date: item.date,
      hour: item.hour || '',
      epsEstimate: item.epsEstimate ?? null,
      epsActual: item.epsActual ?? null,
      revenueEstimate: item.revenueEstimate ?? null,
      revenueActual: item.revenueActual ?? null,
      quarter: item.quarter || 0,
      year: item.year || new Date().getFullYear(),
    }));
  } catch (error) {
    console.error('Failed to fetch stock earnings:', error);
    return [];
  }
}

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const ticker = searchParams.get('ticker');

  try {
    let earnings: EarningsEvent[] = [];

    if (ticker) {
      earnings = await getStockEarnings(ticker.toUpperCase());
    } else {
      earnings = await getEarningsCalendar();
    }

    return NextResponse.json({
      success: true,
      earnings,
      count: earnings.length,
      timestamp: Date.now(),
    });
  } catch (error) {
    console.error('Earnings API error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch earnings', earnings: [] },
      { status: 500 }
    );
  }
}
