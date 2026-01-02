import Link from 'next/link';
import Image from 'next/image';
import {
  TrendingUp,
  BarChart3,
  Target,
  Shield,
  ArrowRight,
  Activity,
  DollarSign,
  Globe,
  CheckCircle2,
  Eye,
  Brain,
  Lock,
  Zap,
  Database,
  Users,
  XCircle
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';

const PILLARS = [
  {
    icon: Activity,
    title: 'Fundamentals',
    weight: '50%',
    description: 'Revenue growth, profit margins, ROE, debt levels. Is this company actually making money and growing?',
    color: 'bg-blue-500',
    metrics: ['Revenue Growth', 'Profit Margin', 'ROE', 'Current Ratio', 'Debt/Equity'],
  },
  {
    icon: DollarSign,
    title: 'Valuation',
    weight: '20%',
    description: 'P/E, PEG, price-to-book. Are you paying a fair price, or buying into hype?',
    color: 'bg-emerald-500',
    metrics: ['P/E Ratio', 'Forward P/E', 'PEG Ratio', 'Price/Book', 'Price/Sales'],
  },
  {
    icon: TrendingUp,
    title: 'Momentum',
    weight: '20%',
    description: 'Moving averages, 52-week range. Is the market agreeing with the fundamentals?',
    color: 'bg-violet-500',
    metrics: ['50-Day MA', '200-Day MA', '52-Week Position', 'Volume Trend'],
  },
  {
    icon: Globe,
    title: 'Industry Position',
    weight: '10%',
    description: 'Market cap, beta, analyst ratings. How does it stack up against competitors?',
    color: 'bg-amber-500',
    metrics: ['Market Cap Rank', 'Beta', 'Analyst Consensus', 'Target Price'],
  },
];

const FEATURES = [
  {
    icon: Database,
    title: 'Real Data, No Opinions',
    description: 'Every score is calculated from actual financial metrics: revenue, margins, ratios. No subjective ratings or paid promotions.',
  },
  {
    icon: Eye,
    title: 'Complete Transparency',
    description: 'See exactly which metrics drive each score. Drill into the numbers yourself. Nothing hidden behind paywalls.',
  },
  {
    icon: Brain,
    title: 'Built for Understanding',
    description: 'Complex metrics broken down clearly. Know what P/E actually means and why it matters for YOUR decision.',
  },
  {
    icon: Zap,
    title: 'Instant Analysis',
    description: 'Get a comprehensive breakdown in seconds. The same analysis that used to take hours of research.',
  },
];

const ANTI_FEATURES = [
  { text: 'No "hot stock tips"', description: 'We show you data, not predictions' },
  { text: 'No guru worship', description: 'Trust your own analysis, not influencers' },
  { text: 'No FOMO tactics', description: 'Make decisions based on fundamentals' },
  { text: 'No hidden agendas', description: 'We don\'t sell the stocks we analyze' },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-slate-50">
      {/* Navigation */}
      <nav className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center">
            <Image
              src="/images/bullishIQ_logo.jpeg"
              alt="BullishIQ"
              width={180}
              height={50}
              className="h-12 w-auto"
              priority
            />
          </Link>
          <div className="flex items-center gap-3">
            <Link href="/dashboard">
              <Button variant="ghost">Dashboard</Button>
            </Link>
            <Link href="/dashboard">
              <Button>Get Started</Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 py-20">
          <div className="max-w-4xl mx-auto text-center">
            <span className="inline-block px-4 py-1.5 bg-slate-900 text-white text-sm font-medium rounded-full mb-6">
              Data-Driven Investing
            </span>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-slate-900 mb-6 leading-tight">
              Stop Guessing.<br />
              <span className="text-blue-600">Start Knowing.</span>
            </h1>
            <p className="text-lg md:text-xl text-slate-600 mb-4 leading-relaxed max-w-3xl mx-auto">
              Every metric that matters for investment decisions: revenue growth, P/E ratios, profit margins, momentum. 
              <strong className="text-slate-900"> Broken down so you actually understand what you're buying.</strong>
            </p>
            <p className="text-base text-slate-500 mb-8 max-w-2xl mx-auto">
              No gurus. No hot tips. No hype. Just real financial data, clearly explained, 
              so you can trust <em>your own judgment</em>.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link href="/dashboard">
                <Button size="lg" className="gap-2 px-8">
                  Analyze Any Stock Free
                  <ArrowRight size={18} />
                </Button>
              </Link>
              <Link href="#how-it-works">
                <Button variant="outline" size="lg">
                  See How It Works
                </Button>
              </Link>
            </div>
          </div>

          {/* Score Preview */}
          <div className="mt-16 max-w-4xl mx-auto">
            <Card variant="elevated" className="p-8">
              <div className="text-center mb-6">
                <p className="text-sm font-medium text-slate-500 uppercase tracking-wide">Example Analysis</p>
              </div>
              <div className="flex flex-col md:flex-row items-center gap-8">
                <div className="flex-shrink-0 text-center">
                  <div className="relative w-32 h-32 mx-auto">
                    <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                      <circle
                        cx="50"
                        cy="50"
                        r="45"
                        fill="none"
                        stroke="#e2e8f0"
                        strokeWidth="8"
                      />
                      <circle
                        cx="50"
                        cy="50"
                        r="45"
                        fill="none"
                        stroke="#22c55e"
                        strokeWidth="8"
                        strokeLinecap="round"
                        strokeDasharray={`${85 * 2.83} 283`}
                      />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                      <span className="text-3xl font-bold text-slate-900">85</span>
                      <span className="text-sm font-medium text-green-600">Buy</span>
                    </div>
                  </div>
                  <p className="mt-2 text-sm text-slate-500">Overall Score</p>
                </div>
                <div className="flex-1 space-y-3 w-full">
                  {PILLARS.map((pillar, i) => (
                    <div key={pillar.title} className="flex items-center gap-4">
                      <span className="text-sm font-medium text-slate-600 w-32">{pillar.title}</span>
                      <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full ${pillar.color}`}
                          style={{ width: `${[88, 72, 90, 78][i]}%` }}
                        />
                      </div>
                      <span className="text-sm font-semibold text-slate-900 w-8 tabular-nums">
                        {[88, 72, 90, 78][i]}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
              <p className="text-center text-sm text-slate-500 mt-6">
                Each pillar is calculated from 4-6 real financial metrics. Click into any stock to see the full breakdown.
              </p>
            </Card>
          </div>
        </div>
      </section>

      {/* Anti-Features Section */}
      <section className="py-16 bg-slate-900">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {ANTI_FEATURES.map((item) => (
              <div key={item.text} className="text-center px-4">
                <div className="flex items-center justify-center gap-2 mb-3">
                  <XCircle className="w-6 h-6 text-red-500" />
                  <span className="text-xl font-bold text-white">{item.text}</span>
                </div>
                <p className="text-base text-slate-300">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pillars Section */}
      <section id="how-it-works" className="py-20">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-slate-900 mb-4">
              Every Metric That Matters, Organized
            </h2>
            <p className="text-lg text-slate-600 max-w-3xl mx-auto">
              We analyze <strong>20+ financial metrics</strong> across 4 categories. Each one is weighted based on how much it actually 
              predicts stock performance. Not guesswork, but proven fundamentals.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            {PILLARS.map((pillar) => (
              <Card key={pillar.title} className="h-full">
                <div className="flex items-start gap-4">
                  <div className={`w-12 h-12 ${pillar.color} rounded-xl flex items-center justify-center flex-shrink-0`}>
                    <pillar.icon className="w-6 h-6 text-white" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <h3 className="text-lg font-semibold text-slate-900">{pillar.title}</h3>
                      <span className="text-xs font-medium text-white bg-slate-700 px-2 py-0.5 rounded">
                        {pillar.weight}
                      </span>
                    </div>
                    <p className="text-sm text-slate-600 mb-3">{pillar.description}</p>
                    <div className="flex flex-wrap gap-2">
                      {pillar.metrics.map((metric) => (
                        <span key={metric} className="text-xs bg-slate-100 text-slate-600 px-2 py-1 rounded">
                          {metric}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </div>

          <div className="mt-8 text-center">
            <p className="text-slate-500 text-sm">
              Fundamentals are weighted highest (50%) because long-term, profits drive stock prices. 
              But valuation and momentum matter too. A great company at a bad price is still a bad investment.
            </p>
          </div>
        </div>
      </section>

      {/* Why This Matters Section */}
      <section className="py-20 bg-white border-y border-slate-200">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-slate-900 mb-4">
              Your Money, Your Decision
            </h2>
            <p className="text-lg text-slate-600 max-w-2xl mx-auto">
              We give you the same data Wall Street uses, just presented in a way that makes sense.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
            {FEATURES.map((feature) => (
              <Card key={feature.title} className="text-center">
                <div className="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center mx-auto mb-4">
                  <feature.icon className="w-6 h-6 text-blue-600" />
                </div>
                <h3 className="font-semibold text-slate-900 mb-2">{feature.title}</h3>
                <p className="text-sm text-slate-600">{feature.description}</p>
              </Card>
            ))}
          </div>

          <div className="grid lg:grid-cols-2 gap-8 items-center">
            <div>
              <h3 className="text-2xl font-bold text-slate-900 mb-4">
                See Exactly What You're Buying
              </h3>
              <p className="text-slate-600 mb-6">
                Every stock page shows you the raw numbers behind the score. Revenue growing? You'll see by how much. 
                P/E ratio high? You'll see exactly where it stands.
              </p>
              <ul className="space-y-3">
                <li className="flex items-center gap-3 text-slate-700">
                  <CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0" />
                  <span>See all 4 pillar scores with detailed breakdowns</span>
                </li>
                <li className="flex items-center gap-3 text-slate-700">
                  <CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0" />
                  <span>Save stocks to your watchlist for easy comparison</span>
                </li>
                <li className="flex items-center gap-3 text-slate-700">
                  <CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0" />
                  <span>Use the screener to filter by score and sector</span>
                </li>
              </ul>
            </div>

            <Card variant="elevated" className="p-6">
              <div className="flex items-center gap-4 mb-6 pb-6 border-b border-slate-100">
                <div className="w-12 h-12 bg-green-600 rounded-xl flex items-center justify-center text-white font-bold text-lg">
                  N
                </div>
                <div>
                  <h3 className="font-bold text-slate-900">NVDA</h3>
                  <p className="text-sm text-slate-500">NVIDIA Corporation</p>
                </div>
                <div className="ml-auto text-right">
                  <p className="font-bold text-slate-900">Score: 85</p>
                  <p className="text-sm font-medium text-green-600">Buy</p>
                </div>
              </div>
              <p className="text-sm text-slate-600 mb-4 font-medium">Why this score?</p>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between items-center">
                  <span className="text-slate-600">Revenue Growth</span>
                  <span className="font-semibold text-green-600">+122% YoY</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-600">Profit Margin</span>
                  <span className="font-semibold text-green-600">55.8%</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-600">P/E Ratio</span>
                  <span className="font-semibold text-amber-600">65x (High)</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-600">vs 200-Day MA</span>
                  <span className="font-semibold text-green-600">+12% above</span>
                </div>
              </div>
              <div className="mt-4 pt-4 border-t border-slate-100">
                <p className="text-xs text-slate-500">
                  Strong fundamentals offset by premium valuation. Great company, but you're paying for the growth.
                </p>
              </div>
            </Card>
          </div>
        </div>
      </section>

      {/* Score Tiers Section */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-slate-900 mb-4">
              Score Interpretation
            </h2>
            <p className="text-lg text-slate-600 max-w-2xl mx-auto">
              Our scoring system provides clear guidance based on comprehensive analysis.
            </p>
          </div>

          <div className="grid md:grid-cols-5 gap-4 max-w-4xl mx-auto">
            {[
              { range: '90-100', label: 'Strong Buy', color: 'bg-amber-500', desc: 'Exceptional across all metrics' },
              { range: '80-89', label: 'Buy', color: 'bg-green-500', desc: 'Strong performer' },
              { range: '70-79', label: 'Hold', color: 'bg-blue-500', desc: 'Solid fundamentals' },
              { range: '60-69', label: 'Neutral', color: 'bg-slate-400', desc: 'Mixed signals' },
              { range: '0-59', label: 'Avoid', color: 'bg-red-500', desc: 'High risk' },
            ].map((tier) => (
              <Card key={tier.label} padding="sm" className="text-center">
                <div className={`w-full h-2 ${tier.color} rounded-full mb-3`} />
                <p className="text-xs text-slate-400 mb-1">{tier.range}</p>
                <p className="font-semibold text-slate-900">{tier.label}</p>
                <p className="text-xs text-slate-500 mt-1">{tier.desc}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-slate-900">
        <div className="max-w-3xl mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold text-white mb-4">
            Make Your Next Investment Decision With Confidence
          </h2>
          <p className="text-lg text-slate-300 mb-8">
            Search any stock. See the real metrics. Understand what you're buying.<br />
            <span className="text-slate-400">No signup required. No credit card. Just data.</span>
          </p>
          <Link href="/dashboard">
            <Button size="lg" className="gap-2 px-8">
              Start Analyzing Stocks
              <ArrowRight size={18} />
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 py-8">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <Link href="/">
              <Image
                src="/images/bullishIQ_logo.jpeg"
                alt="BullishIQ"
                width={150}
                height={42}
                className="h-10 w-auto"
              />
            </Link>
            <p className="text-sm text-slate-400">
              Data from multiple sources. For informational purposes only. Not financial advice.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
