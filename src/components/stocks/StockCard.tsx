'use client';

import Link from 'next/link';
import { TrendingUp, TrendingDown, ArrowRight } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { ScoreRing } from '@/components/ui/ScoreRing';
import { formatCurrency, formatPercent } from '@/lib/utils/formatters';
import { cn } from '@/lib/utils/cn';

interface StockCardProps {
  ticker: string;
  name: string;
  price: number;
  change: number;
  changePercent: number;
  score?: number;
  sector?: string;
  compact?: boolean;
}

export function StockCard({
  ticker,
  name,
  price,
  change,
  changePercent,
  score,
  sector,
  compact = false,
}: StockCardProps) {
  const isPositive = changePercent >= 0;

  if (compact) {
    return (
      <Link href={`/stock/${ticker}`}>
        <Card variant="interactive" padding="sm" className="group">
          <div className="flex items-center justify-between">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-bold text-slate-900">{ticker}</span>
                {score !== undefined && (
                  <Badge variant={score >= 80 ? 'success' : score >= 60 ? 'info' : 'warning'} size="sm">
                    {score}
                  </Badge>
                )}
              </div>
              <p className="text-sm text-slate-500 truncate">{name}</p>
            </div>
            <div className="text-right">
              <p className="font-semibold text-slate-900 tabular-nums">{formatCurrency(price)}</p>
              <p className={cn(
                'text-sm font-medium tabular-nums flex items-center justify-end gap-1',
                isPositive ? 'text-green-600' : 'text-red-600'
              )}>
                {isPositive ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
                {formatPercent(changePercent)}
              </p>
            </div>
          </div>
        </Card>
      </Link>
    );
  }

  return (
    <Link href={`/stock/${ticker}`}>
      <Card variant="interactive" className="group h-full">
        <div className="flex items-start justify-between mb-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <span className="text-lg font-bold text-slate-900">{ticker}</span>
              {sector && (
                <Badge variant="outline" size="sm">{sector}</Badge>
              )}
            </div>
            <p className="text-sm text-slate-500 truncate">{name}</p>
          </div>
          {score !== undefined && (
            <ScoreRing score={score} size="sm" showLabel={false} />
          )}
        </div>

        <div className="flex items-end justify-between">
          <div>
            <p className="text-2xl font-bold text-slate-900 tabular-nums">
              {formatCurrency(price)}
            </p>
            <div className={cn(
              'flex items-center gap-1.5 mt-1',
              isPositive ? 'text-green-600' : 'text-red-600'
            )}>
              {isPositive ? <TrendingUp size={16} /> : <TrendingDown size={16} />}
              <span className="font-semibold tabular-nums">
                {formatCurrency(Math.abs(change))} ({formatPercent(changePercent)})
              </span>
            </div>
          </div>
          <div className="opacity-0 group-hover:opacity-100 transition-opacity">
            <ArrowRight className="text-slate-400" size={20} />
          </div>
        </div>
      </Card>
    </Link>
  );
}

