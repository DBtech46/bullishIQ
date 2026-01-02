'use client';

import { cn } from '@/lib/utils/cn';

interface ScoreBarProps {
  score: number;
  maxScore?: number;
  label?: string;
  showValue?: boolean;
  size?: 'sm' | 'md' | 'lg';
  animated?: boolean;
}

function getScoreColor(score: number): string {
  if (score >= 80) return 'bg-green-500';
  if (score >= 70) return 'bg-blue-500';
  if (score >= 60) return 'bg-amber-500';
  return 'bg-red-500';
}

function getScoreBgColor(score: number): string {
  if (score >= 80) return 'bg-green-100';
  if (score >= 70) return 'bg-blue-100';
  if (score >= 60) return 'bg-amber-100';
  return 'bg-red-100';
}

export function ScoreBar({
  score,
  maxScore = 100,
  label,
  showValue = true,
  size = 'md',
  animated = true,
}: ScoreBarProps) {
  const percentage = Math.min((score / maxScore) * 100, 100);

  const heights = {
    sm: 'h-1.5',
    md: 'h-2',
    lg: 'h-3',
  };

  return (
    <div className="w-full">
      {(label || showValue) && (
        <div className="flex items-center justify-between mb-1.5">
          {label && (
            <span className="text-sm font-medium text-slate-600">{label}</span>
          )}
          {showValue && (
            <span className="text-sm font-semibold text-slate-900 tabular-nums">
              {Math.round(score)}
            </span>
          )}
        </div>
      )}
      <div className={cn('w-full rounded-full overflow-hidden', getScoreBgColor(score), heights[size])}>
        <div
          className={cn(
            'h-full rounded-full transition-all duration-500 ease-out',
            getScoreColor(score),
            animated && 'animate-score-fill'
          )}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}

