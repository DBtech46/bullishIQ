'use client';

import { Card, CardHeader, CardTitle } from '@/components/ui/Card';
import { ScoreBar } from '@/components/ui/ScoreBar';
import { StockScores } from '@/lib/scoring/calculate-scores';
import { Activity, DollarSign, TrendingUp, Globe } from 'lucide-react';

interface PillarScoresProps {
  scores: StockScores;
  showDetails?: boolean;
}

const PILLAR_CONFIG = [
  {
    key: 'fundamentals' as const,
    label: 'Fundamentals',
    description: 'Revenue growth, profitability, and financial health',
    weight: '50%',
    icon: Activity,
  },
  {
    key: 'valuation' as const,
    label: 'Valuation',
    description: 'P/E ratio, PEG, and price-to-book metrics',
    weight: '20%',
    icon: DollarSign,
  },
  {
    key: 'momentum' as const,
    label: 'Momentum',
    description: 'Price trends vs moving averages and 52-week range',
    weight: '20%',
    icon: TrendingUp,
  },
  {
    key: 'industry' as const,
    label: 'Industry Position',
    description: 'Market cap, beta, and analyst ratings',
    weight: '10%',
    icon: Globe,
  },
];

export function PillarScores({ scores, showDetails = true }: PillarScoresProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>4-Pillar Analysis</CardTitle>
        <p className="text-xs text-slate-500 mt-1">
          Every factor visible. No secret sauce — just organized facts to help you make your own decisions.
        </p>
      </CardHeader>
      <div className="space-y-5">
        {PILLAR_CONFIG.map(pillar => {
          const score = scores[pillar.key];
          const Icon = pillar.icon;

          return (
            <div key={pillar.key}>
              <div className="flex items-center gap-3 mb-2">
                <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center">
                  <Icon size={18} className="text-slate-600" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-slate-900">{pillar.label}</span>
                    <span className="text-xs text-slate-400">{pillar.weight} weight</span>
                  </div>
                </div>
              </div>
              <ScoreBar score={score} size="md" showValue />
              {showDetails && (
                <p className="text-xs text-slate-500 mt-1.5 ml-11">{pillar.description}</p>
              )}
            </div>
          );
        })}
      </div>
    </Card>
  );
}

