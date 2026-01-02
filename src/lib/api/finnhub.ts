// Finnhub API for company profiles, news, and real-time quotes
// Free tier: 60 calls/minute
// Docs: https://finnhub.io/docs/api

const FINNHUB_API_KEY = process.env.FINNHUB_API_KEY || '';
const BASE_URL = 'https://finnhub.io/api/v1';

export interface FinnhubCompanyProfile {
  ticker: string;
  name: string;
  country: string;
  currency: string;
  exchange: string;
  ipo: string;
  marketCapitalization: number;
  shareOutstanding: number;
  logo: string;
  phone: string;
  weburl: string;
  finnhubIndustry: string;
}

export interface FinnhubQuote {
  c: number;  // Current price
  d: number;  // Change
  dp: number; // Percent change
  h: number;  // High price of the day
  l: number;  // Low price of the day
  o: number;  // Open price of the day
  pc: number; // Previous close price
  t: number;  // Timestamp
}

export interface FinnhubNews {
  category: string;
  datetime: number;
  headline: string;
  id: number;
  image: string;
  related: string;
  source: string;
  summary: string;
  url: string;
}

export interface FinnhubBasicFinancials {
  metric: {
    '10DayAverageTradingVolume'?: number;
    '52WeekHigh'?: number;
    '52WeekLow'?: number;
    '52WeekPriceReturnDaily'?: number;
    beta?: number;
    bookValuePerShareQuarterly?: number;
    currentRatioQuarterly?: number;
    dividendYieldIndicatedAnnual?: number;
    epsBasicExclExtraItemsTTM?: number;
    epsGrowth3Y?: number;
    epsGrowth5Y?: number;
    grossMarginTTM?: number;
    marketCapitalization?: number;
    netProfitMarginTTM?: number;
    peBasicExclExtraTTM?: number;
    pegRatio?: number;
    priceToBookQuarterly?: number;
    priceToSalesAnnual?: number;
    revenueGrowth3Y?: number;
    revenueGrowth5Y?: number;
    roaRfy?: number;
    roeTTM?: number;
    totalDebtToEquityQuarterly?: number;
  };
  series: Record<string, any>;
}

async function finnhubFetch<T>(endpoint: string): Promise<T | null> {
  if (!FINNHUB_API_KEY) {
    console.warn('Finnhub API key not configured');
    return null;
  }

  try {
    const response = await fetch(`${BASE_URL}${endpoint}&token=${FINNHUB_API_KEY}`, {
      headers: { 'Accept': 'application/json' },
      next: { revalidate: 300 },
    });

    if (!response.ok) {
      console.error(`Finnhub error for ${endpoint}: ${response.status}`);
      return null;
    }

    return response.json();
  } catch (error) {
    console.error(`Finnhub fetch error:`, error);
    return null;
  }
}

// Get company profile (name, industry, logo, etc.)
export async function getCompanyProfile(ticker: string): Promise<FinnhubCompanyProfile | null> {
  const data = await finnhubFetch<any>(`/stock/profile2?symbol=${ticker}`);

  if (!data || !data.name) return null;

  return {
    ticker: data.ticker || ticker,
    name: data.name,
    country: data.country || '',
    currency: data.currency || 'USD',
    exchange: data.exchange || '',
    ipo: data.ipo || '',
    marketCapitalization: data.marketCapitalization || 0,
    shareOutstanding: data.shareOutstanding || 0,
    logo: data.logo || '',
    phone: data.phone || '',
    weburl: data.weburl || '',
    finnhubIndustry: data.finnhubIndustry || '',
  };
}

// Get real-time quote
export async function getQuote(ticker: string): Promise<FinnhubQuote | null> {
  return finnhubFetch<FinnhubQuote>(`/quote?symbol=${ticker}`);
}

// Get company news (last 7 days)
export async function getCompanyNews(ticker: string, daysBack: number = 7): Promise<FinnhubNews[]> {
  const to = new Date().toISOString().split('T')[0];
  const from = new Date(Date.now() - daysBack * 86400000).toISOString().split('T')[0];

  const data = await finnhubFetch<FinnhubNews[]>(`/company-news?symbol=${ticker}&from=${from}&to=${to}`);
  return data || [];
}

// Get basic financials (PE, margins, growth rates, etc.)
export async function getBasicFinancials(ticker: string): Promise<FinnhubBasicFinancials | null> {
  return finnhubFetch<FinnhubBasicFinancials>(`/stock/metric?symbol=${ticker}&metric=all`);
}

// Get peer companies
export async function getPeers(ticker: string): Promise<string[]> {
  const data = await finnhubFetch<string[]>(`/stock/peers?symbol=${ticker}`);
  return data || [];
}

// Check if API is configured
export function isFinnhubConfigured(): boolean {
  return !!FINNHUB_API_KEY;
}

