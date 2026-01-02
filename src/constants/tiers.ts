import type { StockTier } from '@/types';

export interface TierConfig {
  id: StockTier;
  name: string;
  minScore: number;
  maxScore: number;
  description: string;
  recommendation: string;
  color: string;
  bgColor: string;
  textColor: string;
}

export const TIERS: Record<StockTier, TierConfig> = {
  legendary: {
    id: 'legendary',
    name: 'Strong Buy',
    minScore: 90,
    maxScore: 100,
    description: 'Exceptional across all metrics',
    recommendation: 'High conviction opportunity with strong fundamentals, attractive valuation, and positive momentum.',
    color: '#f59e0b',
    bgColor: 'bg-amber-50',
    textColor: 'text-amber-700',
  },
  epic: {
    id: 'epic',
    name: 'Buy',
    minScore: 80,
    maxScore: 89,
    description: 'Strong performer with minor weaknesses',
    recommendation: 'Quality company with solid metrics. Consider on pullbacks.',
    color: '#8b5cf6',
    bgColor: 'bg-violet-50',
    textColor: 'text-violet-700',
  },
  rare: {
    id: 'rare',
    name: 'Hold',
    minScore: 70,
    maxScore: 79,
    description: 'Solid company with good potential',
    recommendation: 'Decent fundamentals but not compelling at current levels. Watch for improvement.',
    color: '#3b82f6',
    bgColor: 'bg-blue-50',
    textColor: 'text-blue-700',
  },
  common: {
    id: 'common',
    name: 'Neutral',
    minScore: 60,
    maxScore: 69,
    description: 'Average performance, proceed with caution',
    recommendation: 'Mixed signals. Requires deeper analysis before taking a position.',
    color: '#6b7280',
    bgColor: 'bg-gray-50',
    textColor: 'text-gray-700',
  },
  training: {
    id: 'training',
    name: 'Avoid',
    minScore: 0,
    maxScore: 59,
    description: 'Risky or underperforming',
    recommendation: 'Weak fundamentals or overvalued. Consider alternatives.',
    color: '#ef4444',
    bgColor: 'bg-red-50',
    textColor: 'text-red-700',
  },
};

export const TIER_SORT_ORDER: Record<StockTier, number> = {
  legendary: 0,
  epic: 1,
  rare: 2,
  common: 3,
  training: 4,
};

export function getTierFromScore(score: number): StockTier {
  if (score >= 90) return 'legendary';
  if (score >= 80) return 'epic';
  if (score >= 70) return 'rare';
  if (score >= 60) return 'common';
  return 'training';
}

export function getTierConfig(tier: StockTier): TierConfig {
  return TIERS[tier];
}

export function getScoreLabel(score: number): string {
  if (score >= 90) return 'Strong Buy';
  if (score >= 80) return 'Buy';
  if (score >= 70) return 'Hold';
  if (score >= 60) return 'Neutral';
  return 'Avoid';
}

