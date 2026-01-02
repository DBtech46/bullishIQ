'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { Card, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Skeleton } from '@/components/ui/Skeleton';
import { useWatchlistStore } from '@/lib/store/watchlist';
import { formatCurrency, formatPercent, formatTimeAgo } from '@/lib/utils/formatters';
import { getTierFromScore, getTierConfig } from '@/constants/tiers';
import { 
  BookmarkPlus, 
  Trash2, 
  TrendingUp, 
  TrendingDown, 
  RefreshCw,
  Search,
  Plus,
  Bookmark,
  AlertCircle
} from 'lucide-react';
import { cn } from '@/lib/utils/cn';

interface WatchlistStockData {
  ticker: string;
  name: string;
  price: number;
  change: number;
  changePercent: number;
  score: number;
  sector: string | null;
  addedAt: string;
  notes?: string;
}

export default function WatchlistPage() {
  const { items, removeFromWatchlist, addToWatchlist, isInWatchlist } = useWatchlistStore();
  const [stocks, setStocks] = useState<WatchlistStockData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [addTicker, setAddTicker] = useState('');
  const [isAdding, setIsAdding] = useState(false);
  const [addError, setAddError] = useState<string | null>(null);

  const fetchWatchlistData = async () => {
    if (items.length === 0) {
      setStocks([]);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    try {
      const results = await Promise.all(
        items.map(async (item) => {
          try {
            const res = await fetch(`/api/stocks/analysis?ticker=${item.ticker}`);
            const data = await res.json();
            if (data.success) {
              const stockData: WatchlistStockData = {
                ticker: data.ticker,
                name: data.name,
                price: data.metrics.price,
                change: data.metrics.change,
                changePercent: data.metrics.changePercent,
                score: data.breakdown.scores.total,
                sector: data.metrics.sector,
                addedAt: item.addedAt,
              };
              if (item.notes) {
                stockData.notes = item.notes;
              }
              return stockData;
            }
            return null;
          } catch {
            return null;
          }
        })
      );
      const validResults = results.filter((r): r is WatchlistStockData => r !== null);
      setStocks(validResults);
    } catch (error) {
      console.error('Failed to fetch watchlist data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchWatchlistData();
  }, [items.length]);

  const handleAddStock = async () => {
    if (!addTicker.trim()) return;

    const ticker = addTicker.trim().toUpperCase();
    
    if (isInWatchlist(ticker)) {
      setAddError('Stock is already in your watchlist');
      return;
    }

    setIsAdding(true);
    setAddError(null);

    try {
      const res = await fetch(`/api/stocks/analysis?ticker=${ticker}`);
      const data = await res.json();

      if (data.success) {
        addToWatchlist(ticker);
        setAddTicker('');
      } else {
        setAddError('Stock not found. Please check the ticker symbol.');
      }
    } catch {
      setAddError('Failed to add stock. Please try again.');
    } finally {
      setIsAdding(false);
    }
  };

  const handleRemove = (ticker: string) => {
    removeFromWatchlist(ticker);
    setStocks(prev => prev.filter(s => s.ticker !== ticker));
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <Header />

      <main className="flex-1 max-w-7xl mx-auto px-4 py-8 w-full">
        {/* Page Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 mb-2">Watchlist</h1>
            <p className="text-slate-600">Track your favorite stocks and monitor their performance.</p>
          </div>
          <Button variant="ghost" size="sm" onClick={fetchWatchlistData} disabled={isLoading}>
            <RefreshCw size={16} className={cn('mr-1.5', isLoading && 'animate-spin')} />
            Refresh
          </Button>
        </div>

        {/* Add Stock */}
        <Card className="mb-6">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="flex-1">
              <Input
                placeholder="Enter ticker symbol (e.g., AAPL)"
                value={addTicker}
                onChange={e => {
                  setAddTicker(e.target.value.toUpperCase());
                  setAddError(null);
                }}
                onKeyDown={e => e.key === 'Enter' && handleAddStock()}
                leftIcon={<Search size={18} />}
                error={addError || undefined}
              />
            </div>
            <Button onClick={handleAddStock} disabled={isAdding || !addTicker.trim()}>
              {isAdding ? (
                <RefreshCw size={16} className="animate-spin mr-1.5" />
              ) : (
                <Plus size={16} className="mr-1.5" />
              )}
              Add to Watchlist
            </Button>
          </div>
        </Card>

        {/* Watchlist */}
        {items.length === 0 ? (
          <Card className="text-center py-16">
            <Bookmark className="w-16 h-16 text-slate-200 mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-slate-900 mb-2">Your watchlist is empty</h2>
            <p className="text-slate-500 mb-6 max-w-md mx-auto">
              Start tracking stocks by adding ticker symbols above, or browse the screener to find interesting opportunities.
            </p>
            <Link href="/screener">
              <Button>Browse Screener</Button>
            </Link>
          </Card>
        ) : isLoading ? (
          <div className="space-y-4">
            {items.map((_, i) => (
              <Card key={i}>
                <div className="flex items-center gap-4">
                  <Skeleton variant="circular" width={48} height={48} />
                  <div className="flex-1">
                    <Skeleton width={80} height={24} className="mb-2" />
                    <Skeleton width={150} height={16} />
                  </div>
                  <Skeleton width={100} height={32} />
                </div>
              </Card>
            ))}
          </div>
        ) : (
          <div className="space-y-4">
            {stocks.map(stock => {
              const tierConfig = getTierConfig(getTierFromScore(stock.score));
              const isPositive = stock.changePercent >= 0;

              return (
                <Card key={stock.ticker} variant="interactive" className="group">
                  <div className="flex flex-col md:flex-row md:items-center gap-4">
                    {/* Score */}
                    <div 
                      className="w-12 h-12 rounded-xl flex items-center justify-center text-lg font-bold shrink-0"
                      style={{ 
                        backgroundColor: `${tierConfig.color}15`,
                        color: tierConfig.color
                      }}
                    >
                      {stock.score}
                    </div>

                    {/* Stock Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <Link href={`/stock/${stock.ticker}`} className="font-bold text-lg text-slate-900 hover:text-blue-600">
                          {stock.ticker}
                        </Link>
                        <Badge 
                          variant={stock.score >= 80 ? 'success' : stock.score >= 60 ? 'info' : 'warning'}
                          size="sm"
                        >
                          {tierConfig.name}
                        </Badge>
                        {stock.sector && (
                          <Badge variant="outline" size="sm">{stock.sector}</Badge>
                        )}
                      </div>
                      <p className="text-sm text-slate-500">{stock.name}</p>
                      <p className="text-xs text-slate-400 mt-1">Added {formatTimeAgo(stock.addedAt)}</p>
                    </div>

                    {/* Price & Change */}
                    <div className="flex items-center gap-6">
                      <div className="text-right">
                        <p className="text-lg font-bold text-slate-900 tabular-nums">
                          {formatCurrency(stock.price)}
                        </p>
                        <div className={cn(
                          'flex items-center justify-end gap-1 text-sm font-medium',
                          isPositive ? 'text-green-600' : 'text-red-600'
                        )}>
                          {isPositive ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
                          <span className="tabular-nums">{formatPercent(stock.changePercent)}</span>
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex items-center gap-2">
                        <Link href={`/stock/${stock.ticker}`}>
                          <Button variant="outline" size="sm">View</Button>
                        </Link>
                        <Button 
                          variant="ghost" 
                          size="sm"
                          onClick={() => handleRemove(stock.ticker)}
                          className="text-slate-400 hover:text-red-600"
                        >
                          <Trash2 size={16} />
                        </Button>
                      </div>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        )}

        {/* Summary Stats */}
        {stocks.length > 0 && (
          <Card className="mt-6">
            <CardHeader>
              <CardTitle>Watchlist Summary</CardTitle>
            </CardHeader>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              <div>
                <p className="text-sm text-slate-500 mb-1">Total Stocks</p>
                <p className="text-2xl font-bold text-slate-900">{stocks.length}</p>
              </div>
              <div>
                <p className="text-sm text-slate-500 mb-1">Avg Score</p>
                <p className="text-2xl font-bold text-slate-900">
                  {Math.round(stocks.reduce((sum, s) => sum + s.score, 0) / stocks.length)}
                </p>
              </div>
              <div>
                <p className="text-sm text-slate-500 mb-1">Gainers Today</p>
                <p className="text-2xl font-bold text-green-600">
                  {stocks.filter(s => s.changePercent > 0).length}
                </p>
              </div>
              <div>
                <p className="text-sm text-slate-500 mb-1">Losers Today</p>
                <p className="text-2xl font-bold text-red-600">
                  {stocks.filter(s => s.changePercent < 0).length}
                </p>
              </div>
            </div>
          </Card>
        )}
      </main>

      <Footer />
    </div>
  );
}

