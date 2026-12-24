export interface CategoryMeta {
  slug: string;
  name: string;
  shortDesc: string;
  longDesc: string;
  badgeCount: string;
  tagLabel: string;
}

export interface ArticleSection {
  id: string;
  number?: string;
  heading: string;
  paragraphs: string[];
  bullets?: string[];
  callout?: {
    title: string;
    text: string;
  };
  table?: {
    headers: string[];
    rows: string[][];
  };
}

export interface Article {
  slug: string;
  title: string;
  excerpt: string;
  categorySlug: string;
  categoryName: string;
  date: string;
  readMinutes: number;
  author: string;
  authorRole: string;
  sourcesCount: number;
  sponsored?: boolean;
  starterOrder?: number;
  visualType:
    | 'backtest'
    | 'smc'
    | 'breakout'
    | 'ea'
    | 'gold'
    | 'plan'
    | 'journal'
    | 'divergence'
    | 'propfirm'
    | 'liquidity'
    | 'demo'
    | 'supply'
    | 'psychology'
    | 'regulator'
    | 'macro'
    | 'stock'
    | 'legend';
  sections: ArticleSection[];
  faqs?: { q: string; a: string }[];
  sources?: { title: string; org: string; url: string }[];
}

export const CATEGORIES: Record<string, CategoryMeta> = {
  'kien-thuc-forex': {
    slug: 'kien-thuc-forex',
    name: 'Forex Trading Academy',
    shortDesc: 'Technical structure, candlestick action, indicators & risk management.',
    longDesc:
      'In-depth institutional and retail Forex trading guides: from Price Action and Smart Money Concepts (SMC) to RSI/MACD momentum divergence, rigorous strategy backtesting, and live capital preservation.',
    badgeCount: '117 articles',
    tagLabel: 'Core Strategy',
  },
  'kien-thuc-chung-khoan': {
    slug: 'kien-thuc-chung-khoan',
    name: 'Equities & Stock Investing',
    shortDesc: 'Stocks, fundamental valuation ratios & long-term portfolio building.',
    longDesc:
      'Comprehensive equity investing research: corporate ownership, P/E, ROE, EPS, ROCE, Beta volatility analysis, order-book mechanics, and 15-minute financial statement auditing.',
    badgeCount: '101 articles',
    tagLabel: 'Equities',
  },
  'khoa-hoc-forex-cho-nguoi-moi-bat-dau': {
    slug: 'khoa-hoc-forex-cho-nguoi-moi-bat-dau',
    name: 'Forex 101 for Beginners',
    shortDesc: 'Structured step-by-step curriculum from zero.',
    longDesc:
      'Foundational lessons helping new traders master Pips, Lots, Spreads, Leverage, Margin, Economic Calendar releases, and safe order execution on MT5, cTrader, and WebTrader.',
    badgeCount: '94 articles',
    tagLabel: 'Beginners',
  },
  'danh-gia-chi-tiet-cac-san-forex': {
    slug: 'danh-gia-chi-tiet-cac-san-forex',
    name: 'Verified Broker Reviews',
    shortDesc: 'Regulation checks, execution fees, spreads & funding audits.',
    longDesc:
      'Objective due diligence on global Forex brokers and Tier-1 financial regulators (UK FCA, Australia ASIC, Cyprus CySEC, US NFA/CFTC, Japan JFSA) so you can verify licenses directly at the source.',
    badgeCount: '58 articles',
    tagLabel: 'Broker Audits',
  },
  'bai-viet': {
    slug: 'bai-viet',
    name: 'Trading Psychology & Insights',
    shortDesc: 'Mindset, prop-firm risk frameworks & real market lessons.',
    longDesc:
      'Real stories behind the candlesticks: overcoming loss aversion, navigating prop-firm drawdown limits, avoiding costly execution traps, and building a sustainable trading career.',
    badgeCount: '64 articles',
    tagLabel: 'Insights',
  },
  'huong-dan-mo-tai-khoan-forex': {
    slug: 'huong-dan-mo-tai-khoan-forex',
    name: 'Account Setup & KYC Guides',
    shortDesc: 'Registration, KYC verification, 2FA security & safe withdrawals.',
    longDesc:
      'Step-by-step onboarding guides for opening regulated trading accounts, passing Proof of Identity & Proof of Address (KYC) on the first submission, and securing funds with 2FA.',
    badgeCount: '32 articles',
    tagLabel: 'Onboarding',
  },
  'ngoi-den-huyen-thoai': {
    slug: 'ngoi-den-huyen-thoai',
    name: 'Wall Street & Macro Legends',
    shortDesc: 'Profiles of legendary macro hedge fund & quantitative traders.',
    longDesc:
      'Timeless risk frameworks and asymmetric trading philosophies from market legends: Paul Tudor Jones, George Soros, Stanley Druckenmiller, Jesse Livermore, Ed Seykota, and Mark Minervini.',
    badgeCount: '24 articles',
    tagLabel: 'Legends',
  },
  'tong-hop-khuyen-mai-forex': {
    slug: 'tong-hop-khuyen-mai-forex',
    name: 'Broker Promotions & Bonuses',
    shortDesc: 'Deposit credits, fee rebates & swap-free programs explained.',
    longDesc:
      'Detailed breakdowns of broker deposit bonuses, swap-free accounts, and critical drawdown terms you must verify before accepting trading credits.',
    badgeCount: '12 articles',
    tagLabel: 'Promotions',
  },
  'tong-hop-cuoc-thi-forex': {
    slug: 'tong-hop-cuoc-thi-forex',
    name: 'Trading Competitions',
    shortDesc: 'Global Demo & Live trading tournaments.',
    longDesc:
      'Schedules, ranking rules, and drawdown control strategies for international Demo and Live trading competitions.',
    badgeCount: '9 articles',
    tagLabel: 'Events',
  },
  'tin-doi-tac': {
    slug: 'tin-doi-tac',
    name: 'Broker Platform Updates',
    shortDesc: 'Product releases & execution upgrades from global brokers.',
    longDesc:
      'Official platform announcements, multi-asset product updates, and account infrastructure briefings.',
    badgeCount: '15 articles',
    tagLabel: 'Platform News',
  },
};

export const ARTICLES: Article[] = [
  {
    slug: 'backtest-la-gi',
    title: 'What Is Backtesting? How to Backtest a Forex Strategy Properly',
    excerpt:
      'Backtesting evaluates a trading strategy on historical price data. Learn manual chart testing, TradingView Bar Replay, MT5 Strategy Tester, and the key statistical traps to avoid.',
    categorySlug: 'kien-thuc-forex',
    categoryName: 'Forex Trading Academy',
    date: 'Oct 16, 2026',
    readMinutes: 10,
    author: 'TAKEPROFIT',
    authorRole: 'Quantitative Research Desk',
    sourcesCount: 6,
    starterOrder: 1,
    visualType: 'backtest',
    sections: [
      {
        id: '1-backtest-la-gi',
        number: '01',
        heading: '1. What Is Backtesting & How Does It Differ from Forward Testing?',
        paragraphs: [
          'Backtesting is the process of applying a strict, rule-based trading strategy to historical market data to measure its empirical Win Rate, Average Risk-to-Reward (R-multiple), Profit Factor, and Maximum Drawdown before risking real capital.',
          'Rigorous backtesting quickly eliminates negative-expectancy ideas. However, historical results never guarantee future performance if your test suffers from Look-Ahead Bias (peeking at future candles) or ignores realistic Spread, Commission, and Slippage costs.',
        ],
        table: {
          headers: ['Backtesting Method', 'Best Suited For', 'Key Advantages', 'Main Limitations'],
          rows: [
            ['Manual Static Charting', 'Basic Price Action & candle patterns', 'Free, zero software setup required', 'High risk of look-ahead bias from visible future bars'],
            ['TradingView Bar Replay', 'SMC, Supply/Demand & multi-timeframe setups', 'Hides future price action completely candle-by-candle', 'Requires manual trade logging in a spreadsheet'],
            ['MT5 / cTrader Automate Tester', 'Algorithmic cBots, EAs & quantitative rules', 'Processes thousands of real ticks in minutes with full metrics', 'Prone to parameter curve-fitting (over-optimization)'],
          ],
        },
      },
      {
        id: '2-chuan-bi-truoc-khi-backtest',
        number: '02',
        heading: '2. Define Mechanical, Unambiguous Rules Before Testing',
        paragraphs: [
          'Write your rules down clearly enough that another trader executing them would produce the exact same trades. Vague rules such as "buy when a rejection wick looks clean" cannot be backtested because subjective judgment shifts from trade to trade.',
        ],
        bullets: [
          'Trend Filter: Only look for Long setups when H4 price closes decisively above the 200 EMA.',
          'Point of Interest (POI): Wait for price to pull back into an unmitigated (fresh) H4 Demand Zone.',
          'Entry Trigger: Enter only when the H1 chart prints a Bullish Engulfing candle or bullish CHoCH inside the Demand Zone.',
          'Fixed Risk Protocol: Place Stop Loss 5 pips below the Demand Zone low; fixed Take Profit at +2.0R; risk exactly 1% per trade.',
        ],
      },
      {
        id: '3-cach-backtest-tradingview',
        number: '03',
        heading: '3. Step-by-Step Backtesting with TradingView Bar Replay',
        paragraphs: [
          'Activate Bar Replay on TradingView and rewind the chart 12 to 24 months back. Step forward candle by candle so market structure unfolds exactly as it would in live trading.',
          'Whenever all four checklist rules align, place the Long/Short Position drawing tool with exact Entry, Stop Loss, and Take Profit levels before advancing the next bar. Record timestamp, pair, R-multiple outcome (+2R or -1R), and a screenshot URL in your journal.',
        ],
        callout: {
          title: 'Minimum Statistical Sample Size',
          text: 'A statistically meaningful backtest requires at least 100 consecutive trades spanning both strong trending regimes and choppy consolidation phases.',
        },
      },
      {
        id: '4-doc-ket-qua-va-bay-can-tranh',
        number: '04',
        heading: '4. Evaluating Performance Metrics & Avoiding 3 Classic Traps',
        paragraphs: [
          'Never judge a system by Win Rate alone. A 40% Win Rate system with a 2.5R average winner generates strong positive mathematical expectancy: (0.40 × 2.5R) − (0.60 × 1.0R) = +0.40R per trade.',
        ],
        bullets: [
          'Profit Factor (Gross Profit ÷ Gross Loss): Aim for 1.40 or higher net of realistic ECN spreads and commissions.',
          'Maximum Drawdown & Losing Streaks: Knowing your worst historical streak (e.g., 7 consecutive losses = -7%) prepares you psychologically for live drawdowns.',
          'Avoid Curve-Fitting: Never tweak RSI from 14 to 17 just to dodge two historical losses — over-fitted parameters break down immediately out-of-sample.',
        ],
      },
    ],
    faqs: [
      {
        q: 'How many trades are needed for a reliable backtest?',
        a: 'At least 100 trades on the same instrument and timeframe. Below 30 trades, variance and random luck dominate the sample.',
      },
      {
        q: 'Can I trade a full live account immediately after a profitable backtest?',
        a: 'Not immediately. Run a Forward Test on a Demo or small live account for 30–50 real-time trades first to validate execution latency, live spreads, and your emotional discipline.',
      },
    ],
    sources: [
      { title: '17 CFR § 4.41 - Hypothetical performance results disclaimer', org: 'CFTC (U.S. Commodity Futures Trading Commission)', url: 'https://www.ecfr.gov' },
      { title: 'Bar Replay Documentation & Historical Data Limits', org: 'TradingView Help Center', url: 'https://www.tradingview.com' },
      { title: 'Strategy Tester & Real Ticks Modeling in MetaTrader 5', org: 'MetaQuotes Official Docs', url: 'https://www.metatrader5.com' },
    ],
  },
  {
    slug: 'bos-choch-la-gi',
    title: 'BOS vs. CHoCH Explained: Reading Market Structure in Smart Money Concepts',
    excerpt:
      'Master the difference between Break of Structure (BOS — trend continuation) and Change of Character (CHoCH — early reversal signal), plus how to filter out lower-timeframe fakeouts.',
    categorySlug: 'kien-thuc-forex',
    categoryName: 'Forex Trading Academy',
    date: 'Oct 16, 2026',
    readMinutes: 11,
    author: 'NGUYEN DAT',
    authorRole: 'Founder — TAKEPROFIT',
    sourcesCount: 4,
    starterOrder: 2,
    visualType: 'smc',
    sections: [
      {
        id: '1-bos-la-gi',
        number: '01',
        heading: '1. What Is BOS (Break of Structure)?',
        paragraphs: [
          'In Smart Money Concepts (SMC), a Break of Structure (BOS) occurs when a candle body closes decisively beyond the most recent Higher High in an uptrend, or below the most recent Lower Low in a downtrend.',
          'A valid candle-body BOS confirms institutional order flow is continuing in the prevailing direction. Once a clean BOS prints, the Demand Zone or Order Block that originated that impulsive leg becomes a high-probability pullback zone.',
        ],
      },
      {
        id: '2-choch-la-gi',
        number: '02',
        heading: '2. How Does CHoCH (Change of Character) Differ from BOS?',
        paragraphs: [
          'While BOS signals trend continuation, Change of Character (CHoCH) is the very first structural warning that the prevailing trend is losing control and may be reversing.',
        ],
        table: {
          headers: ['Criteria', 'BOS (Break of Structure)', 'CHoCH (Change of Character)'],
          rows: [
            ['Primary Function', 'Confirms prevailing trend continuation', 'Signals potential trend exhaustion & reversal'],
            ['Where It Forms', 'Repeatedly along impulsive trend legs', 'At Higher-Timeframe (H4/D1) Supply or Demand POIs'],
            ['Valid Confirmation', 'Full candle body close beyond prior swing high/low', 'Candle body break of the protected swing low/high that made the extreme'],
          ],
        },
      },
      {
        id: '3-cach-loc-choch-gia',
        number: '03',
        heading: '3. Filtering Out False Lower-Timeframe CHoCH Traps',
        paragraphs: [
          'The most common mistake among newer SMC traders is spotting a minor M5 internal low break, calling it a CHoCH, and counter-trend shorting straight into a dominant H4 uptrend.',
        ],
        bullets: [
          'Only hunt for lower-timeframe (M15/H1) CHoCH setups after price taps into a valid Higher-Timeframe (H4/D1) Supply/Demand zone or major liquidity pool.',
          'Prioritize CHoCH breaks accompanied by strong displacement that leaves behind a clear Fair Value Gap (FVG).',
          'Distinguish wick-only Liquidity Sweeps from genuine full-body structural breaks.',
        ],
      },
    ],
    faqs: [
      {
        q: 'Does a candle wick piercing a prior high count as a valid BOS if the body closes below it?',
        a: 'Strict SMC frameworks treat wick-only pierces as Liquidity Sweeps (Stop Hunts) rather than structural breaks. Waiting for a full candle-body close dramatically reduces false signals.',
      },
    ],
  },
  {
    slug: 'xm-nen-tang-giao-dich-da-tai-san',
    title: 'Comprehensive Guide to the XM Multi-Asset Trading Ecosystem',
    excerpt:
      'An overview of XM’s 1,400+ CFD instruments, commission-free Ultra Low accounts, mobile execution architecture, and client protection standards.',
    categorySlug: 'tin-doi-tac',
    categoryName: 'Broker Platform Updates',
    date: 'Dec 7, 2026',
    readMinutes: 9,
    author: 'TAKEPROFIT',
    authorRole: 'Platform Research Desk',
    sourcesCount: 3,
    sponsored: true,
    visualType: 'plan',
    sections: [
      {
        id: '1-tong-quan-xm',
        number: '01',
        heading: '1. Over 1,400 Multi-Asset Instruments Under One Account',
        paragraphs: [
          'Established in 2009, XM serves over 10 million clients across 190 countries under multi-jurisdictional licenses including ASIC (Australia), CySEC (Cyprus), and DFSA. From a single MT5 or XM App login, traders can access 55+ FX pairs, Gold, Energies, global equity indices, and over 1,300 single-stock CFDs.',
        ],
      },
      {
        id: '2-tai-khoan-ultra-low',
        number: '02',
        heading: '2. Key Specifications of the XM Ultra Low Account',
        paragraphs: [
          'The Ultra Low account is tailored for traders seeking simplified all-in pricing: spreads on major pairs start from 0.6 pips with zero commission ($0/lot), swap-free status on major instruments, and a $5 minimum initial deposit.',
        ],
      },
    ],
  },
  {
    slug: 'breakout-la-gi',
    title: 'What Is Breakout Trading? Spotting True Breakouts vs. Bull & Bear Traps',
    excerpt:
      'How to trade range expansions safely: 3 warning signs of a False Breakout (stop-hunt trap) and why tight pre-breakout consolidation matters.',
    categorySlug: 'kien-thuc-forex',
    categoryName: 'Forex Trading Academy',
    date: 'Oct 16, 2026',
    readMinutes: 8,
    author: 'NGUYEN DAT',
    authorRole: 'Founder — TAKEPROFIT',
    sourcesCount: 4,
    starterOrder: 3,
    visualType: 'breakout',
    sections: [
      {
        id: '1-breakout-la-gi',
        number: '01',
        heading: '1. Mechanics of a Genuine Volatility Breakout',
        paragraphs: [
          'A breakout occurs when price closes decisively outside a well-defined resistance ceiling or support floor following a period of volatility compression. The tighter and longer the range buildup, the stronger the subsequent institutional order-flow expansion.',
        ],
      },
      {
        id: '2-phan-biet-pha-vo-gia',
        number: '02',
        heading: '2. Three Red Flags of a False Breakout (Bull/Bear Trap)',
        paragraphs: [
          'Because markets spend 60–70% of the time in equilibrium ranges, many boundary pierces are merely liquidity sweeps designed to trigger breakout buy-stops and short-sellers’ stop-losses before snapping back.',
        ],
        bullets: [
          'Exhausted Approach: Price sprints straight from the opposite side of the range into resistance without forming a tight consolidation buildup near the level.',
          'Long Rejection Wick: The breakout candle leaves an oversized upper wick and closes back inside the prior range.',
          'Lack of Follow-Through Displacement: Subsequent candles stall immediately with shrinking bodies instead of expanding away from the broken boundary.',
        ],
      },
    ],
  },
  {
    slug: 'ea-forex-la-gi',
    title: 'Algorithmic Trading Bots (EAs & cBots): Setup, Vetting & Martingale Risks',
    excerpt:
      'Understand automated trading systems on MT4/MT5 and cTrader Automate: how to distinguish disciplined trend-following bots from account-blowing Grid/Martingale scripts.',
    categorySlug: 'kien-thuc-forex',
    categoryName: 'Forex Trading Academy',
    date: 'Oct 16, 2026',
    readMinutes: 10,
    author: 'TAKEPROFIT',
    authorRole: 'Quantitative Research Desk',
    sourcesCount: 5,
    visualType: 'ea',
    sections: [
      {
        id: '1-ea-la-gi',
        number: '01',
        heading: '1. How Expert Advisors (MQL5) & cTrader cBots (C#) Operate',
        paragraphs: [
          'An Expert Advisor (EA) or cTrader cBot is an automated trading program written in MQL4/MQL5 or C# (.NET). Hosted 24/5 on a low-latency VPS near the broker’s Equinix server, the algorithm monitors real-time ticks, calculates position sizing, places hard Stop Losses, and manages trailing exits without human hesitation.',
        ],
      },
      {
        id: '2-canh-giac-ea-martingale',
        number: '02',
        heading: '2. Beware of Commercial Bots Promising Smooth 15%/Month via Martingale',
        paragraphs: [
          'Over 90% of commercial bots advertising straight-line balance curves rely on toxic Grid or Martingale doubling without a hard Stop Loss. They print small wins during quiet ranges until a single 300–500 pip macro trend on Gold or GBP/USD liquidates the entire account.',
        ],
        callout: {
          title: 'How to Audit Any Trading Bot Before Deployment',
          text: 'Always demand a verified live Myfxbook or MQL5 Signal track record of at least 6–12 months and inspect the floating Equity curve — deep equity dips beneath the Balance line reveal hidden Martingale bag-holding.',
        },
      },
    ],
  },
  {
    slug: 'gio-giao-dich-vang',
    title: 'Global Gold (XAU/USD) Trading Sessions & Peak Liquidity Hours (2026 Guide)',
    excerpt:
      'Complete Asian, London, and New York session schedule for XAU/USD across Daylight Saving shifts, peak London–NY overlap volatility, and the daily rollover spread trap.',
    categorySlug: 'kien-thuc-forex',
    categoryName: 'Forex Trading Academy',
    date: 'Oct 16, 2026',
    readMinutes: 7,
    author: 'TAKEPROFIT',
    authorRole: 'Quantitative Research Desk',
    sourcesCount: 4,
    visualType: 'gold',
    sections: [
      {
        id: '1-khung-gio-xauusd',
        number: '01',
        heading: '1. XAU/USD Global Market Sessions (UTC & EST Reference)',
        paragraphs: [
          'Spot Gold (XAU/USD) trades nearly 23 hours a day from Monday open through Friday New York close, pausing for a 60-minute daily interbank clearing break at 17:00 EST when triple/daily overnight swaps are settled.',
        ],
        table: {
          headers: ['Market Session', 'Summer (EDT / UTC)', 'Winter (EST / UTC)', 'Typical XAU/USD Volatility Profile'],
          rows: [
            ['Asian Session (Tokyo/Singapore)', '22:00 – 07:00 UTC', '23:00 – 08:00 UTC', 'Moderate range ($8–$18); establishes initial daily high/low liquidity'],
            ['European Session (London)', '07:00 – 16:00 UTC', '08:00 – 17:00 UTC', 'Sharp liquidity surge; London fix & directional trend initiation'],
            ['North American Session (New York)', '12:00 – 21:00 UTC', '13:00 – 22:00 UTC', 'Highest volatility; US CPI, NFP, Treasury auctions & FOMC releases'],
            ['London – New York Overlap', '12:00 – 16:00 UTC', '13:00 – 17:00 UTC', 'Peak institutional depth, tightest Raw ECN spreads, $30–$65 swings'],
          ],
        },
      },
      {
        id: '2-luu-y-gio-nghi',
        number: '02',
        heading: '2. Avoid Opening Tight-Stop Trades During the Daily Rollover Hour',
        paragraphs: [
          'During the 30 minutes before and after the daily New York close (21:00–22:30 UTC), tier-1 bank liquidity thins dramatically. XAU/USD spreads widen 3× to 5× normal levels, which can trigger tight Stop Losses even without genuine price movement.',
        ],
      },
    ],
  },
  {
    slug: 'ke-hoach-giao-dich',
    title: 'How to Build an Institutional-Grade Trading Plan (7-Part Template)',
    excerpt:
      'The 7 mandatory components of a battle-tested Trading Plan so you know exactly which pairs to trade, what A+ confluence to wait for, and when to shut down your terminal.',
    categorySlug: 'kien-thuc-forex',
    categoryName: 'Forex Trading Academy',
    date: 'Oct 16, 2026',
    readMinutes: 12,
    author: 'NGUYEN DAT',
    authorRole: 'Founder — TAKEPROFIT',
    sourcesCount: 4,
    starterOrder: 4,
    visualType: 'plan',
    sections: [
      {
        id: '1-7-thanh-phan-trading-plan',
        number: '01',
        heading: '1. The 7 Non-Negotiable Pillars of a Complete Trading Plan',
        paragraphs: [
          'A trading plan is a binding contract written when your mind is calm and objective, ensuring that when live volatility spikes, you execute a pre-verified checklist rather than improvising on emotion.',
        ],
        bullets: [
          '1. Focused Watchlist: Limit active focus to 2–3 instruments whose macro drivers you understand deeply (e.g., GBP/USD, EUR/USD, XAU/USD).',
          '2. Active Execution Windows: Trade only during liquid London and London–NY overlap hours.',
          '3. A+ Setup Definition: Explicit H4 macro/structural bias paired with an M15/H1 entry trigger.',
          '4. Position Sizing & Circuit Breakers: Risk a fixed 0.5%–1.0% per trade; stop trading for the day after 2 consecutive losses.',
          '5. In-Trade Management: Exact rules for moving Stop Loss to breakeven or scaling out at +2R/+3R.',
          '6. High-Impact News Filter: Stand aside 15–30 minutes before Tier-1 red-folder releases (US CPI, FOMC, NFP).',
          '7. Sunday Review Ritual: Audit rule compliance every weekend independently of P&L.',
        ],
      },
    ],
  },
  {
    slug: 'nhat-ky-giao-dich',
    title: 'Why Keep a Trading Journal? How Tagging Mistakes Fixes P&L Leaks Fast',
    excerpt:
      'Logging pre-trade screenshots, macro context, and rule violations reveals hidden profit leaks faster than switching indicators ever will.',
    categorySlug: 'kien-thuc-forex',
    categoryName: 'Forex Trading Academy',
    date: 'Oct 16, 2026',
    readMinutes: 8,
    author: 'TAKEPROFIT',
    authorRole: 'Quantitative Research Desk',
    sourcesCount: 3,
    visualType: 'journal',
    sections: [
      {
        id: '1-ghi-gi-trong-nhat-ky',
        number: '01',
        heading: '1. Log Rule Compliance & Emotional State — Not Just Dollar P&L',
        paragraphs: [
          'Your MT5 or cTrader history already records entry price, exit price, and net profit. What it never records is whether the trade followed your Trading Plan or was an impulsive FOMO chase. After 50 logged trades, filtering out the "Off-Plan / Impulse" column shows most struggling traders that their core strategy was profitable all along.',
        ],
      },
    ],
  },
  {
    slug: 'phan-ky-la-gi',
    title: 'RSI & MACD Divergence Guide: Regular vs. Hidden Momentum Divergence',
    excerpt:
      'Combine Regular and Hidden RSI/MACD momentum divergence with higher-timeframe support, resistance, and sovereign rate-spread extremes.',
    categorySlug: 'kien-thuc-forex',
    categoryName: 'Forex Trading Academy',
    date: 'Oct 16, 2026',
    readMinutes: 7,
    author: 'NGUYEN DAT',
    authorRole: 'Founder — TAKEPROFIT',
    sourcesCount: 4,
    visualType: 'divergence',
    sections: [
      {
        id: '1-phan-ky-thuong-va-an',
        number: '01',
        heading: '1. Distinguishing Regular Divergence from Hidden Divergence',
        paragraphs: [
          'Momentum divergence occurs when price swing highs or lows move out of sync with an oscillator such as RSI(14) or the MACD Histogram, revealing that underlying order-flow velocity is fading.',
        ],
        table: {
          headers: ['Divergence Type', 'Price Action Structure', 'RSI / MACD Structure', 'Primary Signal'],
          rows: [
            ['Regular Bullish', 'Lower Low (LL) on price', 'Higher Low (HL) on oscillator', 'Selling exhaustion — potential bullish reversal at Demand'],
            ['Regular Bearish', 'Higher High (HH) on price', 'Lower High (LH) on oscillator', 'Buying exhaustion — potential bearish reversal at Supply'],
            ['Hidden Bullish', 'Higher Low (HL) in uptrend', 'Lower Low (LL) on oscillator', 'Trend continuation — pullback reloaded for next leg up'],
            ['Hidden Bearish', 'Lower High (LH) in downtrend', 'Higher High (HH) on oscillator', 'Trend continuation — rally exhausted for next leg down'],
          ],
        },
      },
    ],
  },
  {
    slug: 'quan-ly-von-khi-thi-quy',
    title: 'Prop-Firm Risk Management: Passing Challenges Without Breaching Daily Drawdown',
    excerpt:
      'Why risking 0.25%–0.50% per trade is essential when trading prop-firm accounts governed by a 5% Maximum Daily Loss and 10% Maximum Overall Drawdown.',
    categorySlug: 'kien-thuc-forex',
    categoryName: 'Forex Trading Academy',
    date: 'Oct 16, 2026',
    readMinutes: 9,
    author: 'NGUYEN DAT',
    authorRole: 'Founder — TAKEPROFIT',
    sourcesCount: 3,
    visualType: 'propfirm',
    sections: [
      {
        id: '1-vi-sao-1-phan-tram-la-qua-lon-khi-thi-quy',
        number: '01',
        heading: '1. Why 1%–2% Nominal Risk Fails on Prop-Firm Evaluations',
        paragraphs: [
          'On a $100,000 prop-firm account with a 10% maximum drawdown limit ($10,000), your true risk capital is $10,000 — not $100,000. Risking 1% nominal ($1,000) per trade actually bets 10% of your entire allowable loss buffer on a single setup!',
          'Professional funded traders cap risk at 0.25% to 0.50% per position and enforce a hard daily equity circuit breaker at -1.5% so a bad session never comes close to the 5% daily breach line.',
        ],
      },
    ],
  },
  {
    slug: 'quet-thanh-khoan-la-gi',
    title: 'What Is a Liquidity Sweep? How Institutions Hunt Stops Before Reversing',
    excerpt:
      'Why price routinely pierces obvious double bottoms to trigger your Stop Loss right before rallying in your predicted direction — and how to trade after the sweep.',
    categorySlug: 'kien-thuc-forex',
    categoryName: 'Forex Trading Academy',
    date: 'Oct 16, 2026',
    readMinutes: 9,
    author: 'NGUYEN DAT',
    authorRole: 'Founder — TAKEPROFIT',
    sourcesCount: 4,
    visualType: 'liquidity',
    sections: [
      {
        id: '1-thanh-khoan-nam-o-dau',
        number: '01',
        heading: '1. Where Retail Traders Cluster Stop Losses, Institutional Liquidity Resides',
        paragraphs: [
          'When an institutional desk needs to accumulate hundreds of millions of dollars in long positions without slipping its own average fill price skyward, it requires a massive pool of willing sellers. The deepest concentration of sell orders sits right beneath obvious Equal Lows (EQL) and retail trendline support where long traders cluster their Stop Losses.',
        ],
      },
    ],
  },
  {
    slug: 'tai-khoan-demo-la-gi',
    title: 'How to Use a Forex Demo Account Effectively Without Building Bad Habits',
    excerpt:
      'Configure your Demo balance to match your realistic live deposit so you master lot-size execution and discipline instead of gambling virtual six-figure balances.',
    categorySlug: 'khoa-hoc-forex-cho-nguoi-moi-bat-dau',
    categoryName: 'Forex 101 for Beginners',
    date: 'Oct 16, 2026',
    readMinutes: 7,
    author: 'TAKEPROFIT',
    authorRole: 'Quantitative Research Desk',
    sourcesCount: 3,
    visualType: 'demo',
    sections: [
      {
        id: '1-sai-lam-khi-tap-demo',
        number: '01',
        heading: '1. Never Practice on a $100,000 Demo If You Plan to Deposit $1,000 Live',
        paragraphs: [
          'A Demo account streams real-time market pricing from the broker server using simulated funds. Set your Demo balance to the exact capital you plan to fund live (e.g., $500 or $1,000) so calculating 0.01 to 0.05 lot risk becomes second nature.',
        ],
      },
    ],
  },
  {
    slug: 'vung-cung-cau-la-gi',
    title: 'Supply and Demand Zones: Identifying High-Probability Institutional Imbalances',
    excerpt:
      'Learn the 4 classic Supply & Demand structures (RBR, DBD, DBR, RBD) and how to score zone quality using departure velocity and freshness.',
    categorySlug: 'kien-thuc-forex',
    categoryName: 'Forex Trading Academy',
    date: 'Oct 16, 2026',
    readMinutes: 10,
    author: 'NGUYEN DAT',
    authorRole: 'Founder — TAKEPROFIT',
    sourcesCount: 4,
    visualType: 'supply',
    sections: [
      {
        id: '1-4-mo-hinh-cung-cau',
        number: '01',
        heading: '1. Spotting Tight Base Candles Followed by Explosive ERC Displacement',
        paragraphs: [
          'A high-probability Supply or Demand zone consists of a compact equilibrium base (1–4 small-bodied candles) immediately followed by explosive Extended Range Candles (ERC) that break opposing market structure. Always prioritize the first unmitigated retest (Fresh Zone).',
        ],
      },
    ],
  },
  {
    slug: 'nen-trade-quy-hay-tai-khoan-ca-nhan',
    title: 'Prop Firms vs. Personal Live Accounts: An Honest Capital Allocation Comparison',
    excerpt:
      'A candid breakdown of paying $500 for a $100K evaluation versus compounding a personal ECN brokerage account: drawdown psychology, rule risk, and payout diversification.',
    categorySlug: 'bai-viet',
    categoryName: 'Trading Psychology & Insights',
    date: 'Aug 19, 2026',
    readMinutes: 11,
    author: 'NGUYEN DAT',
    authorRole: 'Founder — TAKEPROFIT',
    sourcesCount: 3,
    visualType: 'propfirm',
    sections: [
      {
        id: '1-goc-nhin-thuc-te',
        number: '01',
        heading: '1. Prop Firms Offer Powerful Capital Leverage — Only After You Have a Proven Edge',
        paragraphs: [
          'If you cannot grow a $1,000 personal account steadily over 3–6 months with controlled drawdown, buying prop challenges simply burns evaluation fees repeatedly. Once your system consistently keeps drawdown under 5%, channeling prop-firm payouts into your own Tier-1 regulated brokerage account builds true long-term financial independence.',
        ],
      },
    ],
  },
  {
    slug: 'vi-sao-lai-100-thi-be-teo-ma-mat-100-thi-dau-the',
    title: 'Loss Aversion in Trading: Why Losing $100 Hurts Twice as Much as Winning $100',
    excerpt:
      'Nobel laureate Daniel Kahneman’s Prospect Theory explains why retail traders cut winners prematurely at +$20 yet hold losing trades down to -$200.',
    categorySlug: 'bai-viet',
    categoryName: 'Trading Psychology & Insights',
    date: 'May 13, 2026',
    readMinutes: 8,
    author: 'NGUYEN DAT',
    authorRole: 'Founder — TAKEPROFIT',
    sourcesCount: 3,
    visualType: 'psychology',
    sections: [
      {
        id: '1-loss-aversion',
        number: '01',
        heading: '1. The Psychological Asymmetry of Prospect Theory on Live P&L',
        paragraphs: [
          'Behavioral economics research by Daniel Kahneman and Amos Tversky demonstrated that the psychological pain of a loss is roughly 2× to 2.5× stronger than the pleasure of an equal gain. When a trade is up +$30, traders fear "giving it back" and close early; when down -$100, realizing the loss feels unbearable so they widen their Stop Loss hoping for a miracle bounce.',
          'Switch your trading terminal P&L display from Dollars to Pips or R-multiples, and define hard SL/TP brackets before clicking Buy or Sell.',
        ],
      },
    ],
  },
  {
    slug: 'dep-dat-muc-tieu-theo-ngay-di',
    title: 'Stop Setting Daily Dollar Profit Targets in Trading',
    excerpt:
      'Forcing a "$100 every single day" quota turns you into a hostage during choppy, low-probability sessions and triggers destructive overtrading.',
    categorySlug: 'bai-viet',
    categoryName: 'Trading Psychology & Insights',
    date: 'Mar 8, 2026',
    readMinutes: 7,
    author: 'NGUYEN DAT',
    authorRole: 'Founder — TAKEPROFIT',
    sourcesCount: 2,
    visualType: 'psychology',
    sections: [
      {
        id: '1-thi-truong-khong-tra-luong-theo-ngay',
        number: '01',
        heading: '1. Markets Pay by Opportunity Clusters — Not a Daily Hourly Wage',
        paragraphs: [
          'Some macro weeks deliver +6R in two clean sessions following a central bank rate divergence, while other weeks chop sideways without a single A+ setup. Replace outcome quotas ("make $100/day") with process KPIs ("100% of executed trades this week satisfied every rule in my Trading Plan").',
        ],
      },
    ],
  },
  {
    slug: 'toi-bi-quy-funding-traders-tu-choi-tai-khoan-100k',
    title: 'Lessons from a Denied $100K Prop Payout: Hidden Consistency Rules & Firm Vetting',
    excerpt:
      'Real-world lessons on hidden lot-size consistency clauses, news-trading restrictions, and why counterparty due diligence matters as much as chart analysis.',
    categorySlug: 'bai-viet',
    categoryName: 'Trading Psychology & Insights',
    date: 'Jan 20, 2026',
    readMinutes: 10,
    author: 'NGUYEN DAT',
    authorRole: 'Founder — TAKEPROFIT',
    sourcesCount: 2,
    visualType: 'propfirm',
    sections: [
      {
        id: '1-bai-hoc-chon-quy',
        number: '01',
        heading: '1. Three Rules Before Committing Time to Any Prop Firm',
        paragraphs: [
          'Never be seduced by 70% discount codes from newly launched offshore firms. Audit the fine print on Prohibited Strategies, news-window execution bans, and lot-size consistency formulas — and keep your core compounding capital inside Tier-1 regulated ECN brokers.',
        ],
      },
    ],
  },
  {
    slug: 'top-san-forex-o-nhat',
    title: 'JFSA Regulated Forex Brokers in Japan: Strict 1:25 Leverage & Trust Bank Protection',
    excerpt:
      'Inside Japan’s Financial Services Agency (JFSA) framework: mandatory 100% independent Trust Bank fund segregation, 1:25 leverage caps, and leading global brokers.',
    categorySlug: 'danh-gia-chi-tiet-cac-san-forex',
    categoryName: 'Verified Broker Reviews',
    date: 'Feb 28, 2026',
    readMinutes: 9,
    author: 'TAKEPROFIT',
    authorRole: 'Broker Due Diligence Desk',
    sourcesCount: 4,
    visualType: 'regulator',
    sections: [
      {
        id: '1-giay-phep-jfsa',
        number: '01',
        heading: '1. How Japan’s JFSA Enforces Institutional Client Fund Protection',
        paragraphs: [
          'Japan accounts for one of the largest retail FX volumes globally. The JFSA mandates that licensed brokers deposit 100% of client margin into independent third-party Trust Banks with daily reconciliation and caps retail leverage at 1:25 for Japanese residents. Global broker groups holding JFSA entities — such as IG, OANDA, Saxo Bank, and AvaTrade — maintain exceptionally strong balance sheets.',
        ],
      },
    ],
  },
  {
    slug: 'top-san-forex-dao-sip',
    title: 'Top 6 CySEC Regulated Forex Brokers in Europe (2026 MiFID II Guide)',
    excerpt:
      'How Cyprus Securities and Exchange Commission (CySEC) oversight, EU MiFID II transparency, and the €20,000 Investor Compensation Fund (ICF) protect traders.',
    categorySlug: 'danh-gia-chi-tiet-cac-san-forex',
    categoryName: 'Verified Broker Reviews',
    date: 'Feb 26, 2026',
    readMinutes: 10,
    author: 'TAKEPROFIT',
    authorRole: 'Broker Due Diligence Desk',
    sourcesCount: 5,
    visualType: 'regulator',
    sections: [
      {
        id: '1-cysec-la-gi',
        number: '01',
        heading: '1. Why Major European Multi-Asset Brokers Operate Under CySEC',
        paragraphs: [
          'As a full European Union member state, Cyprus licenses brokers under harmonized EU MiFID II financial directives, requiring segregated client accounts, negative balance protection, and participation in the €20,000 ICF scheme. Leading CySEC-licensed groups include IC Markets, FxPro, Exness, XM, Tickmill, and FP Markets.',
        ],
      },
    ],
  },
  {
    slug: 'top-san-forex-o-anh',
    title: 'Top 4 UK FCA Regulated Forex Brokers (2026): Verifying FRN Licenses & £85,000 FSCS',
    excerpt:
      'Why the UK Financial Conduct Authority (FCA) remains the global gold standard in broker supervision, featuring £85,000 FSCS protection and public FRN registry checks.',
    categorySlug: 'danh-gia-chi-tiet-cac-san-forex',
    categoryName: 'Verified Broker Reviews',
    date: 'Feb 25, 2026',
    readMinutes: 11,
    author: 'TAKEPROFIT',
    authorRole: 'Broker Due Diligence Desk',
    sourcesCount: 5,
    starterOrder: 1,
    visualType: 'regulator',
    sections: [
      {
        id: '1-fca-tieu-chuan-vang',
        number: '01',
        heading: '1. How to Verify an FCA License Directly on register.fca.org.uk',
        paragraphs: [
          'Every genuinely FCA-regulated broker holds a 6-digit Firm Reference Number (FRN) searchable at register.fca.org.uk. Confirm the status reads "Authorised" (not merely an inactive EEA pass or clone firm) and cross-check the exact approved domain. Leading brokers with active UK FCA entities include FxPro, IG, Pepperstone, Tickmill, and Exness (UK).',
        ],
      },
    ],
  },
  {
    slug: 'top-san-forex-o-my',
    title: 'US NFA & CFTC Regulated Forex Brokers: The $20 Million Net Capital Standard',
    excerpt:
      'Why strict Dodd-Frank $20M adjusted net capital rules leave fewer than 10 retail FX dealers legally operating in the United States.',
    categorySlug: 'danh-gia-chi-tiet-cac-san-forex',
    categoryName: 'Verified Broker Reviews',
    date: 'Feb 25, 2026',
    readMinutes: 9,
    author: 'TAKEPROFIT',
    authorRole: 'Broker Due Diligence Desk',
    sourcesCount: 4,
    visualType: 'regulator',
    sections: [
      {
        id: '1-nfa-cftc',
        number: '01',
        heading: '1. The World’s Toughest Capital Requirement: $20M+ Net Liquid Assets',
        paragraphs: [
          'Under US Dodd-Frank regulations, Retail Foreign Exchange Dealers (RFEDs) supervised by the CFTC and NFA must maintain at least $20 million in adjusted net capital and submit weekly financial filings. Only elite capitalized institutions such as Interactive Brokers, OANDA, IG US, and Forex.com meet this threshold.',
        ],
      },
    ],
  },
  {
    slug: 'lich-kinh-te-la-gi',
    title: 'How to Read the Forex Economic Calendar: Actual vs. Consensus Forecast Surprises',
    excerpt:
      'Filter high-impact Tier-1 macro releases, interpret Actual vs. Forecast deviations, and protect open positions from news-release slippage.',
    categorySlug: 'khoa-hoc-forex-cho-nguoi-moi-bat-dau',
    categoryName: 'Forex 101 for Beginners',
    date: 'May 16, 2026',
    readMinutes: 9,
    author: 'TAKEPROFIT',
    authorRole: 'Macro Research Desk',
    sourcesCount: 3,
    starterOrder: 1,
    visualType: 'macro',
    sections: [
      {
        id: '1-3-con-so-lich-kinh-te',
        number: '01',
        heading: '1. Markets Price Expectations in Advance: Focus on Actual vs. Forecast',
        paragraphs: [
          'Institutional bond and FX desks price consensus expectations into spot rates days ahead of a release. Consequently, violent post-news repricing in USD, bond yields, and Gold is driven by the surprise delta between the Actual print and the Consensus Forecast — not simply how it compares to the Previous month.',
        ],
      },
    ],
  },
  {
    slug: 'webtrader-la-gi',
    title: 'WebTrader vs. Desktop MT5 & cTrader: When to Trade in Your Browser',
    excerpt:
      'Execute trades directly in Chrome or Safari with zero installation: HTML5 WebTerminal advantages and when you need Desktop/VPS software for cBots & EAs.',
    categorySlug: 'khoa-hoc-forex-cho-nguoi-moi-bat-dau',
    categoryName: 'Forex 101 for Beginners',
    date: 'May 16, 2026',
    readMinutes: 8,
    author: 'TAKEPROFIT',
    authorRole: 'Platform Research Desk',
    sourcesCount: 3,
    starterOrder: 2,
    visualType: 'demo',
    sections: [
      {
        id: '1-webtrader-vs-desktop',
        number: '01',
        heading: '1. HTML5 Browser Convenience vs. Desktop Algorithmic Power',
        paragraphs: [
          'WebTrader runs natively inside modern browsers over encrypted HTTPS, making it ideal for macOS, Linux, or locked corporate workstations where installing executables is restricted. However, running automated cTrader cBots (.NET) or custom MQL5 Expert Advisors 24/5 requires the full Desktop client hosted on Windows or a dedicated trading VPS.',
        ],
      },
    ],
  },
  {
    slug: 'cap-tien-te-trong-forex-la-gi',
    title: 'Major Currency Pairs Explained: Base vs. Quote Currency & Global Liquidity',
    excerpt:
      'Understand Base and Quote currency mechanics and why focusing on the 7 USD Major pairs delivers the tightest Raw ECN spreads and cleanest macro trends.',
    categorySlug: 'khoa-hoc-forex-cho-nguoi-moi-bat-dau',
    categoryName: 'Forex 101 for Beginners',
    date: 'May 15, 2026',
    readMinutes: 10,
    author: 'TAKEPROFIT',
    authorRole: 'Macro Research Desk',
    sourcesCount: 3,
    starterOrder: 3,
    visualType: 'macro',
    sections: [
      {
        id: '1-7-cap-tien-chinh',
        number: '01',
        heading: '1. The 7 Major FX Pairs Command Over 75% of Global Turnover',
        paragraphs: [
          'In a quote such as EUR/USD = 1.0850, the first currency (EUR) is the Base Currency and the second (USD) is the Quote Currency — meaning €1 exchanges for $1.0850. The seven major pairs containing USD (EUR/USD, GBP/USD, USD/JPY, USD/CHF, AUD/USD, USD/CAD, NZD/USD) offer the deepest interbank order books and near-zero Raw ECN spreads.',
        ],
      },
    ],
  },
  {
    slug: 'cpi-la-gi',
    title: 'US CPI Inflation & Interest Rate Transmission: How CPI Moves Yields, DXY & Gold',
    excerpt:
      'Follow the institutional macro chain reaction: US Core CPI surprise → Fed funds rate repricing → 2Y/10Y Treasury yields → DXY, GBP/USD, EUR/USD & XAU/USD.',
    categorySlug: 'khoa-hoc-forex-cho-nguoi-moi-bat-dau',
    categoryName: 'Forex 101 for Beginners',
    date: 'May 15, 2026',
    readMinutes: 10,
    author: 'TAKEPROFIT',
    authorRole: 'Macro Research Desk',
    sourcesCount: 4,
    starterOrder: 4,
    visualType: 'macro',
    sections: [
      {
        id: '1-cpi-tac-dong-vang-usd',
        number: '01',
        heading: '1. The Macro Transmission Chain from Core CPI to FX & Gold',
        paragraphs: [
          'When US Core CPI (excluding volatile food and energy) prints hotter than consensus, money markets price a higher-for-longer Federal Reserve policy path. US 2-Year Treasury yields and 10-Year TIPS real yields jump, widening yield differentials in favor of the US Dollar (DXY higher) while exerting downward fair-value pressure on non-yielding Gold (XAU/USD) and rate-sensitive equities.',
        ],
      },
    ],
  },
  {
    slug: 'co-phieu-la-gi',
    title: 'Equities 101: How Stock Ownership, EPS Growth & Dividend Compounding Work',
    excerpt:
      'Understand fractional business ownership, capital appreciation vs. dividend yield, and why long-term stock prices track Earnings Per Share (EPS) and ROE.',
    categorySlug: 'kien-thuc-chung-khoan',
    categoryName: 'Equities & Stock Investing',
    date: 'Jun 10, 2026',
    readMinutes: 14,
    author: 'TAKEPROFIT',
    authorRole: 'Equities Research Desk',
    sourcesCount: 4,
    starterOrder: 1,
    visualType: 'stock',
    sections: [
      {
        id: '1-ban-chat-co-phieu',
        number: '01',
        heading: '1. Buying Shares Means Buying Productive Business Cash Flows',
        paragraphs: [
          'Common stock represents fractional equity ownership in a corporation’s net assets and future cash flows. While short-term stock prices fluctuate with liquidity and sentiment, over 3-to-10-year horizons share prices converge toward sustainable Earnings Per Share (EPS) growth and Return on Equity (ROE).',
        ],
      },
    ],
  },
  {
    slug: 'mo-tai-khoan-chung-khoan',
    title: 'How to Choose a Regulated Equity Brokerage Account: Fees, Margin & Custody',
    excerpt:
      'Key criteria for selecting a licensed securities brokerage: execution commissions, margin lending rates, custody safety, and institutional research access.',
    categorySlug: 'kien-thuc-chung-khoan',
    categoryName: 'Equities & Stock Investing',
    date: 'Jun 9, 2026',
    readMinutes: 12,
    author: 'TAKEPROFIT',
    authorRole: 'Equities Research Desk',
    sourcesCount: 4,
    starterOrder: 2,
    visualType: 'stock',
    sections: [
      {
        id: '1-chon-ctck',
        number: '01',
        heading: '1. Four Pillars of Auditing a Stock Brokerage',
        paragraphs: [
          'Always verify direct exchange membership and segregated central depository custody first. Compare four operational factors before funding: base equity commission tiers, annualized margin interest rates, order-routing stability during opening/closing auctions, and fundamental sector research depth.',
        ],
      },
    ],
  },
  {
    slug: 'cach-doc-bang-gia-chung-khoan',
    title: 'Reading Level-2 Equity Order Books: Bid/Ask Depth, Volume & Settlement Cycles',
    excerpt:
      'Decode reference prices, bid-ask order book depth, matched volume clusters, and T+1 / T+2 clearing settlement mechanics for active equity traders.',
    categorySlug: 'kien-thuc-chung-khoan',
    categoryName: 'Equities & Stock Investing',
    date: 'Jun 8, 2026',
    readMinutes: 11,
    author: 'TAKEPROFIT',
    authorRole: 'Equities Research Desk',
    sourcesCount: 3,
    starterOrder: 3,
    visualType: 'stock',
    sections: [
      {
        id: '1-mau-sac-bang-gia',
        number: '01',
        heading: '1. Interpreting Bid/Ask Liquidity Depth & Settlement Timing',
        paragraphs: [
          'An electronic equity order book displays resting limit buy orders (Bids) on one side and resting limit sell orders (Asks) on the other, ranked by price-time priority. Tracking whether aggressive market orders are lifting the Ask or hitting the Bid — alongside daily volume expansion — reveals real institutional accumulation versus distribution.',
        ],
      },
    ],
  },
  {
    slug: 'cach-doc-bao-cao-tai-chinh',
    title: 'How to Audit Corporate Financial Statements in 15 Minutes',
    excerpt:
      'Cross-verify the Balance Sheet, Income Statement, and Cash Flow Statement to spot accounting red flags before investing a dollar.',
    categorySlug: 'kien-thuc-chung-khoan',
    categoryName: 'Equities & Stock Investing',
    date: 'Jun 6, 2026',
    readMinutes: 14,
    author: 'TAKEPROFIT',
    authorRole: 'Equities Research Desk',
    sourcesCount: 4,
    starterOrder: 4,
    visualType: 'stock',
    sections: [
      {
        id: '1-dong-tien-quan-trong-hon-loi-nhuan-giay',
        number: '01',
        heading: '1. Compare Net Income Against Operating Cash Flow (CFO)',
        paragraphs: [
          'Paper profits are easy to inflate; cash in the bank is not. Whenever a company reports surging Net Income on its Income Statement while Cash Flow from Operations (CFO) stays persistently negative and Accounts Receivable balloon faster than revenue, treat it as an immediate earnings-quality red flag.',
        ],
      },
    ],
  },
  {
    slug: 'he-so-beta-trong-chung-khoan',
    title: 'Stock Beta Explained: Managing Portfolio Volatility Across Macro Cycles',
    excerpt:
      'Beta measures a stock’s sensitivity relative to the benchmark index (Beta = 1.0): when to rotate between high-beta growth and low-beta defensive sectors.',
    categorySlug: 'kien-thuc-chung-khoan',
    categoryName: 'Equities & Stock Investing',
    date: 'Jun 2, 2026',
    readMinutes: 11,
    author: 'TAKEPROFIT',
    authorRole: 'Equities Research Desk',
    sourcesCount: 3,
    visualType: 'stock',
    sections: [
      {
        id: '1-y-nghia-he-so-beta',
        number: '01',
        heading: '1. High-Beta Offensive Stocks vs. Low-Beta Defensive Anchors',
        paragraphs: [
          'The broad market benchmark carries a Beta of 1.0. High-beta sectors such as semiconductors, brokerages, and cyclical growth (Beta 1.3–1.8) outperform during monetary easing cycles but suffer steeper drawdowns during tightening. Low-beta utilities, healthcare, and consumer staples (Beta 0.4–0.7) cushion portfolio volatility during macro slowdowns.',
        ],
      },
    ],
  },
  {
    slug: 'roce-la-gi',
    title: 'ROCE (Return on Capital Employed): Formula & Why It Beats ROE for Heavy Industry',
    excerpt:
      'Why ROCE reveals true capital efficiency across debt-intensive industries like utilities, steel, energy, and manufacturing far better than ROE alone.',
    categorySlug: 'kien-thuc-chung-khoan',
    categoryName: 'Equities & Stock Investing',
    date: 'Jun 2, 2026',
    readMinutes: 13,
    author: 'TAKEPROFIT',
    authorRole: 'Equities Research Desk',
    sourcesCount: 3,
    visualType: 'stock',
    sections: [
      {
        id: '1-roce-vs-roe',
        number: '01',
        heading: '1. ROCE = EBIT ÷ Capital Employed (Equity + Long-Term Debt)',
        paragraphs: [
          'Because Return on Equity (ROE) divides net profit solely by shareholder equity, heavy debt leverage can artificially inflate ROE while masking balance-sheet fragility. ROCE evaluates operating profit (EBIT) against total long-term capital deployed (Equity plus Debt), exposing how efficiently management allocates every dollar of factory and infrastructure capital.',
        ],
      },
    ],
  },
  {
    slug: 'roi-la-gi',
    title: 'ROI vs. CAGR: Calculating True Compound Annualized Investment Returns',
    excerpt:
      'Learn the standard Return on Investment (ROI) formula, why raw ROI ignores the time value of money, and how to normalize any asset into annualized CAGR.',
    categorySlug: 'kien-thuc-chung-khoan',
    categoryName: 'Equities & Stock Investing',
    date: 'Jun 2, 2026',
    readMinutes: 12,
    author: 'TAKEPROFIT',
    authorRole: 'Equities Research Desk',
    sourcesCount: 3,
    visualType: 'stock',
    sections: [
      {
        id: '1-roi-va-cagr',
        number: '01',
        heading: '1. A 50% Return in 1 Year Is Worlds Apart from 50% Over 5 Years',
        paragraphs: [
          'Basic ROI = (Net Profit ÷ Total Investment Cost) × 100%. To compare equities, sovereign bonds, real estate, and algorithmic strategies held over different durations on an apples-to-apples basis, always convert raw ROI into Compound Annual Growth Rate (CAGR).',
        ],
      },
    ],
  },
  {
    slug: 'paul-tudor-jones-huyen-thoai-quan-tri-rui-ro',
    title: 'Paul Tudor Jones: The Asymmetric 5:1 Risk Rule Behind Predicting Black Monday 1987',
    excerpt:
      'Why Tudor Investment’s billionaire founder believes "defense is ten times more important than offense" — achieving nearly four decades without a losing year.',
    categorySlug: 'ngoi-den-huyen-thoai',
    categoryName: 'Wall Street & Macro Legends',
    date: 'Sep 14, 2026',
    readMinutes: 12,
    author: 'NGUYEN DAT',
    authorRole: 'Founder — TAKEPROFIT',
    sourcesCount: 4,
    visualType: 'legend',
    sections: [
      {
        id: '1-quy-tac-5-1',
        number: '01',
        heading: '1. Asymmetric 5:1 Payoffs: Being Wrong 4 Times & Still Compounding Wealth',
        paragraphs: [
          'Paul Tudor Jones famously kept a sign taped above his trading desk reading: "Losers average losers." By risking $1 only when macro and technical confluence offered at least $5 of upside potential, Jones could be wrong on 80% of his initial probes and still finish solidly profitable.',
        ],
      },
    ],
  },
  {
    slug: 'huong-dan-xac-minh-kyc-va-bao-mat-tai-khoan',
    title: 'Broker KYC Verification & 4-Layer Trading Account Security Checklist',
    excerpt:
      'Pass Proof of Identity (POI) and Proof of Address (POA) verification on your first upload, follow strict first-party AML banking rules, and lock down 2FA.',
    categorySlug: 'huong-dan-mo-tai-khoan-forex',
    categoryName: 'Account Setup & KYC Guides',
    date: 'Sep 22, 2026',
    readMinutes: 8,
    author: 'TAKEPROFIT',
    authorRole: 'Broker Due Diligence Desk',
    sourcesCount: 3,
    visualType: 'regulator',
    sections: [
      {
        id: '1-nguyen-tac-chinh-chu',
        number: '01',
        heading: '1. Golden AML Rule: Funding Accounts Must Match Your Verified Legal Name 100%',
        paragraphs: [
          'Under international Anti-Money Laundering (AML) regulations, every Tier-1 regulated broker strictly rejects third-party deposits and withdrawals (even from a spouse or relative). Submit a clear government passport or national ID for identity, a recent bank statement or utility bill for address verification, and enable app-based Authenticator 2FA rather than SMS.',
        ],
      },
    ],
  },
  {
    slug: 'luu-y-khi-nhan-bonus-san-forex',
    title: 'Forex Broker Deposit Bonuses Explained: Drawdown-Bearing Credit vs. Margin-Only Traps',
    excerpt:
      'Avoid surprise stop-outs by knowing whether a broker’s deposit bonus actually cushions floating drawdown or vanishes the instant equity touches your cash balance.',
    categorySlug: 'tong-hop-khuyen-mai-forex',
    categoryName: 'Broker Promotions & Bonuses',
    date: 'Dec 1, 2026',
    readMinutes: 8,
    author: 'TAKEPROFIT',
    authorRole: 'Broker Due Diligence Desk',
    sourcesCount: 3,
    visualType: 'plan',
    sections: [
      {
        id: '1-hai-loai-bonus',
        number: '01',
        heading: '1. Drawdown-Supporting Credit vs. Virtual Margin Traps',
        paragraphs: [
          'Before claiming any 50% or 100% deposit promotion, audit the credit terms carefully: true drawdown-bearing credit continues supporting open positions even if your cash balance dips toward zero. By contrast, non-loseable "margin-only" bonuses are revoked automatically the moment floating loss equals your deposited cash — triggering an instant unexpected Stop Out.',
        ],
      },
    ],
  },
];

export function findArticleBySlug(slug: string): Article | undefined {
  return ARTICLES.find((a) => a.slug === slug);
}
