import { NextResponse } from 'next/server';

interface SearchResult {
  symbol: string;
  name: string;
  exchange: string;
  type: string;
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get('q');

  if (!query || query.length < 1) {
    return NextResponse.json({ error: 'Search query required' }, { status: 400 });
  }

  try {
    const response = await fetch(
      `https://query1.finance.yahoo.com/v1/finance/search?q=${encodeURIComponent(query)}&quotesCount=15&newsCount=0&enableFuzzyQuery=false&quotesQueryId=tss_match_phrase_query`,
      {
        headers: {
          'User-Agent': 'Mozilla/5.0',
        },
        next: { revalidate: 60 },
      }
    );

    if (!response.ok) {
      throw new Error('Failed to search stocks');
    }

    const data = await response.json();
    const quotes = data.quotes || [];

    const results: SearchResult[] = quotes
      .filter((q: any) => {
        const type = q.quoteType?.toLowerCase() || '';
        return type === 'equity' || type === 'etf' || type === 'index';
      })
      .map((q: any) => ({
        symbol: q.symbol,
        name: q.shortname || q.longname || q.symbol,
        exchange: q.exchange || 'Unknown',
        type: q.quoteType || 'EQUITY',
      }))
      .slice(0, 10);

    return NextResponse.json(results);
  } catch (error) {
    console.error('Search API Error:', error);
    return NextResponse.json({ error: 'Failed to search stocks' }, { status: 500 });
  }
}

