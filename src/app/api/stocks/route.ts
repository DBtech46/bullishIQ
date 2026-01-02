import { NextResponse } from 'next/server';
import { getMultipleQuotes, getStockQuote } from '@/lib/api/yahoo-finance';

// Popular tickers for trending/default view
const POPULAR_TICKERS = [
  // Tech giants
  'AAPL', 'MSFT', 'GOOGL', 'AMZN', 'META', 'NVDA', 'TSLA',
  // Finance
  'V', 'MA', 'JPM', 'BAC',
  // Healthcare
  'JNJ', 'UNH', 'LLY', 'PFE',
  // Consumer
  'WMT', 'COST', 'HD', 'MCD', 'SBUX', 'NKE',
  // Entertainment
  'DIS', 'NFLX', 'SPOT',
  // Other popular
  'AMD', 'CRM', 'ADBE', 'PYPL', 'SQ', 'COIN', 'ABNB', 'UBER',
];

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const ticker = searchParams.get('ticker');
  const search = searchParams.get('search');

  try {
    if (ticker) {
      const quote = await getStockQuote(ticker.toUpperCase());

      if (!quote) {
        return NextResponse.json({ error: 'Stock not found' }, { status: 404 });
      }

      return NextResponse.json(quote);
    } else if (search) {
      const quote = await getStockQuote(search.toUpperCase());
      
      if (!quote) {
        return NextResponse.json({ error: 'Stock not found' }, { status: 404 });
      }

      return NextResponse.json(quote);
    } else {
      const quotes = await getMultipleQuotes(POPULAR_TICKERS);
      const quotesArray = Array.from(quotes.values());

      return NextResponse.json(quotesArray);
    }
  } catch (error) {
    console.error('API Error:', error);
    return NextResponse.json({ error: 'Failed to fetch stock data' }, { status: 500 });
  }
}

