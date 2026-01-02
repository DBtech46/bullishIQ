import { NextResponse } from 'next/server';
import { getMultipleQuotes } from '@/lib/api/yahoo-finance';

const TRENDING_TICKERS = [
  // Most traded stocks
  'AAPL', 'TSLA', 'NVDA', 'AMZN', 'MSFT', 'META', 'GOOGL', 'AMD',
  // High interest stocks
  'PLTR', 'SOFI', 'COIN', 'RIVN', 'SNAP', 'RDDT',
  // Hot sectors
  'LLY', 'NVO', 'SMCI', 'ARM', 'CRWD', 'AVGO',
  // Finance
  'V', 'MA', 'JPM',
];

const MARKET_INDICES = [
  { symbol: '^GSPC', name: 'S&P 500' },
  { symbol: '^DJI', name: 'Dow Jones' },
  { symbol: '^IXIC', name: 'NASDAQ' },
  { symbol: '^RUT', name: 'Russell 2000' },
];

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const type = searchParams.get('type') || 'all';

  try {
    if (type === 'indices') {
      const indexSymbols = MARKET_INDICES.map(i => i.symbol);
      const quotes = await getMultipleQuotes(indexSymbols);
      
      const indices = MARKET_INDICES.map(index => {
        const quote = quotes.get(index.symbol);
        return {
          symbol: index.symbol,
          name: index.name,
          price: quote?.price || 0,
          change: quote?.change || 0,
          changePercent: quote?.changePercent || 0,
        };
      });

      return NextResponse.json(indices);
    }

    const quotes = await getMultipleQuotes(TRENDING_TICKERS);
    const quotesArray = Array.from(quotes.values());

    const sorted = quotesArray.sort(
      (a, b) => Math.abs(b.changePercent) - Math.abs(a.changePercent)
    );

    const gainers = sorted
      .filter(q => q.changePercent > 0)
      .slice(0, 10);
    
    const losers = sorted
      .filter(q => q.changePercent < 0)
      .slice(0, 10);

    const mostActive = [...quotesArray]
      .sort((a, b) => b.volume - a.volume)
      .slice(0, 10);

    if (type === 'gainers') {
      return NextResponse.json(gainers);
    } else if (type === 'losers') {
      return NextResponse.json(losers);
    } else if (type === 'active') {
      return NextResponse.json(mostActive);
    }

    return NextResponse.json({
      gainers,
      losers,
      mostActive,
      trending: quotesArray.slice(0, 20),
    });
  } catch (error) {
    console.error('Trending API Error:', error);
    return NextResponse.json({ error: 'Failed to fetch trending stocks' }, { status: 500 });
  }
}

