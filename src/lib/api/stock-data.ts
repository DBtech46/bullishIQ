// Unified stock data service with multiple API fallbacks
// Priority: Yahoo Finance -> Finnhub -> Twelve Data

import * as yahoo from './yahoo-finance';
import * as finnhub from './finnhub';
import * as twelvedata from './twelvedata';

export interface UnifiedStockData {
  ticker: string;
  name: string;
  description: string | null;
  sector: string | null;
  industry: string | null;
  logo: string | null;
  website: string | null;

  // Price data
  price: number;
  change: number;
  changePercent: number;
  previousClose: number;

  // 52-week range
  fiftyTwoWeekHigh: number;
  fiftyTwoWeekLow: number;

  // Valuation
  marketCap: number;
  peRatio: number | null;
  forwardPE: number | null;
  pegRatio: number | null;
  priceToBook: number | null;
  priceToSales: number | null;

  // Financials / Profitability
  profitMargin: number | null;
  grossMargin: number | null;
  operatingMargin: number | null;
  revenueGrowth: number | null;
  earningsGrowth: number | null;
  returnOnEquity: number | null;
  returnOnAssets: number | null;
  currentRatio: number | null;
  debtToEquity: number | null;

  // Technical
  fiftyDayMA: number | null;
  twoHundredDayMA: number | null;
  beta: number | null;

  // Volume
  volume: number;
  avgVolume: number;

  // Dividend
  dividendYield: number | null;

  // Analyst
  recommendationMean: number | null;
  targetPrice: number | null;

  // Meta
  source: 'yahoo' | 'finnhub' | 'twelvedata' | 'mixed';
  lastUpdated: string;
}

export interface DataSourceStatus {
  yahoo: boolean;
  finnhub: boolean;
  twelvedata: boolean;
}

// Check which APIs are configured
export function getConfiguredSources(): DataSourceStatus {
  return {
    yahoo: true,
    finnhub: finnhub.isFinnhubConfigured(),
    twelvedata: twelvedata.isTwelveDataConfigured(),
  };
}

// Get comprehensive stock data with fallbacks
export async function getStockData(ticker: string): Promise<UnifiedStockData | null> {
  const sources = getConfiguredSources();

  let result: Partial<UnifiedStockData> = {
    ticker,
    source: 'mixed',
    lastUpdated: new Date().toISOString(),
  };

  // Try Yahoo Finance first
  try {
    const yahooMetrics = await yahoo.getFinancialMetrics(ticker);
    if (yahooMetrics) {
      result = {
        ...result,
        name: yahooMetrics.name,
        description: yahooMetrics.description,
        sector: yahooMetrics.sector,
        industry: yahooMetrics.industry,
        price: yahooMetrics.price,
        change: yahooMetrics.change,
        changePercent: yahooMetrics.changePercent,
        previousClose: yahooMetrics.price - yahooMetrics.change,
        fiftyTwoWeekHigh: yahooMetrics.fiftyTwoWeekHigh,
        fiftyTwoWeekLow: yahooMetrics.fiftyTwoWeekLow,
        marketCap: yahooMetrics.marketCap,
        peRatio: yahooMetrics.peRatio,
        forwardPE: yahooMetrics.forwardPE,
        pegRatio: yahooMetrics.pegRatio,
        priceToBook: yahooMetrics.priceToBook,
        priceToSales: yahooMetrics.priceToSales,
        profitMargin: yahooMetrics.profitMargin,
        grossMargin: yahooMetrics.grossMargin,
        operatingMargin: yahooMetrics.operatingMargin,
        revenueGrowth: yahooMetrics.revenueGrowth,
        earningsGrowth: yahooMetrics.earningsGrowth,
        returnOnEquity: yahooMetrics.returnOnEquity,
        returnOnAssets: yahooMetrics.returnOnAssets,
        currentRatio: yahooMetrics.currentRatio,
        debtToEquity: yahooMetrics.debtToEquity,
        fiftyDayMA: yahooMetrics.fiftyDayMA,
        twoHundredDayMA: yahooMetrics.twoHundredDayMA,
        beta: yahooMetrics.beta,
        volume: yahooMetrics.volume,
        avgVolume: yahooMetrics.avgVolume,
        dividendYield: yahooMetrics.dividendYield,
        recommendationMean: yahooMetrics.recommendationMean,
        targetPrice: yahooMetrics.targetPrice,
        source: 'yahoo',
      };

      if (result.price && result.price > 0) {
        return result as UnifiedStockData;
      }
    }
  } catch (error) {
    console.log(`Yahoo failed for ${ticker}, trying fallbacks...`);
  }

  // Try Finnhub as fallback
  if (sources.finnhub) {
    try {
      const [profile, quote, financials] = await Promise.all([
        finnhub.getCompanyProfile(ticker),
        finnhub.getQuote(ticker),
        finnhub.getBasicFinancials(ticker),
      ]);

      if (profile) {
        result.name = result.name || profile.name;
        result.industry = result.industry || profile.finnhubIndustry;
        result.logo = profile.logo || null;
        result.website = profile.weburl || null;
        result.marketCap = result.marketCap || (profile.marketCapitalization * 1_000_000);

        if (!result.description && profile.name && profile.finnhubIndustry) {
          const marketCapLabel = profile.marketCapitalization >= 200000
            ? 'large-cap'
            : profile.marketCapitalization >= 10000
            ? 'mid-cap'
            : 'small-cap';
          result.description = `${profile.name} is a ${marketCapLabel} company in the ${profile.finnhubIndustry} industry${profile.country ? `, based in ${profile.country}` : ''}.`;
        }
      }

      if (quote && quote.c > 0) {
        result.price = result.price || quote.c;
        result.change = result.change ?? quote.d;
        result.changePercent = result.changePercent ?? quote.dp;
        result.previousClose = result.previousClose || quote.pc;
      }

      if (financials?.metric) {
        const m = financials.metric;
        result.fiftyTwoWeekHigh = result.fiftyTwoWeekHigh || m['52WeekHigh'] || 0;
        result.fiftyTwoWeekLow = result.fiftyTwoWeekLow || m['52WeekLow'] || 0;
        result.peRatio = result.peRatio ?? m.peBasicExclExtraTTM ?? null;
        result.pegRatio = result.pegRatio ?? m.pegRatio ?? null;
        result.priceToBook = result.priceToBook ?? m.priceToBookQuarterly ?? null;
        result.priceToSales = result.priceToSales ?? m.priceToSalesAnnual ?? null;
        result.profitMargin = result.profitMargin ?? (m.netProfitMarginTTM != null ? m.netProfitMarginTTM : null);
        result.grossMargin = result.grossMargin ?? (m.grossMarginTTM != null ? m.grossMarginTTM : null);
        result.returnOnEquity = result.returnOnEquity ?? (m.roeTTM != null ? m.roeTTM : null);
        result.returnOnAssets = result.returnOnAssets ?? (m.roaRfy != null ? m.roaRfy : null);
        result.currentRatio = result.currentRatio ?? m.currentRatioQuarterly ?? null;
        result.debtToEquity = result.debtToEquity ?? m.totalDebtToEquityQuarterly ?? null;
        result.beta = result.beta ?? m.beta ?? null;
        result.dividendYield = result.dividendYield ?? m.dividendYieldIndicatedAnnual ?? null;
        result.revenueGrowth = result.revenueGrowth ?? (m.revenueGrowth3Y != null ? m.revenueGrowth3Y : null);
        result.earningsGrowth = result.earningsGrowth ?? (m.epsGrowth3Y != null ? m.epsGrowth3Y : null);
        result.avgVolume = result.avgVolume || (m['10DayAverageTradingVolume'] ? m['10DayAverageTradingVolume'] * 1_000_000 : 0);

        if (!result.source || result.source === 'mixed') {
          result.source = 'finnhub';
        }
      }
    } catch (error) {
      console.log(`Finnhub failed for ${ticker}`);
    }
  }

  // Try Twelve Data as final fallback
  if (sources.twelvedata && (!result.price || !result.description)) {
    try {
      const [profile, quote, stats] = await Promise.all([
        twelvedata.getProfile(ticker),
        twelvedata.getTwelveDataQuote(ticker),
        twelvedata.getStatistics(ticker),
      ]);

      if (profile) {
        result.name = result.name || profile.name;
        result.description = result.description || profile.description;
        result.sector = result.sector || profile.sector;
        result.industry = result.industry || profile.industry;
        result.website = result.website || profile.website;
      }

      if (quote) {
        result.price = result.price || parseFloat(quote.close);
        result.change = result.change ?? parseFloat(quote.change);
        result.changePercent = result.changePercent ?? parseFloat(quote.percent_change);
        result.previousClose = result.previousClose || parseFloat(quote.previous_close);
        result.fiftyTwoWeekHigh = result.fiftyTwoWeekHigh || parseFloat(quote.fifty_two_week?.high || '0');
        result.fiftyTwoWeekLow = result.fiftyTwoWeekLow || parseFloat(quote.fifty_two_week?.low || '0');
      }

      if (stats?.statistics) {
        const v = stats.statistics.valuations_metrics;
        const f = stats.statistics.financials;
        const d = stats.statistics.dividends_and_splits;

        result.marketCap = result.marketCap || v?.market_capitalization || 0;
        result.peRatio = result.peRatio ?? v?.trailing_pe ?? null;
        result.pegRatio = result.pegRatio ?? v?.peg_ratio ?? null;
        result.priceToBook = result.priceToBook ?? v?.price_to_book_mrq ?? null;
        result.priceToSales = result.priceToSales ?? v?.price_to_sales_ttm ?? null;
        result.profitMargin = result.profitMargin ?? (f?.profit_margin ? f.profit_margin * 100 : null);
        result.revenueGrowth = result.revenueGrowth ?? (f?.quarterly_revenue_growth_yoy ? f.quarterly_revenue_growth_yoy * 100 : null);
        result.returnOnEquity = result.returnOnEquity ?? (f?.return_on_equity_ttm ? f.return_on_equity_ttm * 100 : null);
        result.currentRatio = result.currentRatio ?? f?.current_ratio_mrq ?? null;
        result.dividendYield = result.dividendYield ?? (d?.forward_annual_dividend_yield ? d.forward_annual_dividend_yield * 100 : null);

        if (!result.source || result.source === 'mixed') {
          result.source = 'twelvedata';
        }
      }
    } catch (error) {
      console.log(`Twelve Data failed for ${ticker}`);
    }
  }

  // Return null if we couldn't get basic data
  if (!result.price || !result.name) {
    return null;
  }

  // Fill in defaults for missing values
  return {
    ticker,
    name: result.name || ticker,
    description: result.description || null,
    sector: result.sector || null,
    industry: result.industry || null,
    logo: result.logo || null,
    website: result.website || null,
    price: result.price || 0,
    change: result.change ?? 0,
    changePercent: result.changePercent ?? 0,
    previousClose: result.previousClose || result.price || 0,
    fiftyTwoWeekHigh: result.fiftyTwoWeekHigh || 0,
    fiftyTwoWeekLow: result.fiftyTwoWeekLow || 0,
    marketCap: result.marketCap || 0,
    peRatio: result.peRatio ?? null,
    forwardPE: result.forwardPE ?? null,
    pegRatio: result.pegRatio ?? null,
    priceToBook: result.priceToBook ?? null,
    priceToSales: result.priceToSales ?? null,
    profitMargin: result.profitMargin ?? null,
    grossMargin: result.grossMargin ?? null,
    operatingMargin: result.operatingMargin ?? null,
    revenueGrowth: result.revenueGrowth ?? null,
    earningsGrowth: result.earningsGrowth ?? null,
    returnOnEquity: result.returnOnEquity ?? null,
    returnOnAssets: result.returnOnAssets ?? null,
    currentRatio: result.currentRatio ?? null,
    debtToEquity: result.debtToEquity ?? null,
    fiftyDayMA: result.fiftyDayMA ?? null,
    twoHundredDayMA: result.twoHundredDayMA ?? null,
    beta: result.beta ?? null,
    volume: result.volume || 0,
    avgVolume: result.avgVolume || 0,
    dividendYield: result.dividendYield ?? null,
    recommendationMean: result.recommendationMean ?? null,
    targetPrice: result.targetPrice ?? null,
    source: result.source || 'mixed',
    lastUpdated: result.lastUpdated || new Date().toISOString(),
  };
}

