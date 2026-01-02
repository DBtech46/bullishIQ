// Twelve Data API for prices, technicals, and fundamentals
// Free tier: 800 calls/day, 8 calls/minute
// Docs: https://twelvedata.com/docs

const TWELVEDATA_API_KEY = process.env.TWELVEDATA_API_KEY || '';
const BASE_URL = 'https://api.twelvedata.com';

export interface TwelveDataQuote {
  symbol: string;
  name: string;
  exchange: string;
  currency: string;
  datetime: string;
  timestamp: number;
  open: string;
  high: string;
  low: string;
  close: string;
  volume: string;
  previous_close: string;
  change: string;
  percent_change: string;
  average_volume: string;
  fifty_two_week: {
    low: string;
    high: string;
    low_change: string;
    high_change: string;
    low_change_percent: string;
    high_change_percent: string;
    range: string;
  };
}

export interface TwelveDataProfile {
  symbol: string;
  name: string;
  exchange: string;
  sector: string;
  industry: string;
  employees: number;
  website: string;
  description: string;
  type: string;
  CEO: string;
  address: string;
  city: string;
  state: string;
  country: string;
  phone: string;
}

export interface TwelveDataStatistics {
  symbol: string;
  name: string;
  exchange: string;
  statistics: {
    valuations_metrics: {
      market_capitalization: number;
      enterprise_value: number;
      trailing_pe: number;
      forward_pe: number;
      peg_ratio: number;
      price_to_sales_ttm: number;
      price_to_book_mrq: number;
      enterprise_to_revenue: number;
      enterprise_to_ebitda: number;
    };
    financials: {
      profit_margin: number;
      operating_margin: number;
      return_on_assets_ttm: number;
      return_on_equity_ttm: number;
      revenue_ttm: number;
      revenue_per_share_ttm: number;
      quarterly_revenue_growth_yoy: number;
      gross_profit_ttm: number;
      ebitda: number;
      net_income_to_common_ttm: number;
      diluted_eps_ttm: number;
      quarterly_earnings_growth_yoy: number;
      total_cash_mrq: number;
      total_cash_per_share_mrq: number;
      total_debt_mrq: number;
      total_debt_to_equity_mrq: number;
      current_ratio_mrq: number;
      book_value_per_share_mrq: number;
      operating_cash_flow_ttm: number;
      levered_free_cash_flow_ttm: number;
    };
    stock_statistics: {
      shares_outstanding: number;
      float_shares: number;
      avg_10_volume: number;
      avg_90_volume: number;
      shares_short: number;
      short_ratio: number;
      percent_held_by_insiders: number;
      percent_held_by_institutions: number;
    };
    dividends_and_splits: {
      forward_annual_dividend_rate: number;
      forward_annual_dividend_yield: number;
      trailing_annual_dividend_rate: number;
      trailing_annual_dividend_yield: number;
      payout_ratio: number;
      dividend_date: string;
      ex_dividend_date: string;
      last_split_factor: string;
      last_split_date: string;
    };
  };
}

async function twelveDataFetch<T>(endpoint: string): Promise<T | null> {
  if (!TWELVEDATA_API_KEY) {
    console.warn('Twelve Data API key not configured');
    return null;
  }

  try {
    const separator = endpoint.includes('?') ? '&' : '?';
    const response = await fetch(`${BASE_URL}${endpoint}${separator}apikey=${TWELVEDATA_API_KEY}`, {
      headers: { 'Accept': 'application/json' },
      next: { revalidate: 300 },
    });

    if (!response.ok) {
      console.error(`Twelve Data error for ${endpoint}: ${response.status}`);
      return null;
    }

    const data = await response.json();

    if (data.status === 'error') {
      console.error(`Twelve Data API error: ${data.message}`);
      return null;
    }

    return data;
  } catch (error) {
    console.error(`Twelve Data fetch error:`, error);
    return null;
  }
}

// Get real-time quote with extended info
export async function getTwelveDataQuote(ticker: string): Promise<TwelveDataQuote | null> {
  return twelveDataFetch<TwelveDataQuote>(`/quote?symbol=${ticker}&interval=1day`);
}

// Get company profile with description
export async function getProfile(ticker: string): Promise<TwelveDataProfile | null> {
  return twelveDataFetch<TwelveDataProfile>(`/profile?symbol=${ticker}`);
}

// Get comprehensive statistics (financials, valuations, etc.)
export async function getStatistics(ticker: string): Promise<TwelveDataStatistics | null> {
  return twelveDataFetch<TwelveDataStatistics>(`/statistics?symbol=${ticker}`);
}

// Get current price only (lighter endpoint)
export async function getPrice(ticker: string): Promise<{ price: number } | null> {
  const data = await twelveDataFetch<{ price: string }>(`/price?symbol=${ticker}`);
  if (!data) return null;
  return { price: parseFloat(data.price) };
}

// Get logo URL
export async function getLogo(ticker: string): Promise<string | null> {
  const data = await twelveDataFetch<{ url: string }>(`/logo?symbol=${ticker}`);
  return data?.url || null;
}

// Check if API is configured
export function isTwelveDataConfigured(): boolean {
  return !!TWELVEDATA_API_KEY;
}

