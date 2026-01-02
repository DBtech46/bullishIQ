'use client';

import Link from 'next/link';
import { useEarnings, EarningsEvent } from '@/hooks/useEarnings';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Skeleton } from '@/components/ui/Skeleton';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Calendar, RefreshCw, Sun, Moon, Clock } from 'lucide-react';
import { cn } from '@/lib/utils/cn';
import { formatCompactNumber } from '@/lib/utils/formatters';

interface EarningsCalendarProps {
  ticker?: string;
  limit?: number;
  showHeader?: boolean;
}

function formatDate(dateString: string): { day: string; date: string; full: string } {
  const date = new Date(dateString + 'T12:00:00');
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  const targetDate = new Date(date);
  targetDate.setHours(0, 0, 0, 0);

  let day: string;
  if (targetDate.getTime() === today.getTime()) {
    day = 'Today';
  } else if (targetDate.getTime() === tomorrow.getTime()) {
    day = 'Tomorrow';
  } else {
    day = date.toLocaleDateString('en-US', { weekday: 'short' });
  }

  return {
    day,
    date: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    full: date.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' }),
  };
}

function getTimingLabel(hour: string): { icon: React.ReactNode; label: string } {
  switch (hour) {
    case 'bmo':
      return { icon: <Sun size={12} className="text-amber-500" />, label: 'Before Open' };
    case 'amc':
      return { icon: <Moon size={12} className="text-indigo-500" />, label: 'After Close' };
    case 'dmh':
      return { icon: <Clock size={12} className="text-slate-400" />, label: 'During Hours' };
    default:
      return { icon: <Clock size={12} className="text-slate-400" />, label: 'TBD' };
  }
}

function EarningsEventRow({ event }: { event: EarningsEvent }) {
  const dateInfo = formatDate(event.date);
  const timing = getTimingLabel(event.hour);

  return (
    <Link
      href={`/stock/${event.symbol}`}
      className="flex items-center justify-between py-3 px-2 -mx-2 rounded-lg hover:bg-slate-50 transition-colors"
    >
      <div className="flex items-center gap-3">
        <div className="w-14 text-center">
          <p className={cn(
            'text-xs font-medium',
            dateInfo.day === 'Today' ? 'text-blue-600' :
            dateInfo.day === 'Tomorrow' ? 'text-amber-600' : 'text-slate-400'
          )}>
            {dateInfo.day}
          </p>
          <p className="text-sm font-semibold text-slate-900">{dateInfo.date}</p>
        </div>
        <div>
          <p className="font-semibold text-slate-900">{event.symbol}</p>
          <div className="flex items-center gap-1 text-xs text-slate-500">
            {timing.icon}
            <span>{timing.label}</span>
          </div>
        </div>
      </div>
      <div className="text-right">
        {event.epsEstimate !== null ? (
          <>
            <p className="text-xs text-slate-400">EPS Est.</p>
            <p className="font-medium text-slate-900 tabular-nums">
              ${event.epsEstimate.toFixed(2)}
            </p>
          </>
        ) : (
          <Badge variant="outline" className="text-xs">Q{event.quarter}</Badge>
        )}
      </div>
    </Link>
  );
}

export function EarningsCalendar({ ticker, limit = 8, showHeader = true }: EarningsCalendarProps) {
  const { earnings, isLoading, error, refresh } = useEarnings({ ticker });

  const displayEarnings = earnings.slice(0, limit);

  // Group earnings by date
  const groupedEarnings = displayEarnings.reduce((acc, event) => {
    if (!acc[event.date]) {
      acc[event.date] = [];
    }
    acc[event.date].push(event);
    return acc;
  }, {} as Record<string, EarningsEvent[]>);

  if (isLoading) {
    return (
      <Card>
        {showHeader && (
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar size={20} className="text-purple-500" />
              Upcoming Earnings
            </CardTitle>
          </CardHeader>
        )}
        <CardContent className={cn(!showHeader && 'pt-0')}>
          <div className="space-y-3">
            {[1, 2, 3, 4, 5].map(i => (
              <div key={i} className="flex items-center justify-between py-2">
                <div className="flex items-center gap-3">
                  <Skeleton width={56} height={36} />
                  <div>
                    <Skeleton width={60} height={18} className="mb-1" />
                    <Skeleton width={80} height={14} />
                  </div>
                </div>
                <Skeleton width={50} height={24} />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error || displayEarnings.length === 0) {
    return (
      <Card>
        {showHeader && (
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar size={20} className="text-purple-500" />
              Upcoming Earnings
            </CardTitle>
          </CardHeader>
        )}
        <CardContent className={cn(!showHeader && 'pt-0')}>
          <div className="text-center py-8">
            <Calendar className="w-10 h-10 text-slate-300 mx-auto mb-3" />
            <p className="text-sm text-slate-500">
              {error || 'No upcoming earnings scheduled'}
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
          <CardTitle className="flex items-center gap-2">
            <Calendar size={20} className="text-purple-500" />
            Upcoming Earnings
          </CardTitle>
          <Button variant="ghost" size="sm" onClick={refresh}>
            <RefreshCw size={14} />
          </Button>
        </CardHeader>
      )}
      <CardContent className={cn(!showHeader && 'pt-0')}>
        <div className="divide-y divide-slate-100">
          {displayEarnings.map(event => (
            <EarningsEventRow key={`${event.symbol}-${event.date}`} event={event} />
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
