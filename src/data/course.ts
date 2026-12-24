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
      { number: 1, slug: 'forex-la-gi', title: 'What Is Forex & Who Moves Currency Markets?', readMinutes: 47, visualTheme: 'chart' },
      { number: 2, slug: 'gio-giao-dich-vang', title: 'Global FX & Gold Trading Sessions (Asia, London, New York)', readMinutes: 16, visualTheme: 'clock' },
      { number: 3, slug: 'cfd-la-gi', title: 'Spot FX & CFDs: What You Actually Trade Through a Broker', readMinutes: 15, visualTheme: 'terminal' },
      { number: 4, slug: 'forex-co-hop-phap-o-viet-nam-khong', title: 'Global Retail FX Regulation & Risk Realities', readMinutes: 9, visualTheme: 'shield' },
    ],
  },
  {
    id: 'chuong-2',
    number: 2,
    title: 'Currency Pairs, Quotes, Pips & Lot Sizing',
    durationText: '~50 min',
    lessons: [
      { number: 5, slug: 'cap-tien-te-trong-forex-la-gi', title: 'Major Currency Pairs: Base vs. Quote Currency', readMinutes: 15, visualTheme: 'chart' },
      { number: 6, slug: 'bid-ask-la-gi', title: 'Bid Price, Ask Price & Order Execution', readMinutes: 8, visualTheme: 'calc' },
      { number: 7, slug: 'long-short-la-gi', title: 'Going Long vs. Going Short in Two-Way Markets', readMinutes: 10, visualTheme: 'chart' },
      { number: 8, slug: 'pip-va-point-la-gi', title: 'Pips, Pipettes (Points) & Dollar Value Calculation', readMinutes: 7, visualTheme: 'calc' },
      { number: 9, slug: 'lot-la-gi', title: 'Standard, Mini & Micro Lots Explained', readMinutes: 8, visualTheme: 'calc' },
    ],
  },
  {
    id: 'chuong-3',
    number: 3,
    title: 'Leverage & Margin Mechanics',
    durationText: '~45 min',
    lessons: [
      { number: 10, slug: 'don-bay-la-gi', title: 'How Leverage Actually Works (And Why It Doesn’t Change Pip Value)', readMinutes: 9, visualTheme: 'risk' },
      { number: 11, slug: 'margin-forex-la-gi', title: 'Required Margin & Collateral Mechanics', readMinutes: 16, visualTheme: 'calc' },
      { number: 12, slug: 'thuat-ngu-trong-giao-dich-ky-quy', title: 'Balance, Floating Equity, Free Margin & Margin Level %', readMinutes: 12, visualTheme: 'terminal' },
      { number: 13, slug: 'stop-out-la-gi', title: 'Margin Call vs. Automatic Stop Out Levels', readMinutes: 7, visualTheme: 'risk' },
    ],
  },
  {
    id: 'chuong-4',
    number: 4,
    title: 'All-In Trading Costs',
    durationText: '~50 min',
    lessons: [
      { number: 14, slug: 'spread-la-gi', title: 'Fixed vs. Raw Variable Spreads Explained', readMinutes: 12, visualTheme: 'calc' },
      { number: 15, slug: 'commission-la-gi', title: 'Raw ECN Round-Turn Commissions', readMinutes: 12, visualTheme: 'calc' },
      { number: 16, slug: 'swap-la-gi', title: 'Overnight Rollover (Swap Rates) & Triple-Swap Wednesdays', readMinutes: 14, visualTheme: 'clock' },
      { number: 17, slug: 'truot-gia-la-gi', title: 'Execution Slippage During News & Thin Liquidity', readMinutes: 9, visualTheme: 'risk' },
    ],
  },
  {
    id: 'chuong-5',
    number: 5,
    title: 'Trading Terminals & Order Types',
    durationText: '~1 hr 10 min',
    lessons: [
      { number: 18, slug: 'webtrader-la-gi', title: 'WebTrader vs. Desktop MT5 & cTrader Setup', readMinutes: 16, visualTheme: 'terminal' },
      { number: 19, slug: 'tai-khoan-demo-la-gi', title: 'Configuring a Realistic Demo Account Properly', readMinutes: 11, visualTheme: 'terminal' },
      { number: 20, slug: 'cac-loai-lenh-giao-dich', title: 'Market Execution vs. Pending Limit & Stop Orders', readMinutes: 8, visualTheme: 'chart' },
      { number: 21, slug: 'stop-loss-la-gi', title: 'Structural Stop Loss Placement & Invalidation Points', readMinutes: 21, visualTheme: 'risk' },
      { number: 22, slug: 'take-profit-la-gi', title: 'Take Profit Targets & Asymmetric Scaling', readMinutes: 11, visualTheme: 'plan' },
    ],
  },
  {
    id: 'chuong-6',
    number: 6,
    title: 'Macro Fundamentals & Technical Structure',
    durationText: '~1 hr 35 min',
    lessons: [
      { number: 23, slug: 'lich-kinh-te-la-gi', title: 'Reading the Economic Calendar: Actual vs. Consensus Forecast', readMinutes: 14, visualTheme: 'clock' },
      { number: 24, slug: 'cpi-la-gi', title: 'How US CPI, Fed Rates & Bond Yields Drive FX & Gold', readMinutes: 13, visualTheme: 'chart' },
      { number: 25, slug: 'bos-choch-la-gi', title: 'Market Structure, BOS & CHoCH in Smart Money Concepts', readMinutes: 15, visualTheme: 'chart' },
      { number: 26, slug: 'vung-cung-cau-la-gi', title: 'Institutional Supply & Demand Imbalance Zones', readMinutes: 16, visualTheme: 'chart' },
      { number: 27, slug: 'breakout-la-gi', title: 'True Volatility Breakouts vs. Bull & Bear Traps', readMinutes: 12, visualTheme: 'chart' },
      { number: 28, slug: 'phan-ky-la-gi', title: 'RSI & MACD Regular vs. Hidden Momentum Divergence', readMinutes: 11, visualTheme: 'chart' },
    ],
  },
  {
    id: 'chuong-7',
    number: 7,
    title: 'Broker Due Diligence & Fund Safety',
    durationText: '~45 min',
    lessons: [
      { number: 29, slug: 'top-san-forex-o-anh', title: 'How to Verify FCA, ASIC & CySEC Licenses at the Source', readMinutes: 15, visualTheme: 'shield' },
      { number: 30, slug: 'dau-hieu-san-forex-lua-dao', title: '7 Red Flags of Unregulated Clone & Scam Brokers', readMinutes: 14, visualTheme: 'shield' },
      { number: 31, slug: 'huong-dan-nap-rut-an-toan', title: 'Safe First-Party Deposits, Withdrawals & 2FA Security', readMinutes: 11, visualTheme: 'shield' },
    ],
  },
  {
    id: 'chuong-8',
    number: 8,
    title: 'Position Sizing & Trading Psychology',
    durationText: '~1 hr 05 min',
    lessons: [
      { number: 32, slug: 'quan-ly-von-khi-thi-quy', title: 'The 1% Risk Rule & Prop-Firm Daily Drawdown Limits', readMinutes: 15, visualTheme: 'risk' },
      { number: 33, slug: 'ty-le-risk-reward', title: 'Risk-to-Reward Ratios & Mathematical Expectancy', readMinutes: 12, visualTheme: 'calc' },
      { number: 34, slug: 'vi-sao-lai-100-thi-be-teo-ma-mat-100-thi-dau-the', title: 'Overcoming Loss Aversion & Revenge Trading', readMinutes: 11, visualTheme: 'plan' },
      { number: 35, slug: 'dep-dat-muc-tieu-theo-ngay-di', title: 'Why Daily Dollar Quotas Destroy Trading Discipline', readMinutes: 10, visualTheme: 'plan' },
    ],
  },
  {
    id: 'chuong-9',
    number: 9,
    title: 'Trading Plan, Backtesting & Going Live',
    durationText: '~55 min',
    lessons: [
      { number: 36, slug: 'ke-hoach-giao-dich', title: 'Writing Your Complete 7-Part Mechanical Trading Plan', readMinutes: 14, visualTheme: 'plan' },
      { number: 37, slug: 'backtest-la-gi', title: 'Backtesting 100 Trades Properly Without Look-Ahead Bias', readMinutes: 15, visualTheme: 'chart' },
      { number: 38, slug: 'nhat-ky-giao-dich', title: 'Journaling & Auditing Performance Every 30 Trades', readMinutes: 12, visualTheme: 'plan' },
      { number: 39, slug: 'khi-nao-len-tai-khoan-that', title: '5-Point Readiness Checklist Before Funding a Live Account', readMinutes: 10, visualTheme: 'shield', comingSoon: true },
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
