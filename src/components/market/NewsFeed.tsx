'use client';

import { useNews, NewsItem } from '@/hooks/useNews';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Skeleton } from '@/components/ui/Skeleton';
import { Button } from '@/components/ui/Button';
import { Newspaper, RefreshCw, ExternalLink, Clock } from 'lucide-react';
import { cn } from '@/lib/utils/cn';

interface NewsFeedProps {
  ticker?: string;
  limit?: number;
  showHeader?: boolean;
  compact?: boolean;
}

function formatTimeAgo(timestamp: number): string {
  const seconds = Math.floor((Date.now() / 1000) - timestamp);

  if (seconds < 60) return 'Just now';
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
  if (seconds < 604800) return `${Math.floor(seconds / 86400)}d ago`;
  return new Date(timestamp * 1000).toLocaleDateString();
}

function NewsItemCard({ item, compact }: { item: NewsItem; compact?: boolean }) {
  return (
    <a
      href={item.url}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(
        'block group',
        compact
          ? 'py-3 border-b border-slate-100 last:border-0'
          : 'p-4 rounded-lg border border-slate-200 hover:border-slate-300 hover:shadow-sm transition-all'
      )}
    >
      <div className="flex gap-3">
        {!compact && item.image && (
          <div className="flex-shrink-0 w-20 h-20 rounded-lg overflow-hidden bg-slate-100">
            <img
              src={item.image}
              alt=""
              className="w-full h-full object-cover"
              onError={(e) => {
                (e.target as HTMLImageElement).style.display = 'none';
              }}
            />
          </div>
        )}
        <div className="flex-1 min-w-0">
          <h4 className={cn(
            'font-medium text-slate-900 group-hover:text-blue-600 transition-colors line-clamp-2',
            compact ? 'text-sm' : 'text-base'
          )}>
            {item.headline}
          </h4>
          {!compact && item.summary && (
            <p className="text-sm text-slate-500 mt-1 line-clamp-2">{item.summary}</p>
          )}
          <div className="flex items-center gap-3 mt-2 text-xs text-slate-400">
            <span className="font-medium">{item.source}</span>
            <span className="flex items-center gap-1">
              <Clock size={12} />
              {formatTimeAgo(item.datetime)}
            </span>
            <ExternalLink size={12} className="ml-auto opacity-0 group-hover:opacity-100 transition-opacity" />
          </div>
        </div>
      </div>
    </a>
  );
}

export function NewsFeed({ ticker, limit = 10, showHeader = true, compact = false }: NewsFeedProps) {
  const { news, isLoading, error, refresh } = useNews({ ticker });

  const displayNews = news.slice(0, limit);

  if (isLoading) {
    return (
      <Card>
        {showHeader && (
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Newspaper size={20} className="text-blue-500" />
              {ticker ? `${ticker} News` : 'Market News'}
            </CardTitle>
          </CardHeader>
        )}
        <CardContent className={cn(!showHeader && 'pt-0')}>
          <div className="space-y-4">
            {[1, 2, 3, 4, 5].map(i => (
              <div key={i} className="flex gap-3">
                {!compact && <Skeleton width={80} height={80} className="rounded-lg flex-shrink-0" />}
                <div className="flex-1">
                  <Skeleton width="100%" height={20} className="mb-2" />
                  <Skeleton width="80%" height={16} className="mb-2" />
                  <Skeleton width={120} height={12} />
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error || displayNews.length === 0) {
    return (
      <Card>
        {showHeader && (
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Newspaper size={20} className="text-blue-500" />
              {ticker ? `${ticker} News` : 'Market News'}
            </CardTitle>
          </CardHeader>
        )}
        <CardContent className={cn(!showHeader && 'pt-0')}>
          <div className="text-center py-8">
            <Newspaper className="w-10 h-10 text-slate-300 mx-auto mb-3" />
            <p className="text-sm text-slate-500">
              {error || 'No news available at this time'}
            </p>
            <Button variant="ghost" size="sm" onClick={refresh} className="mt-3">
              <RefreshCw size={14} className="mr-1.5" /> Try Again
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
          <CardTitle className="flex items-center gap-2">
            <Newspaper size={20} className="text-blue-500" />
            {ticker ? `${ticker} News` : 'Market News'}
          </CardTitle>
          <Button variant="ghost" size="sm" onClick={refresh}>
            <RefreshCw size={14} />
          </Button>
        </CardHeader>
      )}
      <CardContent className={cn(!showHeader && 'pt-0')}>
        {compact ? (
          <div className="divide-y divide-slate-100">
            {displayNews.map(item => (
              <NewsItemCard key={item.id} item={item} compact />
            ))}
          </div>
        ) : (
          <div className="space-y-4">
            {displayNews.map(item => (
              <NewsItemCard key={item.id} item={item} />
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
