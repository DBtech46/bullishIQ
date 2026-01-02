'use client';

import { use } from 'react';
import Link from 'next/link';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { ScoreRing } from '@/components/ui/ScoreRing';
import { ScoreBar } from '@/components/ui/ScoreBar';
import { PillarScores } from '@/components/stocks/PillarScores';
import { Skeleton } from '@/components/ui/Skeleton';
import { useStockAnalysis } from '@/hooks/useStockAnalysis';
import { formatCurrency, formatPercent, formatCompactNumber, formatMarketCap } from '@/lib/utils/formatters';
import { getTierConfig } from '@/constants/tiers';
import {
  ArrowLeft,
  TrendingUp,
  TrendingDown,
  RefreshCw,
  BookmarkPlus,
  ExternalLink,
  Building2,
  BarChart3,
  Activity,
  DollarSign,
  Target,
  AlertCircle
} from 'lucide-react';
import { cn } from '@/lib/utils/cn';
import { TradingViewChart, NewsFeed } from '@/components/market';

interface PageProps {
  params: Promise<{ ticker: string }>;
}

export default function StockDetailPage({ params }: PageProps) {
  const { ticker } = use(params);
  const { data, scores, metrics, isLoading, error, refetch } = useStockAnalysis(ticker.toUpperCase());

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col">
        <Header />
        <main className="flex-1 max-w-7xl mx-auto px-4 py-8 w-full">
          <div className="mb-6">
            <Skeleton width={100} height={20} className="mb-4" />
            <div className="flex items-start gap-6">
              <div className="flex-1">
                <Skeleton width={80} height={32} className="mb-2" />
                <Skeleton width={200} height={24} />
              </div>
              <Skeleton variant="circular" width={100} height={100} />
            </div>
          </div>
          <div className="grid lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
              <Skeleton height={200} />
              <Skeleton height={300} />
            </div>
            <div className="space-y-6">
              <Skeleton height={250} />
              <Skeleton height={200} />
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (error || !data || !scores || !metrics) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col">
        <Header />
        <main className="flex-1 max-w-7xl mx-auto px-4 py-8 w-full">
          <Link href="/dashboard" className="inline-flex items-center gap-1.5 text-slate-500 hover:text-slate-700 text-sm mb-6">
            <ArrowLeft size={16} /> Back to Dashboard
          </Link>
          <Card className="text-center py-12">
            <AlertCircle className="w-12 h-12 text-slate-300 mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-slate-900 mb-2">Stock Not Found</h2>
            <p className="text-slate-500 mb-6">{error || `Could not find data for ${ticker.toUpperCase()}`}</p>
            <div className="flex items-center justify-center gap-3">
              <Button variant="outline" onClick={() => refetch()}>
                <RefreshCw size={16} className="mr-2" /> Try Again
              </Button>
              <Link href="/dashboard">
                <Button>Go to Dashboard</Button>
              </Link>
            </div>
          </Card>
        </main>
        <Footer />
      </div>
    );
  }

  const tierConfig = getTierConfig(scores.tier);
  const isPositive = metrics.changePercent >= 0;

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <Header />

      <main className="flex-1 max-w-7xl mx-auto px-4 py-8 w-full">
        {/* Back Link */}
        <Link href="/dashboard" className="inline-flex items-center gap-1.5 text-slate-500 hover:text-slate-700 text-sm mb-6 transition-colors">
          <ArrowLeft size={16} /> Back to Dashboard
        </Link>

        {/* Stock Header */}
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6 mb-8">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <h1 className="text-3xl font-bold text-slate-900">{metrics.ticker}</h1>
              <Badge variant={scores.total >= 80 ? 'success' : scores.total >= 60 ? 'info' : 'warning'}>
                {tierConfig.name}
              </Badge>
              {metrics.sector && (
                <Badge variant="outline">{metrics.sector}</Badge>
              )}
            </div>
            <p className="text-lg text-slate-600">{metrics.name}</p>
            
            <div className="flex items-center gap-6 mt-4">
              <div>
                <p className="text-3xl font-bold text-slate-900 tabular-nums">
                  {formatCurrency(metrics.price)}
                </p>
                <div className={cn(
                  'flex items-center gap-1.5 mt-1',
                  isPositive ? 'text-green-600' : 'text-red-600'
                )}>
                  {isPositive ? <TrendingUp size={18} /> : <TrendingDown size={18} />}
                  <span className="font-semibold tabular-nums">
                    {formatCurrency(Math.abs(metrics.change))} ({formatPercent(metrics.changePercent)})
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <ScoreRing score={scores.total} size="lg" />
            <div className="flex flex-col gap-2">
              <Button variant="outline" size="sm">
                <BookmarkPlus size={16} className="mr-1.5" /> Add to Watchlist
              </Button>
              <Button variant="ghost" size="sm" onClick={() => refetch()}>
                <RefreshCw size={16} className="mr-1.5" /> Refresh
              </Button>
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Score Recommendation */}
            <Card className={cn('border-l-4', tierConfig.bgColor)} style={{ borderLeftColor: tierConfig.color }}>
              <div className="flex items-start gap-4">
                <div className={cn('w-10 h-10 rounded-lg flex items-center justify-center', tierConfig.bgColor)}>
                  <Target className={tierConfig.textColor} size={20} />
                </div>
                <div>
                  <h3 className="font-semibold text-slate-900 mb-1">Analysis Summary</h3>
                  <p className="text-sm text-slate-600">{tierConfig.recommendation}</p>
                </div>
              </div>
            </Card>

            {/* Price Chart */}
            <TradingViewChart ticker={metrics.ticker} height={400} />

            {/* 4-Pillar Scores */}
            <PillarScores scores={scores} />

            {/* Business Overview */}
            {metrics.description && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Building2 size={20} className="text-slate-400" />
                    Business Overview
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-slate-600 leading-relaxed">{metrics.description}</p>
                  {metrics.industry && (
                    <div className="mt-4 pt-4 border-t border-slate-100">
                      <div className="flex items-center gap-4 text-sm">
                        <div>
                          <span className="text-slate-500">Sector:</span>
                          <span className="ml-2 font-medium text-slate-900">{metrics.sector}</span>
                        </div>
                        <div>
                          <span className="text-slate-500">Industry:</span>
                          <span className="ml-2 font-medium text-slate-900">{metrics.industry}</span>
                        </div>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            {/* Score Details */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 size={20} className="text-slate-400" />
                  Score Breakdown
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-2 gap-6">
                  {/* Fundamentals Details */}
                  <div>
                    <h4 className="font-medium text-slate-900 mb-3 flex items-center gap-2">
                      <Activity size={16} className="text-blue-500" />
                      Fundamentals (50%)
                    </h4>
                    <div className="space-y-3 text-sm">
                      <MetricRow 
                        label="Revenue Growth" 
                        value={metrics.revenueGrowth} 
                        format="percent"
                        good={metrics.revenueGrowth !== null && metrics.revenueGrowth > 10}
                      />
                      <MetricRow 
                        label="Profit Margin" 
                        value={metrics.profitMargin} 
                        format="percent"
                        good={metrics.profitMargin !== null && metrics.profitMargin > 15}
                      />
                      <MetricRow 
                        label="Return on Equity" 
                        value={metrics.returnOnEquity} 
                        format="percent"
                        good={metrics.returnOnEquity !== null && metrics.returnOnEquity > 15}
                      />
                      <MetricRow 
                        label="Current Ratio" 
                        value={metrics.currentRatio} 
                        format="number"
                        good={metrics.currentRatio !== null && metrics.currentRatio >= 1.5}
                      />
                    </div>
                  </div>

                  {/* Valuation Details */}
                  <div>
                    <h4 className="font-medium text-slate-900 mb-3 flex items-center gap-2">
                      <DollarSign size={16} className="text-emerald-500" />
                      Valuation (20%)
                    </h4>
                    <div className="space-y-3 text-sm">
                      <MetricRow 
                        label="P/E Ratio" 
                        value={metrics.peRatio} 
                        format="number"
                        good={metrics.peRatio !== null && metrics.peRatio > 0 && metrics.peRatio < 25}
                      />
                      <MetricRow 
                        label="PEG Ratio" 
                        value={metrics.pegRatio} 
                        format="number"
                        good={metrics.pegRatio !== null && metrics.pegRatio > 0 && metrics.pegRatio < 1.5}
                      />
                      <MetricRow 
                        label="Price to Book" 
                        value={metrics.priceToBook} 
                        format="number"
                        good={metrics.priceToBook !== null && metrics.priceToBook < 3}
                      />
                      <MetricRow 
                        label="Price to Sales" 
                        value={metrics.priceToSales} 
                        format="number"
                        good={metrics.priceToSales !== null && metrics.priceToSales < 3}
                      />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Key Stats */}
            <Card>
              <CardHeader>
                <CardTitle>Key Statistics</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <StatRow label="Market Cap" value={formatCurrency(metrics.marketCap, true)} subtext={formatMarketCap(metrics.marketCap)} />
                  <StatRow label="52 Week High" value={formatCurrency(metrics.fiftyTwoWeekHigh)} />
                  <StatRow label="52 Week Low" value={formatCurrency(metrics.fiftyTwoWeekLow)} />
                  <StatRow label="Volume" value={formatCompactNumber(metrics.volume)} />
                  <StatRow label="Avg Volume" value={formatCompactNumber(metrics.avgVolume)} />
                  {metrics.beta && <StatRow label="Beta" value={metrics.beta.toFixed(2)} />}
                  {metrics.dividendYield && <StatRow label="Dividend Yield" value={formatPercent(metrics.dividendYield, false)} />}
                </div>
              </CardContent>
            </Card>

            {/* Moving Averages */}
            <Card>
              <CardHeader>
                <CardTitle>Technical Indicators</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {metrics.fiftyDayMA && (
                    <div>
                      <div className="flex justify-between text-sm mb-1">
                        <span className="text-slate-500">50 Day MA</span>
                        <span className={cn(
                          'font-medium',
                          metrics.price > metrics.fiftyDayMA ? 'text-green-600' : 'text-red-600'
                        )}>
                          {formatCurrency(metrics.fiftyDayMA)}
                        </span>
                      </div>
                      <p className="text-xs text-slate-400">
                        {metrics.price > metrics.fiftyDayMA 
                          ? `${formatPercent(((metrics.price - metrics.fiftyDayMA) / metrics.fiftyDayMA) * 100)} above`
                          : `${formatPercent(((metrics.fiftyDayMA - metrics.price) / metrics.fiftyDayMA) * 100)} below`
                        }
                      </p>
                    </div>
                  )}
                  {metrics.twoHundredDayMA && (
                    <div>
                      <div className="flex justify-between text-sm mb-1">
                        <span className="text-slate-500">200 Day MA</span>
                        <span className={cn(
                          'font-medium',
                          metrics.price > metrics.twoHundredDayMA ? 'text-green-600' : 'text-red-600'
                        )}>
                          {formatCurrency(metrics.twoHundredDayMA)}
                        </span>
                      </div>
                      <p className="text-xs text-slate-400">
                        {metrics.price > metrics.twoHundredDayMA 
                          ? `${formatPercent(((metrics.price - metrics.twoHundredDayMA) / metrics.twoHundredDayMA) * 100)} above`
                          : `${formatPercent(((metrics.twoHundredDayMA - metrics.price) / metrics.twoHundredDayMA) * 100)} below`
                        }
                      </p>
                    </div>
                  )}
                  {metrics.fiftyTwoWeekHigh > 0 && (
                    <div>
                      <div className="flex justify-between text-sm mb-1">
                        <span className="text-slate-500">52 Week Range</span>
                      </div>
                      <div className="relative h-2 bg-slate-100 rounded-full mt-2">
                        <div 
                          className="absolute h-full bg-blue-500 rounded-full"
                          style={{
                            width: `${((metrics.price - metrics.fiftyTwoWeekLow) / (metrics.fiftyTwoWeekHigh - metrics.fiftyTwoWeekLow)) * 100}%`
                          }}
                        />
                      </div>
                      <div className="flex justify-between text-xs text-slate-400 mt-1">
                        <span>{formatCurrency(metrics.fiftyTwoWeekLow)}</span>
                        <span>{formatCurrency(metrics.fiftyTwoWeekHigh)}</span>
                      </div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Analyst Rating */}
            {metrics.targetPrice && (
              <Card>
                <CardHeader>
                  <CardTitle>Analyst Consensus</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div>
                      <p className="text-sm text-slate-500 mb-1">Price Target</p>
                      <p className="text-2xl font-bold text-slate-900">{formatCurrency(metrics.targetPrice)}</p>
                      <p className={cn(
                        'text-sm font-medium',
                        metrics.targetPrice > metrics.price ? 'text-green-600' : 'text-red-600'
                      )}>
                        {metrics.targetPrice > metrics.price
                          ? `${formatPercent(((metrics.targetPrice - metrics.price) / metrics.price) * 100)} upside`
                          : `${formatPercent(((metrics.price - metrics.targetPrice) / metrics.price) * 100)} downside`
                        }
                      </p>
                    </div>
                    {metrics.recommendationMean && (
                      <div>
                        <p className="text-sm text-slate-500 mb-2">Recommendation</p>
                        <div className="flex items-center gap-2">
                          <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
                            <div
                              className={cn(
                                'h-full rounded-full',
                                metrics.recommendationMean <= 2 ? 'bg-green-500' :
                                metrics.recommendationMean <= 3 ? 'bg-amber-500' : 'bg-red-500'
                              )}
                              style={{ width: `${(5 - metrics.recommendationMean) / 4 * 100}%` }}
                            />
                          </div>
                          <span className="text-sm font-medium text-slate-900">
                            {metrics.recommendationMean <= 1.5 ? 'Strong Buy' :
                             metrics.recommendationMean <= 2.5 ? 'Buy' :
                             metrics.recommendationMean <= 3.5 ? 'Hold' :
                             metrics.recommendationMean <= 4.5 ? 'Sell' : 'Strong Sell'}
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Stock News */}
            <NewsFeed ticker={metrics.ticker} limit={5} compact />
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}

function StatRow({ label, value, subtext }: { label: string; value: string; subtext?: string }) {
  return (
    <div className="flex justify-between items-baseline">
      <span className="text-sm text-slate-500">{label}</span>
      <div className="text-right">
        <span className="font-medium text-slate-900">{value}</span>
        {subtext && <p className="text-xs text-slate-400">{subtext}</p>}
      </div>
    </div>
  );
}

function MetricRow({ 
  label, 
  value, 
  format,
  good 
}: { 
  label: string; 
  value: number | null; 
  format: 'percent' | 'number';
  good?: boolean;
}) {
  const displayValue = value === null 
    ? 'N/A' 
    : format === 'percent' 
      ? formatPercent(value, false)
      : value.toFixed(2);

  return (
    <div className="flex justify-between items-center">
      <span className="text-slate-500">{label}</span>
      <span className={cn(
        'font-medium tabular-nums',
        value === null ? 'text-slate-400' :
        good ? 'text-green-600' : 'text-slate-900'
      )}>
        {displayValue}
      </span>
    </div>
  );
}

