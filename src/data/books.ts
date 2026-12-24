export interface BookReview {
  id: string;
  slug: string;
  title: string;
  originalTitle: string;
  author: string;
  category: 'tam-ly' | 'ky-thuat' | 'chung-khoan' | 'kinh-dien';
  categoryLabel: string;
  goodreadsScore: number;
  goodreadsRatings: string;
  pages: number;
  coverBg: [string, string];
  coverAccent: string;
  tagline: string;
  summary: string;
  keyTakeaways: string[];
  whoShouldRead: string;
}

export const BOOKS: BookReview[] = [
  {
    id: 'trading-in-the-zone',
    slug: 'trading-in-the-zone',
    title: 'Trading in the Zone',
    originalTitle: 'Master the Market with Confidence, Discipline, and a Winning Attitude',
    author: 'Mark Douglas',
    category: 'tam-ly',
    categoryLabel: 'Trading Psychology',
    goodreadsScore: 4.29,
    goodreadsRatings: '28,400+',
    pages: 240,
    coverBg: ['#0f2547', '#081226'],
    coverAccent: '#7cc8ff',
    tagline: 'The definitive masterclass on probabilistic thinking and execution discipline.',
    summary:
      'Mark Douglas explains why brilliant analysts still lose money trading: they obsess over predicting the outcome of the next single trade instead of executing a statistical edge over a 20-to-30-trade sample.',
    keyTakeaways: [
      'Any single trade outcome is random; a statistical edge only materializes across a large sample size.',
      'Pre-accepting your exact dollar risk before entry eliminates hesitation, fear, and stop-moving.',
      'The 5 Fundamental Market Truths and the 20-trade consistency drill.',
    ],
    whoShouldRead: 'Traders who understand technical setups yet struggle with moving Stop Losses, cutting winners early, or revenge trading.',
  },
  {
    id: 'phuong-phap-moi-de-giao-dich-kiem-song',
    slug: 'phuong-phap-moi-de-giao-dich-kiem-song',
    title: 'The New Trading for a Living',
    originalTitle: 'Psychology, Discipline, Trading Tools and Systems, Risk Control',
    author: 'Dr. Alexander Elder',
    category: 'ky-thuat',
    categoryLabel: 'Trading Systems',
    goodreadsScore: 4.19,
    goodreadsRatings: '16,900+',
    pages: 384,
    coverBg: ['#13332a', '#091915'],
    coverAccent: '#4ade80',
    tagline: 'The classic 3M framework: Mind (Psychology), Method (Analysis) & Money (Risk).',
    summary:
      'Psychiatrist and professional trader Dr. Alexander Elder builds an end-to-end operating system combining behavioral self-control, the Triple Screen multi-timeframe method, and strict 2% / 6% capital preservation rules.',
    keyTakeaways: [
      'The Iron 2% Rule per trade and 6% Monthly Circuit Breaker (pause live trading for the month if down 6%).',
      'Triple Screen methodology: align higher-timeframe trend tide with intermediate wave pullbacks.',
      'Grading execution quality independently of trade profit and maintaining before/after chart logs.',
    ],
    whoShouldRead: 'Developing and intermediate traders seeking a complete framework uniting technical triggers with institutional risk rules.',
  },
  {
    id: 'hoi-uc-cua-mot-thien-tai-dau-tu-chung-khoan',
    slug: 'hoi-uc-cua-mot-thien-tai-dau-tu-chung-khoan',
    title: 'Reminiscences of a Stock Operator',
    originalTitle: 'Classic Edition Annotated Biography of Jesse Livermore',
    author: 'Edwin Lefèvre',
    category: 'kinh-dien',
    categoryLabel: 'Market Classics',
    goodreadsScore: 4.21,
    goodreadsRatings: '31,200+',
    pages: 412,
    coverBg: ['#3b1f14', '#1a0d08'],
    coverAccent: '#f4c542',
    tagline: 'A century later, human greed, fear, and liquidity cycles on Wall Street remain unchanged.',
    summary:
      'The timeless fictionalized biography of legendary speculator Jesse Livermore — who famously netted $100 million shorting the 1929 crash yet suffered devastating drawdowns whenever he broke his own rules.',
    keyTakeaways: [
      '"It never was my thinking that made the big money for me. It always was my sitting."',
      'Never average down into a losing position — add only as the market confirms your thesis.',
      'Markets are never wrong; human opinions and ego frequently are.',
    ],
    whoShouldRead: 'Every FX, macro, equity, and crypto trader studying market crowd cycles and trend patience.',
  },
  {
    id: 'chet-vi-chung-khoan',
    slug: 'chet-vi-chung-khoan',
    title: 'Jesse Livermore: World’s Greatest Stock Trader',
    originalTitle: 'Pivotal Points, Speculative Triumphs & Personal Risk',
    author: 'Richard Smitten',
    category: 'kinh-dien',
    categoryLabel: 'Market Classics',
    goodreadsScore: 4.14,
    goodreadsRatings: '8,500+',
    pages: 356,
    coverBg: ['#38101c', '#19060c'],
    coverAccent: '#fb7185',
    tagline: 'Unfiltered lessons on pivotal points, pyramiding winners, and ring-fencing wealth.',
    summary:
      'Chronicles both the extraordinary speculative triumphs and personal vulnerabilities of Jesse Livermore, underscoring the necessity of ring-fencing safe family capital away from active trading margin.',
    keyTakeaways: [
      'Regularly sweep trading profits into ring-fenced, non-leveraged reserve assets.',
      'Emotional equilibrium outside the market directly governs discipline at the trading desk.',
      'Scaling into positions via initial probes at major Pivotal Points rather than going all-in at once.',
    ],
    whoShouldRead: 'Leveraged FX and Gold traders who want a sobering perspective on long-term capital survival.',
  },
  {
    id: 'toi-da-kiem-2-trieu-do-la-tu-thi-truong-chung-khoan',
    slug: 'toi-da-kiem-2-trieu-do-la-tu-thi-truong-chung-khoan',
    title: 'How I Made $2,000,000 in the Stock Market',
    originalTitle: 'The Darvas Box Momentum & Trailing Stop Method',
    author: 'Nicolas Darvas',
    category: 'chung-khoan',
    categoryLabel: 'Equities & Momentum',
    goodreadsScore: 4.16,
    goodreadsRatings: '14,300+',
    pages: 268,
    coverBg: ['#1e1b4b', '#0d0b26'],
    coverAccent: '#8ba6ff',
    tagline: 'Tune out Wall Street rumors — trade pure price consolidation boxes and volume breakouts.',
    summary:
      'While touring globally as a professional dancer, Nicolas Darvas compounded $36,000 into over $2 million using end-of-day price telegrams, consolidation boxes, and mechanical trailing stops.',
    keyTakeaways: [
      'Stepping away from intraday rumor mills dramatically sharpens objective decision-making.',
      'Darvas Box Theory: buy only when price breaks above a well-defined consolidation box on surging volume.',
      'Ratchet trailing Stop Losses beneath each new higher box floor to ride multi-month trends.',
    ],
    whoShouldRead: 'Swing traders and momentum investors who prefer clean end-of-day or H4/D1 structure over screen noise.',
  },
  {
    id: 'tam-ly-hoc-dam-dong',
    slug: 'tam-ly-hoc-dam-dong',
    title: 'The Crowd: A Study of the Popular Mind',
    originalTitle: 'Foundational Psychology of Market Bubbles & Panics',
    author: 'Gustave Le Bon',
    category: 'tam-ly',
    categoryLabel: 'Trading Psychology',
    goodreadsScore: 3.96,
    goodreadsRatings: '21,700+',
    pages: 232,
    coverBg: ['#27213c', '#110e1c'],
    coverAccent: '#c084fc',
    tagline: 'Decoding FOMO mania at market tops and capitulation panic at market bottoms.',
    summary:
      'Published in 1895, Le Bon’s sociological classic explains why rational individuals surrender critical thinking when immersed in an emotional crowd — the exact mechanism driving parabolic asset bubbles and flash crashes.',
    keyTakeaways: [
      'Recognize collective euphoria at cycle tops and indiscriminate capitulation at cycle lows.',
      'Maintain independent quantitative conviction when social media sentiment becomes unanimously one-sided.',
      'Anchor execution to pre-session macro and technical rules rather than crowd narratives.',
    ],
    whoShouldRead: 'Traders prone to FOMO chasing viral social-media calls or panicking during sharp shakeouts.',
  },
];
