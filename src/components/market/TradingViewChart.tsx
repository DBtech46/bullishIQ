'use client';

import { useEffect, useRef, memo } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { BarChart3 } from 'lucide-react';

interface TradingViewChartProps {
  ticker: string;
  height?: number;
  showHeader?: boolean;
  theme?: 'light' | 'dark';
  interval?: 'D' | 'W' | 'M' | '60' | '240';
}

function TradingViewChartComponent({
  ticker,
  height = 400,
  showHeader = true,
  theme = 'light',
  interval = 'D',
}: TradingViewChartProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const scriptRef = useRef<HTMLScriptElement | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    // Clear previous widget
    containerRef.current.innerHTML = '';

    // Create the widget container
    const widgetContainer = document.createElement('div');
    widgetContainer.className = 'tradingview-widget-container';
    widgetContainer.style.height = '100%';
    widgetContainer.style.width = '100%';

    const widgetInner = document.createElement('div');
    widgetInner.className = 'tradingview-widget-container__widget';
    widgetInner.style.height = `calc(100% - 32px)`;
    widgetInner.style.width = '100%';

    widgetContainer.appendChild(widgetInner);
    containerRef.current.appendChild(widgetContainer);

    // Create and load the script
    const script = document.createElement('script');
    script.src = 'https://s3.tradingview.com/external-embedding/embed-widget-advanced-chart.js';
    script.type = 'text/javascript';
    script.async = true;
    script.innerHTML = JSON.stringify({
      autosize: true,
      symbol: ticker,
      interval: interval,
      timezone: 'Etc/UTC',
      theme: theme,
      style: '1',
      locale: 'en',
      allow_symbol_change: false,
      calendar: false,
      support_host: 'https://www.tradingview.com',
      hide_top_toolbar: false,
      hide_legend: false,
      save_image: false,
      hide_volume: false,
      backgroundColor: theme === 'light' ? 'rgba(255, 255, 255, 1)' : 'rgba(15, 23, 42, 1)',
      gridColor: theme === 'light' ? 'rgba(241, 245, 249, 1)' : 'rgba(30, 41, 59, 1)',
    });

    widgetContainer.appendChild(script);
    scriptRef.current = script;

    return () => {
      if (containerRef.current) {
        containerRef.current.innerHTML = '';
      }
    };
  }, [ticker, theme, interval]);

  const content = (
    <div
      ref={containerRef}
      style={{ height: `${height}px` }}
      className="w-full overflow-hidden rounded-lg"
    />
  );

  if (!showHeader) {
    return content;
  }

  return (
    <Card className="overflow-hidden">
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center gap-2">
          <BarChart3 size={20} className="text-blue-500" />
          Price Chart
        </CardTitle>
      </CardHeader>
      <CardContent className="p-0 pb-4 px-4">
        {content}
      </CardContent>
    </Card>
  );
}

// Memoize to prevent unnecessary re-renders
export const TradingViewChart = memo(TradingViewChartComponent);
