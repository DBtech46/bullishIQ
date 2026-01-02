import { NextRequest, NextResponse } from 'next/server';
import { getStockData, getConfiguredSources } from '@/lib/api/stock-data';
import { FinancialMetrics } from '@/lib/api/yahoo-finance';
import { calculateStockScores, ScoreBreakdown } from '@/lib/scoring/calculate-scores';

export interface StockAnalysisResponse {
  success: true;
  ticker: string;
  name: string;
  metrics: FinancialMetrics;
  breakdown: ScoreBreakdown;
  lastUpdated: string;
  source: string;
}

export interface StockAnalysisError {
  success: false;
  error: string;
  ticker: string;
}

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const ticker = searchParams.get('ticker')?.toUpperCase();

  if (!ticker) {
    return NextResponse.json<StockAnalysisError>(
      { success: false, error: 'Ticker parameter is required', ticker: '' },
      { status: 400 }
    );
  }

  try {
    const sources = getConfiguredSources();

    console.log(`Fetching ${ticker} - APIs: Yahoo=Y, Finnhub=${sources.finnhub ? 'Y' : 'N'}, TwelveData=${sources.twelvedata ? 'Y' : 'N'}`);

    const stockData = await getStockData(ticker);

    if (!stockData) {
      return NextResponse.json<StockAnalysisError>(
        { success: false, error: `Could not find data for ticker: ${ticker}`, ticker },
        { status: 404 }
      );
    }

    // Convert unified data to FinancialMetrics format for scoring
    const metrics: FinancialMetrics = {
      ticker: stockData.ticker,
      name: stockData.name,
      description: stockData.description,
      sector: stockData.sector,
      industry: stockData.industry,
      price: stockData.price,
      change: stockData.change,
      changePercent: stockData.changePercent,
      peRatio: stockData.peRatio,
      forwardPE: stockData.forwardPE,
      pegRatio: stockData.pegRatio,
      priceToBook: stockData.priceToBook,
      priceToSales: stockData.priceToSales,
      revenueGrowth: stockData.revenueGrowth,
      earningsGrowth: stockData.earningsGrowth,
      profitMargin: stockData.profitMargin,
      operatingMargin: stockData.operatingMargin,
      grossMargin: stockData.grossMargin,
      returnOnEquity: stockData.returnOnEquity,
      returnOnAssets: stockData.returnOnAssets,
      debtToEquity: stockData.debtToEquity,
      currentRatio: stockData.currentRatio,
      marketCap: stockData.marketCap,
      enterpriseValue: null,
      volume: stockData.volume,
      avgVolume: stockData.avgVolume,
      fiftyTwoWeekHigh: stockData.fiftyTwoWeekHigh,
      fiftyTwoWeekLow: stockData.fiftyTwoWeekLow,
      fiftyDayMA: stockData.fiftyDayMA,
      twoHundredDayMA: stockData.twoHundredDayMA,
      dividendYield: stockData.dividendYield,
      beta: stockData.beta,
      targetPrice: stockData.targetPrice,
      recommendationMean: stockData.recommendationMean,
      earningsHistory: [],
    };

    const breakdown = calculateStockScores(metrics);

    console.log(`${ticker} loaded from ${stockData.source} - Score: ${breakdown.scores.total}`);

    const response: StockAnalysisResponse = {
      success: true,
      ticker: metrics.ticker,
      name: metrics.name,
      metrics,
      breakdown,
      lastUpdated: stockData.lastUpdated,
      source: stockData.source,
    };

    return NextResponse.json(response, {
      headers: {
        'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=60',
      },
    });
  } catch (error) {
    console.error(`Error analyzing ${ticker}:`, error);
    return NextResponse.json<StockAnalysisError>(
      { success: false, error: 'Failed to analyze stock', ticker },
      { status: 500 }
    );
  }
}

