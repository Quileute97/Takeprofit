export interface CourseLesson {
  number: number;
  slug: string;
  title: string;
  readMinutes: number;
  visualTheme: 'chart' | 'clock' | 'shield' | 'calc' | 'terminal' | 'risk' | 'plan';
  comingSoon?: boolean;
}

export interface CourseChapter {
  id: string;
  number: number;
  title: string;
  durationText: string;
  lessons: CourseLesson[];
}

export const FOREX_101_OUTCOMES = [
  'Understand global FX market microstructure, CFDs, and regulatory frameworks',
  'Calculate pips, lot sizes, margin requirements, and all-in execution costs accurately',
  'Place and manage orders with hard Stop Loss and Take Profit levels on MT5 & cTrader',
  'Audit Tier-1 broker licenses (FCA, ASIC, CySEC) directly on official regulator registries',
  'Size every position mathematically so a losing trade never costs more than 1% of equity',
  'Build a mechanical Trading Plan, log a trade journal, and transition safely to live capital',
];

export const FOREX_101_CHAPTERS: CourseChapter[] = [
  {
    id: 'chuong-1',
    number: 1,
    title: 'How the Global Forex Market Works',
    durationText: '~1 hr 30 min',
    lessons: [
      { number: 1, slug: 'what-is-forex', title: 'What Is Forex & Who Moves Currency Markets?', readMinutes: 47, visualTheme: 'chart' },
      { number: 2, slug: 'gold-xauusd-trading-hours', title: 'Global FX & Gold Trading Sessions (Asia, London, New York)', readMinutes: 16, visualTheme: 'clock' },
      { number: 3, slug: 'what-is-cfd-trading', title: 'Spot FX & CFDs: What You Actually Trade Through a Broker', readMinutes: 15, visualTheme: 'terminal' },
      { number: 4, slug: 'forex-trading-regulation-and-legality', title: 'Global Retail FX Regulation & Risk Realities', readMinutes: 9, visualTheme: 'shield' },
    ],
  },
  {
    id: 'chuong-2',
    number: 2,
    title: 'Currency Pairs, Quotes, Pips & Lot Sizing',
    durationText: '~50 min',
    lessons: [
      { number: 5, slug: 'forex-currency-pairs-explained', title: 'Major Currency Pairs: Base vs. Quote Currency', readMinutes: 15, visualTheme: 'chart' },
      { number: 6, slug: 'bid-ask-spread-explained', title: 'Bid Price, Ask Price & Order Execution', readMinutes: 8, visualTheme: 'calc' },
      { number: 7, slug: 'long-and-short-positions-explained', title: 'Going Long vs. Going Short in Two-Way Markets', readMinutes: 10, visualTheme: 'chart' },
      { number: 8, slug: 'what-is-pip-and-point', title: 'Pips, Pipettes (Points) & Dollar Value Calculation', readMinutes: 7, visualTheme: 'calc' },
      { number: 9, slug: 'what-is-forex-lot-size', title: 'Standard, Mini & Micro Lots Explained', readMinutes: 8, visualTheme: 'calc' },
    ],
  },
  {
    id: 'chuong-3',
    number: 3,
    title: 'Leverage & Margin Mechanics',
    durationText: '~45 min',
    lessons: [
      { number: 10, slug: 'what-is-forex-leverage', title: 'How Leverage Actually Works (And Why It Doesn’t Change Pip Value)', readMinutes: 9, visualTheme: 'risk' },
      { number: 11, slug: 'what-is-forex-margin', title: 'Required Margin & Collateral Mechanics', readMinutes: 16, visualTheme: 'calc' },
      { number: 12, slug: 'margin-trading-glossary', title: 'Balance, Floating Equity, Free Margin & Margin Level %', readMinutes: 12, visualTheme: 'terminal' },
      { number: 13, slug: 'what-is-stop-out-level', title: 'Margin Call vs. Automatic Stop Out Levels', readMinutes: 7, visualTheme: 'risk' },
    ],
  },
  {
    id: 'chuong-4',
    number: 4,
    title: 'All-In Trading Costs',
    durationText: '~50 min',
    lessons: [
      { number: 14, slug: 'what-is-forex-spread', title: 'Fixed vs. Raw Variable Spreads Explained', readMinutes: 12, visualTheme: 'calc' },
      { number: 15, slug: 'forex-commission-vs-spread', title: 'Raw ECN Round-Turn Commissions', readMinutes: 12, visualTheme: 'calc' },
      { number: 16, slug: 'what-is-forex-swap-rollover', title: 'Overnight Rollover (Swap Rates) & Triple-Swap Wednesdays', readMinutes: 14, visualTheme: 'clock' },
      { number: 17, slug: 'what-is-slippage-in-forex', title: 'Execution Slippage During News & Thin Liquidity', readMinutes: 9, visualTheme: 'risk' },
    ],
  },
  {
    id: 'chuong-5',
    number: 5,
    title: 'Trading Terminals & Order Types',
    durationText: '~1 hr 10 min',
    lessons: [
      { number: 18, slug: 'what-is-webtrader', title: 'WebTrader vs. Desktop MT5 & cTrader Setup', readMinutes: 16, visualTheme: 'terminal' },
      { number: 19, slug: 'what-is-demo-trading-account', title: 'Configuring a Realistic Demo Account Properly', readMinutes: 11, visualTheme: 'terminal' },
      { number: 20, slug: 'forex-order-types-explained', title: 'Market Execution vs. Pending Limit & Stop Orders', readMinutes: 8, visualTheme: 'chart' },
      { number: 21, slug: 'what-is-stop-loss-order', title: 'Structural Stop Loss Placement & Invalidation Points', readMinutes: 21, visualTheme: 'risk' },
      { number: 22, slug: 'what-is-take-profit-order', title: 'Take Profit Targets & Asymmetric Scaling', readMinutes: 11, visualTheme: 'plan' },
    ],
  },
  {
    id: 'chuong-6',
    number: 6,
    title: 'Macro Fundamentals & Technical Structure',
    durationText: '~1 hr 35 min',
    lessons: [
      { number: 23, slug: 'economic-calendar-trading-guide', title: 'Reading the Economic Calendar: Actual vs. Consensus Forecast', readMinutes: 14, visualTheme: 'clock' },
      { number: 24, slug: 'what-is-cpi-inflation-trading', title: 'How US CPI, Fed Rates & Bond Yields Drive FX & Gold', readMinutes: 13, visualTheme: 'chart' },
      { number: 25, slug: 'what-is-bos-and-choch', title: 'Market Structure, BOS & CHoCH in Smart Money Concepts', readMinutes: 15, visualTheme: 'chart' },
      { number: 26, slug: 'supply-and-demand-zones-guide', title: 'Institutional Supply & Demand Imbalance Zones', readMinutes: 16, visualTheme: 'chart' },
      { number: 27, slug: 'what-is-breakout-trading', title: 'True Volatility Breakouts vs. Bull & Bear Traps', readMinutes: 12, visualTheme: 'chart' },
      { number: 28, slug: 'what-is-divergence-trading', title: 'RSI & MACD Regular vs. Hidden Momentum Divergence', readMinutes: 11, visualTheme: 'chart' },
    ],
  },
  {
    id: 'chuong-7',
    number: 7,
    title: 'Broker Due Diligence & Fund Safety',
    durationText: '~45 min',
    lessons: [
      { number: 29, slug: 'top-fca-forex-brokers-uk', title: 'How to Verify FCA, ASIC & CySEC Licenses at the Source', readMinutes: 15, visualTheme: 'shield' },
      { number: 30, slug: 'how-to-spot-scam-forex-brokers', title: '7 Red Flags of Unregulated Clone & Scam Brokers', readMinutes: 14, visualTheme: 'shield' },
      { number: 31, slug: 'safe-forex-deposit-withdrawal-guide', title: 'Safe First-Party Deposits, Withdrawals & 2FA Security', readMinutes: 11, visualTheme: 'shield' },
    ],
  },
  {
    id: 'chuong-8',
    number: 8,
    title: 'Position Sizing & Trading Psychology',
    durationText: '~1 hr 05 min',
    lessons: [
      { number: 32, slug: 'prop-firm-risk-management', title: 'The 1% Risk Rule & Prop-Firm Daily Drawdown Limits', readMinutes: 15, visualTheme: 'risk' },
      { number: 33, slug: 'risk-reward-ratio-guide', title: 'Risk-to-Reward Ratios & Mathematical Expectancy', readMinutes: 12, visualTheme: 'calc' },
      { number: 34, slug: 'loss-aversion-trading-psychology', title: 'Overcoming Loss Aversion & Revenge Trading', readMinutes: 11, visualTheme: 'plan' },
      { number: 35, slug: 'why-daily-profit-targets-fail', title: 'Why Daily Dollar Quotas Destroy Trading Discipline', readMinutes: 10, visualTheme: 'plan' },
    ],
  },
  {
    id: 'chuong-9',
    number: 9,
    title: 'Trading Plan, Backtesting & Going Live',
    durationText: '~55 min',
    lessons: [
      { number: 36, slug: 'trading-plan-guide', title: 'Writing Your Complete 7-Part Mechanical Trading Plan', readMinutes: 14, visualTheme: 'plan' },
      { number: 37, slug: 'what-is-backtesting', title: 'Backtesting 100 Trades Properly Without Look-Ahead Bias', readMinutes: 15, visualTheme: 'chart' },
      { number: 38, slug: 'trading-journal-guide', title: 'Journaling & Auditing Performance Every 30 Trades', readMinutes: 12, visualTheme: 'plan' },
      { number: 39, slug: 'when-to-switch-demo-to-live-account', title: '5-Point Readiness Checklist Before Funding a Live Account', readMinutes: 10, visualTheme: 'shield', comingSoon: true },
    ],
  },
];

export const FOREX_101_QUIZ = [
  {
    id: 'q1',
    question: 'On a $1,000 account, you risk exactly 1% on a EUR/USD setup requiring a 25-pip Stop Loss. What is the correct position size?',
    options: [
      '0.40 lot',
      '0.04 lot',
      '0.10 lot',
      '1.00 lot',
    ],
    correctIndex: 1,
    explanation: '1% of $1,000 = $10 risk budget. On EUR/USD, 0.01 micro lot equals $0.10 per pip (so 25 pips = $2.50). To risk exactly $10 across 25 pips, position size = ($10 ÷ $2.50) × 0.01 = 0.04 lot.',
  },
  {
    id: 'q2',
    question: 'Selecting higher account leverage (such as 1:500 instead of 1:100) directly changes which account variable?',
    options: [
      'Increases the dollar value of 1 pip for the same lot size',
      'Reduces the required initial Margin locked to open the same lot size',
      'Automatically increases your strategy win rate',
      'Reduces the broker’s bid-ask spread',
    ],
    correctIndex: 1,
    explanation: 'Leverage only reduces required initial margin collateral. Dollar value per pip depends strictly on the Lot Size you execute, never on your account leverage setting.',
  },
  {
    id: 'q3',
    question: 'What is the most reliable way to verify whether a Forex broker holds a genuine Tier-1 license?',
    options: [
      'Trusting a certificate screenshot posted on social media ads',
      'Searching the license/FRN number directly on the official FCA, ASIC, or CySEC registry and matching the approved domain',
      'Choosing whichever broker promises a 200% deposit bonus with "guaranteed profits"',
      'Asking a cold-calling account manager on Telegram',
    ],
    correctIndex: 1,
    explanation: 'Certificate images are trivial to forge. Always verify the Firm Reference Number directly on register.fca.org.uk, ASIC Connect, or CySEC and confirm the exact approved website domain matches.',
  },
];

export const FOREX_101_FAQS = [
  {
    q: 'Is the Forex 101 course on TAKEPROFIT (takeprofit.cloud) completely free?',
    a: '100% free with no paywalls or mandatory sign-ups. Your lesson completion progress is saved automatically in your local browser storage.',
  },
  {
    q: 'Can I take this course with zero prior finance or coding background?',
    a: 'Yes. Every concept — from Pips, Lots, and Margin Level to Sovereign Rate Spreads — is taught step by step with concrete numerical examples.',
  },
  {
    q: 'How soon should I fund a live trading account after finishing the chapters?',
    a: 'Never rush straight from reading theory into large live risk. Complete all 9 chapters, execute at least 50–100 logged Demo trades following one written Trading Plan, and start live only with risk capital you can afford to lose.',
  },
];
