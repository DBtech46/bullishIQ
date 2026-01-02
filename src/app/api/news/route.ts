// News API - Fetches market and stock-specific news
// Uses Finnhub for stock news, with Yahoo Finance RSS as fallback

import { NextRequest, NextResponse } from 'next/server';

const FINNHUB_API_KEY = process.env.FINNHUB_API_KEY || '';
const FINNHUB_BASE_URL = 'https://finnhub.io/api/v1';

export interface NewsItem {
  id: string;
  headline: string;
  summary: string;
  source: string;
  url: string;
  image: string;
  datetime: number;
  related: string[];
  category: string;
}

// Get stock-specific news from Yahoo Finance RSS (free, no API key needed)
async function getYahooNews(ticker: string): Promise<NewsItem[]> {
  try {
    // Yahoo Finance RSS feed for stock news
    const response = await fetch(
      `https://feeds.finance.yahoo.com/rss/2.0/headline?s=${ticker}&region=US&lang=en-US`,
      {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        },
        next: { revalidate: 300 },
      }
    );

    if (!response.ok) {
      console.error('Yahoo RSS error:', response.status);
      return [];
    }

    const xmlText = await response.text();

    // Parse RSS XML
    const items: NewsItem[] = [];
    const itemMatches = xmlText.match(/<item>([\s\S]*?)<\/item>/g) || [];

    for (const itemXml of itemMatches.slice(0, 15)) {
      const title = itemXml.match(/<title>([\s\S]*?)<\/title>/)?.[1]?.replace(/<!\[CDATA\[|\]\]>/g, '').trim() || '';
      const link = itemXml.match(/<link>([\s\S]*?)<\/link>/)?.[1]?.trim() || '';
      const description = itemXml.match(/<description>([\s\S]*?)<\/description>/)?.[1]?.replace(/<!\[CDATA\[|\]\]>/g, '').trim() || '';
      const pubDate = itemXml.match(/<pubDate>([\s\S]*?)<\/pubDate>/)?.[1]?.trim() || '';
      const source = itemXml.match(/<source[^>]*>([\s\S]*?)<\/source>/)?.[1]?.replace(/<!\[CDATA\[|\]\]>/g, '').trim() || 'Yahoo Finance';

      if (title && link) {
        items.push({
          id: `yahoo-${Date.parse(pubDate) || Date.now()}-${Math.random().toString(36).slice(2)}`,
          headline: title,
          summary: description.slice(0, 300),
          source: source,
          url: link,
          image: '',
          datetime: Math.floor((Date.parse(pubDate) || Date.now()) / 1000),
          related: [ticker],
          category: 'company',
        });
      }
    }

    return items;
  } catch (error) {
    console.error('Yahoo RSS fetch error:', error);
    return [];
  }
}

// Get general market news from Finnhub
async function getMarketNews(): Promise<NewsItem[]> {
  if (!FINNHUB_API_KEY) {
    // Return Yahoo Finance general market news as fallback
    return getYahooNews('SPY'); // S&P 500 ETF as proxy for market news
  }

  try {
    const response = await fetch(
      `${FINNHUB_BASE_URL}/news?category=general&token=${FINNHUB_API_KEY}`,
      { next: { revalidate: 300 } }
    );

    if (!response.ok) {
      console.error('Finnhub market news error:', response.status);
      return getYahooNews('SPY');
    }

    const data = await response.json();

    return data.slice(0, 20).map((item: any) => ({
      id: item.id?.toString() || `${item.datetime}-${Math.random()}`,
      headline: item.headline,
      summary: item.summary,
      source: item.source,
      url: item.url,
      image: item.image || '',
      datetime: item.datetime,
      related: item.related ? item.related.split(',').map((s: string) => s.trim()) : [],
      category: item.category || 'general',
    }));
  } catch (error) {
    console.error('Failed to fetch market news:', error);
    return getYahooNews('SPY');
  }
}

// Get stock-specific news
async function getStockNews(ticker: string): Promise<NewsItem[]> {
  // Try Finnhub first if configured
  if (FINNHUB_API_KEY) {
    try {
      const to = new Date().toISOString().split('T')[0];
      // Extend to 30 days back to ensure we get news
      const from = new Date(Date.now() - 30 * 86400000).toISOString().split('T')[0];

      const response = await fetch(
        `${FINNHUB_BASE_URL}/company-news?symbol=${ticker}&from=${from}&to=${to}&token=${FINNHUB_API_KEY}`,
        { next: { revalidate: 300 } }
      );

      if (response.ok) {
        const data = await response.json();

        if (data && data.length > 0) {
          return data.slice(0, 15).map((item: any) => ({
            id: item.id?.toString() || `${item.datetime}-${Math.random()}`,
            headline: item.headline,
            summary: item.summary,
            source: item.source,
            url: item.url,
            image: item.image || '',
            datetime: item.datetime,
            related: item.related ? item.related.split(',').map((s: string) => s.trim()) : [ticker],
            category: item.category || 'company',
          }));
        }
      }
    } catch (error) {
      console.error('Finnhub stock news error:', error);
    }
  }

  // Fallback to Yahoo Finance RSS (always available, no API key needed)
  return getYahooNews(ticker);
}

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const ticker = searchParams.get('ticker');
  const type = searchParams.get('type') || 'market';

  try {
    let news: NewsItem[] = [];

    if (type === 'stock' && ticker) {
      news = await getStockNews(ticker.toUpperCase());
    } else {
      news = await getMarketNews();
    }

    return NextResponse.json({
      success: true,
      news,
      count: news.length,
      timestamp: Date.now(),
    });
  } catch (error) {
    console.error('News API error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch news', news: [] },
      { status: 500 }
    );
  }
}
