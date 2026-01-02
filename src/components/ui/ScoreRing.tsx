'use client';

import { cn } from '@/lib/utils/cn';

interface ScoreRingProps {
  score: number;
  maxScore?: number;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showLabel?: boolean;
  label?: string;
  strokeWidth?: number;
}

function getScoreColor(score: number): string {
  if (score >= 90) return '#f59e0b'; // amber - legendary
  if (score >= 80) return '#22c55e'; // green - epic
  if (score >= 70) return '#3b82f6'; // blue - rare
  if (score >= 60) return '#6b7280'; // gray - common
  return '#ef4444'; // red - training
}

function getScoreLabel(score: number): string {
  if (score >= 90) return 'Strong Buy';
  if (score >= 80) return 'Buy';
  if (score >= 70) return 'Hold';
  if (score >= 60) return 'Neutral';
  return 'Avoid';
}

export function ScoreRing({
  score,
  maxScore = 100,
  size = 'md',
  showLabel = true,
  label,
  strokeWidth,
}: ScoreRingProps) {
  const sizes = {
    sm: { dimension: 60, stroke: strokeWidth || 5, fontSize: 'text-lg', labelSize: 'text-[10px]' },
    md: { dimension: 80, stroke: strokeWidth || 6, fontSize: 'text-xl', labelSize: 'text-xs' },
    lg: { dimension: 120, stroke: strokeWidth || 8, fontSize: 'text-3xl', labelSize: 'text-sm' },
    xl: { dimension: 160, stroke: strokeWidth || 10, fontSize: 'text-4xl', labelSize: 'text-base' },
  };

  const { dimension, stroke, fontSize, labelSize } = sizes[size];
  const radius = (dimension - stroke) / 2;
  const circumference = radius * 2 * Math.PI;
  const percentage = Math.min((score / maxScore) * 100, 100);
  const offset = circumference - (percentage / 100) * circumference;
  const color = getScoreColor(score);

  return (
    <div className="relative inline-flex items-center justify-center">
      <svg
        width={dimension}
        height={dimension}
        className="transform -rotate-90"
      >
        {/* Background circle */}
        <circle
          cx={dimension / 2}
          cy={dimension / 2}
          r={radius}
          stroke="#e2e8f0"
          strokeWidth={stroke}
          fill="none"
        />
        {/* Progress circle */}
        <circle
          cx={dimension / 2}
          cy={dimension / 2}
          r={radius}
          stroke={color}
          strokeWidth={stroke}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="transition-all duration-700 ease-out"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className={cn('font-bold text-slate-900 tabular-nums', fontSize)}>
          {Math.round(score)}
        </span>
        {showLabel && (
          <span className={cn('font-medium text-slate-500 mt-0.5', labelSize)}>
            {label || getScoreLabel(score)}
          </span>
        )}
      </div>
    </div>
  );
}

