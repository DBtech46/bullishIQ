'use client';

import { useSectors, SectorPerformance as SectorData } from '@/hooks/useSectors';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Skeleton } from '@/components/ui/Skeleton';
import { Button } from '@/components/ui/Button';
import { BarChart3, RefreshCw, TrendingUp, TrendingDown } from 'lucide-react';
import { cn } from '@/lib/utils/cn';
import { formatPercent } from '@/lib/utils/formatters';

interface SectorPerformanceProps {
  showHeader?: boolean;
  layout?: 'grid' | 'list' | 'heatmap';
}

function getPerformanceColor(changePercent: number): string {
  if (changePercent >= 2) return 'bg-green-600 text-white';
  if (changePercent >= 1) return 'bg-green-500 text-white';
  if (changePercent >= 0.5) return 'bg-green-400 text-white';
  if (changePercent > 0) return 'bg-green-300 text-green-900';
  if (changePercent === 0) return 'bg-slate-200 text-slate-700';
  if (changePercent > -0.5) return 'bg-red-300 text-red-900';
  if (changePercent > -1) return 'bg-red-400 text-white';
  if (changePercent > -2) return 'bg-red-500 text-white';
  return 'bg-red-600 text-white';
}

function SectorHeatmap({ sectors }: { sectors: SectorData[] }) {
  return (
    <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
      {sectors.map(sector => (
        <div
          key={sector.symbol}
          className={cn(
            'p-3 rounded-lg text-center transition-transform hover:scale-105 cursor-default',
            getPerformanceColor(sector.changePercent)
          )}
        >
          <p className="text-xs font-medium opacity-90 truncate">{sector.name}</p>
          <p className="text-lg font-bold tabular-nums">
            {sector.changePercent >= 0 ? '+' : ''}{formatPercent(sector.changePercent)}
          </p>
        </div>
      ))}
    </div>
  );
}

function SectorList({ sectors }: { sectors: SectorData[] }) {
  return (
    <div className="space-y-2">
      {sectors.map(sector => {
        const isPositive = sector.changePercent >= 0;
        const barWidth = Math.min(Math.abs(sector.changePercent) * 20, 100);

        return (
          <div key={sector.symbol} className="flex items-center gap-3">
            <div className="w-32 flex-shrink-0">
              <p className="text-sm font-medium text-slate-900 truncate">{sector.name}</p>
              <p className="text-xs text-slate-400">{sector.symbol}</p>
            </div>
            <div className="flex-1 h-6 bg-slate-100 rounded relative overflow-hidden">
              <div
                className={cn(
                  'absolute h-full rounded transition-all',
                  isPositive ? 'bg-green-500 left-1/2' : 'bg-red-500 right-1/2'
                )}
                style={{ width: `${barWidth / 2}%` }}
              />
              <div className="absolute inset-0 flex items-center justify-center">
                <span className={cn(
                  'text-xs font-semibold tabular-nums',
                  Math.abs(sector.changePercent) > 0.5 ? 'text-white' : 'text-slate-700'
                )}>
                  {isPositive ? '+' : ''}{formatPercent(sector.changePercent)}
                </span>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

function SectorGrid({ sectors }: { sectors: SectorData[] }) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
      {sectors.map(sector => {
        const isPositive = sector.changePercent >= 0;

        return (
          <div
            key={sector.symbol}
            className="p-3 rounded-lg border border-slate-200 hover:border-slate-300 transition-colors"
          >
            <div className="flex items-start justify-between mb-2">
              <div>
                <p className="text-sm font-medium text-slate-900">{sector.name}</p>
                <p className="text-xs text-slate-400">{sector.symbol}</p>
              </div>
              {isPositive ? (
                <TrendingUp size={16} className="text-green-500" />
              ) : (
                <TrendingDown size={16} className="text-red-500" />
              )}
            </div>
            <p className={cn(
              'text-lg font-bold tabular-nums',
              isPositive ? 'text-green-600' : 'text-red-600'
            )}>
              {isPositive ? '+' : ''}{formatPercent(sector.changePercent)}
            </p>
          </div>
        );
      })}
    </div>
  );
}

export function SectorPerformance({ showHeader = true, layout = 'heatmap' }: SectorPerformanceProps) {
  const { sectors, summary, isLoading, error, refresh } = useSectors();

  if (isLoading) {
    return (
      <Card>
        {showHeader && (
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 size={20} className="text-emerald-500" />
              Sector Performance
            </CardTitle>
          </CardHeader>
        )}
        <CardContent className={cn(!showHeader && 'pt-0')}>
          <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map(i => (
              <Skeleton key={i} height={64} className="rounded-lg" />
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error || sectors.length === 0) {
    return (
      <Card>
        {showHeader && (
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 size={20} className="text-emerald-500" />
              Sector Performance
            </CardTitle>
          </CardHeader>
        )}
        <CardContent className={cn(!showHeader && 'pt-0')}>
          <div className="text-center py-8">
            <BarChart3 className="w-10 h-10 text-slate-300 mx-auto mb-3" />
            <p className="text-sm text-slate-500">
              {error || 'Unable to load sector data'}
            </p>
            <Button variant="ghost" size="sm" onClick={refresh} className="mt-3">
              <RefreshCw size={14} className="mr-1.5" /> Refresh
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      {showHeader && (
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 size={20} className="text-emerald-500" />
              Sector Performance
            </CardTitle>
            {summary && (
              <p className="text-xs text-slate-500 mt-1">
                {summary.gainers} gaining · {summary.losers} declining
              </p>
            )}
          </div>
          <Button variant="ghost" size="sm" onClick={refresh}>
            <RefreshCw size={14} />
          </Button>
        </CardHeader>
      )}
      <CardContent className={cn(!showHeader && 'pt-0')}>
        {layout === 'heatmap' && <SectorHeatmap sectors={sectors} />}
        {layout === 'list' && <SectorList sectors={sectors} />}
        {layout === 'grid' && <SectorGrid sectors={sectors} />}
      </CardContent>
    </Card>
  );
}
