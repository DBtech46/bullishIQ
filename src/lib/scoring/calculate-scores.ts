// Stock Scoring Calculator
// Converts real financial metrics into the 4-pillar scoring system
// Each pillar scored 0-100, weighted as: Fundamentals 50%, Valuation 20%, Momentum 20%, Industry 10%

import { FinancialMetrics } from '../api/yahoo-finance';

export interface StockScores {
  fundamentals: number;
  valuation: number;
  momentum: number;
  industry: number;
  total: number;
  tier: 'legendary' | 'epic' | 'rare' | 'common' | 'training';
}

export interface ScoreBreakdown {
  scores: StockScores;
  fundamentalsDetails: {
    revenueGrowth: { value: number | null; score: number; weight: number };
    profitMargin: { value: number | null; score: number; weight: number };
    roe: { value: number | null; score: number; weight: number };
    currentRatio: { value: number | null; score: number; weight: number };
    earningsGrowth: { value: number | null; score: number; weight: number };
  };
  valuationDetails: {
    peRatio: { value: number | null; score: number; weight: number };
    pegRatio: { value: number | null; score: number; weight: number };
    priceToBook: { value: number | null; score: number; weight: number };
    priceToSales: { value: number | null; score: number; weight: number };
  };
  momentumDetails: {
    priceVs50DMA: { value: number | null; score: number; weight: number };
    priceVs200DMA: { value: number | null; score: number; weight: number };
    fiftyTwoWeekPosition: { value: number | null; score: number; weight: number };
    recentChange: { value: number | null; score: number; weight: number };
  };
  industryDetails: {
    beta: { value: number | null; score: number; weight: number };
    marketCapRank: { value: number | null; score: number; weight: number };
    analystRating: { value: number | null; score: number; weight: number };
  };
}

function clamp(value: number, min: number = 0, max: number = 100): number {
  return Math.max(min, Math.min(max, value));
}

function mapToScore(
  value: number | null,
  lowBad: number,
  highGood: number,
  invert: boolean = false
): number {
  if (value === null || isNaN(value)) return 50;

  let normalized = (value - lowBad) / (highGood - lowBad);
  normalized = Math.max(0, Math.min(1, normalized));

  let score = normalized * 100;

  if (invert) {
    score = 100 - score;
  }

  return clamp(score);
}

function calculateFundamentalsScore(metrics: FinancialMetrics): {
  score: number;
  details: ScoreBreakdown['fundamentalsDetails'];
} {
  const revenueGrowthScore = mapToScore(metrics.revenueGrowth, -10, 30, false);
  const profitMarginScore = mapToScore(metrics.profitMargin, 0, 25, false);
  const roeScore = mapToScore(metrics.returnOnEquity, 0, 30, false);

  let currentRatioScore = 50;
  if (metrics.currentRatio !== null) {
    if (metrics.currentRatio >= 1.5 && metrics.currentRatio <= 2.5) {
      currentRatioScore = 100;
    } else if (metrics.currentRatio >= 1.0 && metrics.currentRatio < 1.5) {
      currentRatioScore = 70;
    } else if (metrics.currentRatio > 2.5 && metrics.currentRatio <= 3.5) {
      currentRatioScore = 75;
    } else if (metrics.currentRatio < 1.0) {
      currentRatioScore = 30;
    } else {
      currentRatioScore = 50;
    }
  }

  const earningsGrowthScore = mapToScore(metrics.earningsGrowth, -20, 40, false);

  const weights = {
    revenueGrowth: 0.25,
    profitMargin: 0.25,
    roe: 0.20,
    currentRatio: 0.15,
    earningsGrowth: 0.15,
  };

  const score = clamp(
    revenueGrowthScore * weights.revenueGrowth +
    profitMarginScore * weights.profitMargin +
    roeScore * weights.roe +
    currentRatioScore * weights.currentRatio +
    earningsGrowthScore * weights.earningsGrowth
  );

  return {
    score,
    details: {
      revenueGrowth: { value: metrics.revenueGrowth, score: revenueGrowthScore, weight: weights.revenueGrowth },
      profitMargin: { value: metrics.profitMargin, score: profitMarginScore, weight: weights.profitMargin },
      roe: { value: metrics.returnOnEquity, score: roeScore, weight: weights.roe },
      currentRatio: { value: metrics.currentRatio, score: currentRatioScore, weight: weights.currentRatio },
      earningsGrowth: { value: metrics.earningsGrowth, score: earningsGrowthScore, weight: weights.earningsGrowth },
    },
  };
}

function calculateValuationScore(metrics: FinancialMetrics): {
  score: number;
  details: ScoreBreakdown['valuationDetails'];
} {
  let peScore = 50;
  if (metrics.peRatio !== null) {
    if (metrics.peRatio < 0) {
      peScore = 20;
    } else if (metrics.peRatio <= 15) {
      peScore = 90;
    } else if (metrics.peRatio <= 25) {
      peScore = 70;
    } else if (metrics.peRatio <= 40) {
      peScore = 50;
    } else {
      peScore = 30;
    }
  }

  let pegScore = 50;
  if (metrics.pegRatio !== null) {
    if (metrics.pegRatio < 0) {
      pegScore = 20;
    } else if (metrics.pegRatio <= 0.5) {
      pegScore = 100;
    } else if (metrics.pegRatio <= 1.0) {
      pegScore = 85;
    } else if (metrics.pegRatio <= 1.5) {
      pegScore = 70;
    } else if (metrics.pegRatio <= 2.0) {
      pegScore = 50;
    } else if (metrics.pegRatio <= 3.0) {
      pegScore = 30;
    } else {
      pegScore = 15;
    }
  }

  let ptbScore = 50;
  if (metrics.priceToBook !== null) {
    if (metrics.priceToBook <= 1) {
      ptbScore = 100;
    } else if (metrics.priceToBook <= 3) {
      ptbScore = 75;
    } else if (metrics.priceToBook <= 6) {
      ptbScore = 50;
    } else if (metrics.priceToBook <= 10) {
      ptbScore = 30;
    } else {
      ptbScore = 15;
    }
  }

  let ptsScore = 50;
  if (metrics.priceToSales !== null) {
    if (metrics.priceToSales <= 1) {
      ptsScore = 100;
    } else if (metrics.priceToSales <= 3) {
      ptsScore = 80;
    } else if (metrics.priceToSales <= 6) {
      ptsScore = 60;
    } else if (metrics.priceToSales <= 10) {
      ptsScore = 40;
    } else {
      ptsScore = 20;
    }
  }

  const weights = {
    peRatio: 0.25,
    pegRatio: 0.40,
    priceToBook: 0.15,
    priceToSales: 0.20,
  };

  const score = clamp(
    peScore * weights.peRatio +
    pegScore * weights.pegRatio +
    ptbScore * weights.priceToBook +
    ptsScore * weights.priceToSales
  );

  return {
    score,
    details: {
      peRatio: { value: metrics.peRatio, score: peScore, weight: weights.peRatio },
      pegRatio: { value: metrics.pegRatio, score: pegScore, weight: weights.pegRatio },
      priceToBook: { value: metrics.priceToBook, score: ptbScore, weight: weights.priceToBook },
      priceToSales: { value: metrics.priceToSales, score: ptsScore, weight: weights.priceToSales },
    },
  };
}

function calculateMomentumScore(metrics: FinancialMetrics): {
  score: number;
  details: ScoreBreakdown['momentumDetails'];
} {
  let priceVs50DMAScore = 50;
  let priceVs50DMAValue: number | null = null;
  if (metrics.fiftyDayMA !== null && metrics.price > 0) {
    priceVs50DMAValue = ((metrics.price - metrics.fiftyDayMA) / metrics.fiftyDayMA) * 100;
    priceVs50DMAScore = mapToScore(priceVs50DMAValue, -15, 15, false);
  }

  let priceVs200DMAScore = 50;
  let priceVs200DMAValue: number | null = null;
  if (metrics.twoHundredDayMA !== null && metrics.price > 0) {
    priceVs200DMAValue = ((metrics.price - metrics.twoHundredDayMA) / metrics.twoHundredDayMA) * 100;
    priceVs200DMAScore = mapToScore(priceVs200DMAValue, -25, 25, false);
  }

  let fiftyTwoWeekScore = 50;
  let fiftyTwoWeekPosition: number | null = null;
  if (metrics.fiftyTwoWeekHigh > 0 && metrics.fiftyTwoWeekLow > 0) {
    const range = metrics.fiftyTwoWeekHigh - metrics.fiftyTwoWeekLow;
    if (range > 0) {
      fiftyTwoWeekPosition = ((metrics.price - metrics.fiftyTwoWeekLow) / range) * 100;
      if (fiftyTwoWeekPosition >= 80 && fiftyTwoWeekPosition <= 95) {
        fiftyTwoWeekScore = 90;
      } else if (fiftyTwoWeekPosition >= 60) {
        fiftyTwoWeekScore = 80;
      } else if (fiftyTwoWeekPosition >= 40) {
        fiftyTwoWeekScore = 60;
      } else if (fiftyTwoWeekPosition >= 20) {
        fiftyTwoWeekScore = 40;
      } else {
        fiftyTwoWeekScore = 25;
      }

      if (fiftyTwoWeekPosition > 95) {
        fiftyTwoWeekScore = 70;
      }
    }
  }

  let recentChangeScore = 50;
  if (metrics.changePercent !== null) {
    recentChangeScore = mapToScore(metrics.changePercent, -5, 5, false);
  }

  const weights = {
    priceVs50DMA: 0.30,
    priceVs200DMA: 0.30,
    fiftyTwoWeekPosition: 0.25,
    recentChange: 0.15,
  };

  const score = clamp(
    priceVs50DMAScore * weights.priceVs50DMA +
    priceVs200DMAScore * weights.priceVs200DMA +
    fiftyTwoWeekScore * weights.fiftyTwoWeekPosition +
    recentChangeScore * weights.recentChange
  );

  return {
    score,
    details: {
      priceVs50DMA: { value: priceVs50DMAValue, score: priceVs50DMAScore, weight: weights.priceVs50DMA },
      priceVs200DMA: { value: priceVs200DMAValue, score: priceVs200DMAScore, weight: weights.priceVs200DMA },
      fiftyTwoWeekPosition: { value: fiftyTwoWeekPosition, score: fiftyTwoWeekScore, weight: weights.fiftyTwoWeekPosition },
      recentChange: { value: metrics.changePercent, score: recentChangeScore, weight: weights.recentChange },
    },
  };
}

function calculateIndustryScore(metrics: FinancialMetrics): {
  score: number;
  details: ScoreBreakdown['industryDetails'];
} {
  let betaScore = 50;
  if (metrics.beta !== null) {
    if (metrics.beta >= 0.8 && metrics.beta <= 1.2) {
      betaScore = 90;
    } else if (metrics.beta >= 0.5 && metrics.beta <= 1.5) {
      betaScore = 70;
    } else if (metrics.beta >= 0 && metrics.beta <= 2.0) {
      betaScore = 50;
    } else if (metrics.beta < 0) {
      betaScore = 60;
    } else {
      betaScore = 30;
    }
  }

  let marketCapScore = 50;
  let marketCapRank: number | null = null;
  if (metrics.marketCap > 0) {
    const capInBillions = metrics.marketCap / 1_000_000_000;
    marketCapRank = capInBillions;

    if (capInBillions >= 200) {
      marketCapScore = 95;
    } else if (capInBillions >= 50) {
      marketCapScore = 85;
    } else if (capInBillions >= 10) {
      marketCapScore = 70;
    } else if (capInBillions >= 2) {
      marketCapScore = 55;
    } else {
      marketCapScore = 35;
    }
  }

  let analystScore = 50;
  if (metrics.recommendationMean !== null) {
    if (metrics.recommendationMean <= 1.5) {
      analystScore = 95;
    } else if (metrics.recommendationMean <= 2.0) {
      analystScore = 80;
    } else if (metrics.recommendationMean <= 2.5) {
      analystScore = 65;
    } else if (metrics.recommendationMean <= 3.0) {
      analystScore = 50;
    } else if (metrics.recommendationMean <= 3.5) {
      analystScore = 35;
    } else if (metrics.recommendationMean <= 4.0) {
      analystScore = 20;
    } else {
      analystScore = 10;
    }
  }

  const weights = {
    beta: 0.35,
    marketCap: 0.35,
    analystRating: 0.30,
  };

  const score = clamp(
    betaScore * weights.beta +
    marketCapScore * weights.marketCap +
    analystScore * weights.analystRating
  );

  return {
    score,
    details: {
      beta: { value: metrics.beta, score: betaScore, weight: weights.beta },
      marketCapRank: { value: marketCapRank, score: marketCapScore, weight: weights.marketCap },
      analystRating: { value: metrics.recommendationMean, score: analystScore, weight: weights.analystRating },
    },
  };
}

function getTier(totalScore: number): StockScores['tier'] {
  if (totalScore >= 90) return 'legendary';
  if (totalScore >= 80) return 'epic';
  if (totalScore >= 70) return 'rare';
  if (totalScore >= 60) return 'common';
  return 'training';
}

export function calculateStockScores(metrics: FinancialMetrics): ScoreBreakdown {
  const fundamentals = calculateFundamentalsScore(metrics);
  const valuation = calculateValuationScore(metrics);
  const momentum = calculateMomentumScore(metrics);
  const industry = calculateIndustryScore(metrics);

  // Weighted total: Fundamentals 50%, Valuation 20%, Momentum 20%, Industry 10%
  const total = clamp(
    fundamentals.score * 0.50 +
    valuation.score * 0.20 +
    momentum.score * 0.20 +
    industry.score * 0.10
  );

  const tier = getTier(total);

  return {
    scores: {
      fundamentals: Math.round(fundamentals.score),
      valuation: Math.round(valuation.score),
      momentum: Math.round(momentum.score),
      industry: Math.round(industry.score),
      total: Math.round(total),
      tier,
    },
    fundamentalsDetails: fundamentals.details,
    valuationDetails: valuation.details,
    momentumDetails: momentum.details,
    industryDetails: industry.details,
  };
}

export function getQuickScores(metrics: FinancialMetrics): StockScores {
  return calculateStockScores(metrics).scores;
}

