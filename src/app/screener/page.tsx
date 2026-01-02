'use client';

import { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { Card, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { ScoreRing } from '@/components/ui/ScoreRing';
import { Skeleton } from '@/components/ui/Skeleton';
import { formatCurrency, formatPercent, formatCompactNumber } from '@/lib/utils/formatters';
import { getTierFromScore, getTierConfig } from '@/constants/tiers';
import { 
  Search, 
  Filter, 
  SortAsc, 
  SortDesc, 
  TrendingUp, 
  TrendingDown,
  ChevronDown,
  X
} from 'lucide-react';
import { cn } from '@/lib/utils/cn';

const SCREENER_TICKERS = [
  'AAPL', 'MSFT', 'NVDA', 'GOOGL', 'AMZN', 'META', 'TSLA', 'V', 'MA', 'JPM',
  'JNJ', 'UNH', 'HD', 'PG', 'COST', 'NFLX', 'ADBE', 'CRM', 'AMD', 'INTC',
  'DIS', 'NKE', 'MCD', 'SBUX', 'KO', 'PEP', 'WMT', 'TGT', 'PYPL', 'SQ',
  'COIN', 'ABNB', 'UBER', 'LLY', 'PFE', 'MRNA', 'BA', 'CAT', 'GS', 'BAC'
];

type SortField = 'ticker' | 'score' | 'price' | 'change' | 'marketCap';
type SortDirection = 'asc' | 'desc';

interface StockData {
  ticker: string;
  name: string;
  price: number;
  change: number;
  changePercent: number;
  marketCap: number;
  sector: string | null;
  score: number;
  tier: string;
}

export default function ScreenerPage() {
  const [stocks, setStocks] = useState<StockData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortField, setSortField] = useState<SortField>('score');
  const [sortDirection, setSortDirection] = useState<SortDirection>('desc');
  const [minScore, setMinScore] = useState<number>(0);
  const [selectedSectors, setSelectedSectors] = useState<string[]>([]);
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    async function fetchStocks() {
      setIsLoading(true);
      try {
        const results = await Promise.all(
          SCREENER_TICKERS.map(async (ticker) => {
            try {
              const res = await fetch(`/api/stocks/analysis?ticker=${ticker}`);
              const data = await res.json();
              if (data.success) {
                return {
                  ticker: data.ticker,
                  name: data.name,
                  price: data.metrics.price,
                  change: data.metrics.change,
                  changePercent: data.metrics.changePercent,
                  marketCap: data.metrics.marketCap,
                  sector: data.metrics.sector,
                  score: data.breakdown.scores.total,
                  tier: data.breakdown.scores.tier,
                };
              }
              return null;
            } catch {
              return null;
            }
          })
        );
        setStocks(results.filter((r): r is StockData => r !== null));
      } catch (error) {
        console.error('Failed to fetch stocks:', error);
      } finally {
        setIsLoading(false);
      }
    }
    fetchStocks();
  }, []);

  const sectors = useMemo(() => {
    const sectorSet = new Set(stocks.map(s => s.sector).filter(Boolean) as string[]);
    return Array.from(sectorSet).sort();
  }, [stocks]);

  const filteredAndSortedStocks = useMemo(() => {
    let filtered = stocks;

    // Search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        s => s.ticker.toLowerCase().includes(query) || s.name.toLowerCase().includes(query)
      );
    }

    // Score filter
    if (minScore > 0) {
      filtered = filtered.filter(s => s.score >= minScore);
    }

    // Sector filter
    if (selectedSectors.length > 0) {
      filtered = filtered.filter(s => s.sector && selectedSectors.includes(s.sector));
    }

    // Sort
    filtered.sort((a, b) => {
      let comparison = 0;
      switch (sortField) {
        case 'ticker':
          comparison = a.ticker.localeCompare(b.ticker);
          break;
        case 'score':
          comparison = a.score - b.score;
          break;
        case 'price':
          comparison = a.price - b.price;
          break;
        case 'change':
          comparison = a.changePercent - b.changePercent;
          break;
        case 'marketCap':
          comparison = a.marketCap - b.marketCap;
          break;
      }
      return sortDirection === 'desc' ? -comparison : comparison;
    });

    return filtered;
  }, [stocks, searchQuery, minScore, selectedSectors, sortField, sortDirection]);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(d => d === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('desc');
    }
  };

  const toggleSector = (sector: string) => {
    setSelectedSectors(prev => 
      prev.includes(sector) 
        ? prev.filter(s => s !== sector)
        : [...prev, sector]
    );
  };

  const clearFilters = () => {
    setSearchQuery('');
    setMinScore(0);
    setSelectedSectors([]);
  };

  const hasActiveFilters = searchQuery || minScore > 0 || selectedSectors.length > 0;

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <Header />

      <main className="flex-1 max-w-7xl mx-auto px-4 py-8 w-full">
        {/* Page Header */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-slate-900 mb-2">Stock Screener</h1>
          <p className="text-slate-600">Filter and sort stocks by score, sector, and performance metrics.</p>
        </div>

        {/* Filters Bar */}
        <Card className="mb-6">
          <div className="flex flex-col lg:flex-row lg:items-center gap-4">
            {/* Search */}
            <div className="flex-1">
              <Input
                placeholder="Search by ticker or name..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                leftIcon={<Search size={18} />}
              />
            </div>

            {/* Quick Filters */}
            <div className="flex items-center gap-3">
              <Button
                variant={showFilters ? 'secondary' : 'outline'}
                size="sm"
                onClick={() => setShowFilters(!showFilters)}
              >
                <Filter size={16} className="mr-1.5" />
                Filters
                {hasActiveFilters && (
                  <span className="ml-1.5 w-5 h-5 bg-blue-600 text-white text-xs rounded-full flex items-center justify-center">
                    {(minScore > 0 ? 1 : 0) + (selectedSectors.length > 0 ? 1 : 0)}
                  </span>
                )}
              </Button>

              {hasActiveFilters && (
                <Button variant="ghost" size="sm" onClick={clearFilters}>
                  <X size={16} className="mr-1" /> Clear
                </Button>
              )}
            </div>
          </div>

          {/* Expanded Filters */}
          {showFilters && (
            <div className="mt-4 pt-4 border-t border-slate-100">
              <div className="grid md:grid-cols-2 gap-6">
                {/* Min Score */}
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Minimum Score: {minScore}
                  </label>
                  <input
                    type="range"
                    min="0"
                    max="90"
                    step="10"
                    value={minScore}
                    onChange={e => setMinScore(Number(e.target.value))}
                    className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer"
                  />
                  <div className="flex justify-between text-xs text-slate-400 mt-1">
                    <span>0</span>
                    <span>50</span>
                    <span>90+</span>
                  </div>
                </div>

                {/* Sectors */}
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Sectors
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {sectors.map(sector => (
                      <button
                        key={sector}
                        onClick={() => toggleSector(sector)}
                        className={cn(
                          'px-3 py-1 text-xs font-medium rounded-full border transition-colors',
                          selectedSectors.includes(sector)
                            ? 'bg-blue-600 text-white border-blue-600'
                            : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
                        )}
                      >
                        {sector}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </Card>

        {/* Results Count */}
        <div className="flex items-center justify-between mb-4">
          <p className="text-sm text-slate-500">
            Showing {filteredAndSortedStocks.length} of {stocks.length} stocks
          </p>
        </div>

        {/* Results Table */}
        <Card padding="none">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50">
                  <SortableHeader
                    label="Symbol"
                    field="ticker"
                    currentField={sortField}
                    direction={sortDirection}
                    onSort={handleSort}
                  />
                  <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    Company
                  </th>
                  <SortableHeader
                    label="Score"
                    field="score"
                    currentField={sortField}
                    direction={sortDirection}
                    onSort={handleSort}
                    align="center"
                  />
                  <SortableHeader
                    label="Price"
                    field="price"
                    currentField={sortField}
                    direction={sortDirection}
                    onSort={handleSort}
                    align="right"
                  />
                  <SortableHeader
                    label="Change"
                    field="change"
                    currentField={sortField}
                    direction={sortDirection}
                    onSort={handleSort}
                    align="right"
                  />
                  <SortableHeader
                    label="Market Cap"
                    field="marketCap"
                    currentField={sortField}
                    direction={sortDirection}
                    onSort={handleSort}
                    align="right"
                  />
                  <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    Sector
                  </th>
                </tr>
              </thead>
              <tbody>
                {isLoading ? (
                  Array.from({ length: 10 }).map((_, i) => (
                    <tr key={i} className="border-b border-slate-100">
                      <td className="px-4 py-4"><Skeleton width={60} height={20} /></td>
                      <td className="px-4 py-4"><Skeleton width={150} height={20} /></td>
                      <td className="px-4 py-4"><Skeleton width={40} height={40} /></td>
                      <td className="px-4 py-4"><Skeleton width={80} height={20} /></td>
                      <td className="px-4 py-4"><Skeleton width={60} height={20} /></td>
                      <td className="px-4 py-4"><Skeleton width={80} height={20} /></td>
                      <td className="px-4 py-4"><Skeleton width={100} height={20} /></td>
                    </tr>
                  ))
                ) : filteredAndSortedStocks.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-12 text-center text-slate-500">
                      No stocks match your filters. Try adjusting your criteria.
                    </td>
                  </tr>
                ) : (
                  filteredAndSortedStocks.map(stock => {
                    const tierConfig = getTierConfig(getTierFromScore(stock.score));
                    const isPositive = stock.changePercent >= 0;

                    return (
                      <tr 
                        key={stock.ticker} 
                        className="border-b border-slate-100 hover:bg-slate-50 transition-colors"
                      >
                        <td className="px-4 py-4">
                          <Link href={`/stock/${stock.ticker}`} className="font-bold text-slate-900 hover:text-blue-600">
                            {stock.ticker}
                          </Link>
                        </td>
                        <td className="px-4 py-4">
                          <Link href={`/stock/${stock.ticker}`} className="text-sm text-slate-600 hover:text-slate-900">
                            {stock.name}
                          </Link>
                        </td>
                        <td className="px-4 py-4">
                          <div className="flex justify-center">
                            <div className="flex items-center gap-2">
                              <div 
                                className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold"
                                style={{ 
                                  backgroundColor: `${tierConfig.color}15`,
                                  color: tierConfig.color
                                }}
                              >
                                {stock.score}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-4 text-right">
                          <span className="font-medium text-slate-900 tabular-nums">
                            {formatCurrency(stock.price)}
                          </span>
                        </td>
                        <td className="px-4 py-4 text-right">
                          <span className={cn(
                            'inline-flex items-center gap-1 font-medium tabular-nums',
                            isPositive ? 'text-green-600' : 'text-red-600'
                          )}>
                            {isPositive ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
                            {formatPercent(stock.changePercent)}
                          </span>
                        </td>
                        <td className="px-4 py-4 text-right">
                          <span className="text-sm text-slate-600 tabular-nums">
                            {formatCurrency(stock.marketCap, true)}
                          </span>
                        </td>
                        <td className="px-4 py-4">
                          {stock.sector && (
                            <Badge variant="outline" size="sm">{stock.sector}</Badge>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </Card>
      </main>

      <Footer />
    </div>
  );
}

function SortableHeader({
  label,
  field,
  currentField,
  direction,
  onSort,
  align = 'left',
}: {
  label: string;
  field: SortField;
  currentField: SortField;
  direction: SortDirection;
  onSort: (field: SortField) => void;
  align?: 'left' | 'center' | 'right';
}) {
  const isActive = currentField === field;

  return (
    <th 
      className={cn(
        'px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider cursor-pointer hover:text-slate-700 transition-colors',
        align === 'center' && 'text-center',
        align === 'right' && 'text-right'
      )}
      onClick={() => onSort(field)}
    >
      <span className="inline-flex items-center gap-1">
        {label}
        {isActive && (
          direction === 'desc' ? <SortDesc size={14} /> : <SortAsc size={14} />
        )}
      </span>
    </th>
  );
}

