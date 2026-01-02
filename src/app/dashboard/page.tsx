'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { Card, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { StockCard } from '@/components/stocks/StockCard';
import { MarketIndices } from '@/components/stocks/MarketIndices';
import { Skeleton } from '@/components/ui/Skeleton';
import { NewsFeed, EarningsCalendar, SectorPerformance } from '@/components/market';
import { useTrendingStocks } from '@/hooks/useStockSearch';
import { formatCurrency, formatPercent, formatVolume } from '@/lib/utils/formatters';
import { TrendingUp, TrendingDown, Activity, ArrowRight, RefreshCw, Zap } from 'lucide-react';
import { cn } from '@/lib/utils/cn';

const FEATURED_TICKERS = ['AAPL', 'MSFT', 'NVDA', 'GOOGL', 'AMZN', 'META'];

export default function DashboardPage() {
  const { data: trendingData, isLoading: trendingLoading, refresh: refreshTrending } = useTrendingStocks();
  const [featuredStocks, setFeaturedStocks] = useState<any[]>([]);
  const [isLoadingFeatured, setIsLoadingFeatured] = useState(true);

  useEffect(() => {
    async function fetchFeatured() {
      setIsLoadingFeatured(true);
      try {
        const results = await Promise.all(
          FEATURED_TICKERS.map(async (ticker) => {
            const res = await fetch(`/api/stocks/analysis?ticker=${ticker}`);
            return res.json();
          })
        );
        setFeaturedStocks(results.filter(r => r.success));
      } catch (error) {
        console.error('Failed to fetch featured stocks:', error);
      } finally {
        setIsLoadingFeatured(false);
      }
    }
    fetchFeatured();
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <Header />

      {/* Market Indices Bar */}
      <div className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4">
          <MarketIndices />
        </div>
      </div>

      <main className="flex-1 max-w-7xl mx-auto px-4 py-8 w-full">
        {/* Page Header */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-slate-900 mb-2">Dashboard</h1>
          <p className="text-slate-600">Market overview and top-rated stocks based on our 4-pillar framework.</p>
        </div>

        {/* Featured Stocks */}
        <section className="mb-10">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-slate-900">Featured Analysis</h2>
            <Link href="/screener">
              <Button variant="ghost" size="sm" className="gap-1">
                View All <ArrowRight size={16} />
              </Button>
            </Link>
          </div>

          {isLoadingFeatured ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {[1, 2, 3, 4, 5, 6].map(i => (
                <Card key={i} padding="md">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <Skeleton width={60} height={24} className="mb-2" />
                      <Skeleton width={120} height={16} />
                    </div>
                    <Skeleton variant="circular" width={48} height={48} />
                  </div>
                  <Skeleton width={100} height={32} className="mb-2" />
                  <Skeleton width={80} height={20} />
                </Card>
              ))}
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {featuredStocks.map(stock => (
                <StockCard
                  key={stock.ticker}
                  ticker={stock.ticker}
                  name={stock.name}
                  price={stock.metrics.price}
                  change={stock.metrics.change}
                  changePercent={stock.metrics.changePercent}
                  score={stock.breakdown.scores.total}
                  sector={stock.metrics.sector}
                />
              ))}
            </div>
          )}
        </section>

        {/* Market Movers */}
        <div className="grid lg:grid-cols-2 gap-6">
          {/* Top Gainers */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="text-green-500" size={20} />
                Top Gainers
              </CardTitle>
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={refreshTrending}
                disabled={trendingLoading}
              >
                <RefreshCw size={16} className={cn(trendingLoading && 'animate-spin')} />
              </Button>
            </CardHeader>
            {trendingLoading ? (
              <div className="space-y-3">
                {[1, 2, 3, 4, 5].map(i => (
                  <div key={i} className="flex items-center justify-between py-2">
                    <Skeleton width={60} height={20} />
                    <Skeleton width={80} height={20} />
                    <Skeleton width={60} height={20} />
                  </div>
                ))}
              </div>
            ) : (
              <div className="space-y-1">
                {trendingData?.gainers.slice(0, 5).map((stock, i) => (
                  <Link 
                    key={stock.ticker} 
                    href={`/stock/${stock.ticker}`}
                    className="flex items-center justify-between py-2.5 px-2 -mx-2 rounded-lg hover:bg-slate-50 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-sm text-slate-400 w-4">{i + 1}</span>
                      <div>
                        <span className="font-semibold text-slate-900">{stock.ticker}</span>
                        <p className="text-xs text-slate-500 truncate max-w-[120px]">{stock.name}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-medium text-slate-900 tabular-nums">{formatCurrency(stock.price)}</p>
                      <p className="text-sm font-medium text-green-600 tabular-nums">
                        {formatPercent(stock.changePercent)}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </Card>

          {/* Top Losers */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <TrendingDown className="text-red-500" size={20} />
                Top Losers
              </CardTitle>
            </CardHeader>
            {trendingLoading ? (
              <div className="space-y-3">
                {[1, 2, 3, 4, 5].map(i => (
                  <div key={i} className="flex items-center justify-between py-2">
                    <Skeleton width={60} height={20} />
                    <Skeleton width={80} height={20} />
                    <Skeleton width={60} height={20} />
                  </div>
                ))}
              </div>
            ) : (
              <div className="space-y-1">
                {trendingData?.losers.slice(0, 5).map((stock, i) => (
                  <Link 
                    key={stock.ticker} 
                    href={`/stock/${stock.ticker}`}
                    className="flex items-center justify-between py-2.5 px-2 -mx-2 rounded-lg hover:bg-slate-50 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-sm text-slate-400 w-4">{i + 1}</span>
                      <div>
                        <span className="font-semibold text-slate-900">{stock.ticker}</span>
                        <p className="text-xs text-slate-500 truncate max-w-[120px]">{stock.name}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-medium text-slate-900 tabular-nums">{formatCurrency(stock.price)}</p>
                      <p className="text-sm font-medium text-red-600 tabular-nums">
                        {formatPercent(stock.changePercent)}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </Card>
        </div>

        {/* Most Active */}
        <section className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Activity className="text-blue-500" size={20} />
                Most Active
              </CardTitle>
            </CardHeader>
            {trendingLoading ? (
              <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                {[1, 2, 3, 4, 5].map(i => (
                  <Skeleton key={i} height={80} />
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                {trendingData?.mostActive.slice(0, 5).map(stock => (
                  <Link
                    key={stock.ticker}
                    href={`/stock/${stock.ticker}`}
                    className="p-3 rounded-lg border border-slate-200 hover:border-slate-300 hover:shadow-sm transition-all"
                  >
                    <p className="font-semibold text-slate-900">{stock.ticker}</p>
                    <p className="text-lg font-bold text-slate-900 tabular-nums mt-1">
                      {formatCurrency(stock.price)}
                    </p>
                    <div className="flex items-center justify-between mt-2">
                      <span className={cn(
                        'text-sm font-medium tabular-nums',
                        stock.changePercent >= 0 ? 'text-green-600' : 'text-red-600'
                      )}>
                        {formatPercent(stock.changePercent)}
                      </span>
                      <span className="text-xs text-slate-400">{formatVolume(stock.volume)}</span>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </Card>
        </section>

        {/* Market Pulse Section */}
        <section className="mt-10">
          <div className="flex items-center gap-2 mb-6">
            <Zap className="text-amber-500" size={24} />
            <h2 className="text-xl font-bold text-slate-900">Market Pulse</h2>
          </div>

          <div className="grid lg:grid-cols-3 gap-6">
            {/* News Feed */}
            <div className="lg:col-span-1">
              <NewsFeed limit={6} compact />
            </div>

            {/* Earnings Calendar */}
            <div className="lg:col-span-1">
              <EarningsCalendar limit={6} />
            </div>

            {/* Sector Performance */}
            <div className="lg:col-span-1">
              <SectorPerformance layout="heatmap" />
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

