'use client';

import { useMarketIndices } from '@/hooks/useStockSearch';
import { formatCurrency, formatPercent } from '@/lib/utils/formatters';
import { TrendingUp, TrendingDown } from 'lucide-react';
import { cn } from '@/lib/utils/cn';

export function MarketIndices() {
  const { indices, isLoading } = useMarketIndices();

  if (isLoading) {
    return (
      <div className="flex items-center gap-6 overflow-x-auto py-2">
        {[1, 2, 3, 4].map(i => (
          <div key={i} className="flex items-center gap-3 animate-pulse">
            <div className="h-4 w-20 bg-slate-200 rounded" />
            <div className="h-4 w-16 bg-slate-200 rounded" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="flex items-center gap-6 overflow-x-auto py-2 scrollbar-hide">
      {indices.map(index => {
        const isPositive = index.changePercent >= 0;
        return (
          <div key={index.symbol} className="flex items-center gap-3 shrink-0">
            <span className="text-sm font-medium text-slate-600">{index.name}</span>
            <span className="text-sm font-semibold text-slate-900 tabular-nums">
              {formatCurrency(index.price, true)}
            </span>
            <span className={cn(
              'text-sm font-medium tabular-nums flex items-center gap-0.5',
              isPositive ? 'text-green-600' : 'text-red-600'
            )}>
              {isPositive ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
              {formatPercent(index.changePercent)}
            </span>
          </div>
        );
      })}
    </div>
  );
}

