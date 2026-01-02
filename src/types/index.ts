// BullishIQ - Core Types

// Stock rating tiers based on framework score
export type StockTier = 'legendary' | 'epic' | 'rare' | 'common' | 'training';

// Stock categories for filtering
export type StockCategory = 
  | 'sports' 
  | 'gaming' 
  | 'entertainment' 
  | 'fashion_toys'
  | 'tech'
  | 'food_beverage'
  | 'retail'
  | 'healthcare'
  | 'finance'
  | 'travel'
  | 'automotive'
  | 'social_media';

// Company data structure
export interface Company {
  id: string;
  ticker: string;
  name: string;
  logo_url?: string;
  categories: StockCategory[];
  description?: string;
  score_fundamentals: number;
  score_valuation: number;
  score_momentum: number;
  score_industry: number;
  total_score: number;
  stock_tier: StockTier;
  current_price: number;
  price_change_percent: number;
  market_cap: number;
  last_score_update?: string;
  last_price_update?: string;
  is_active: boolean;
}

// Pillar score structure for display
export interface PillarScore {
  name: string;
  score: number;
  maxScore: number;
  description: string;
  weight: number;
}

// Stock score breakdown
export interface StockScore {
  total: number;
  tier: StockTier;
  pillars: {
    fundamentals: PillarScore;
    valuation: PillarScore;
    momentum: PillarScore;
    industry: PillarScore;
  };
  recommendation: string;
}

// Watchlist item
export interface WatchlistItem {
  ticker: string;
  addedAt: string;
  notes?: string;
  alertPriceAbove?: number;
  alertPriceBelow?: number;
}

// Search result
export interface SearchResult {
  symbol: string;
  name: string;
  exchange: string;
  type: string;
}

// Stock quote data
export interface StockQuote {
  ticker: string;
  price: number;
  change: number;
  changePercent: number;
  previousClose: number;
  open: number;
  dayHigh: number;
  dayLow: number;
  volume: number;
  avgVolume: number;
  marketCap: number;
  name: string;
}

// Market index data
export interface MarketIndex {
  symbol: string;
  name: string;
  price: number;
  change: number;
  changePercent: number;
}

// Trending data structure
export interface TrendingData {
  gainers: StockQuote[];
  losers: StockQuote[];
  mostActive: StockQuote[];
  trending: StockQuote[];
}

