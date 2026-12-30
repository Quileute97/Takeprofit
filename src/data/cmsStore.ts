import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { ARTICLES, type Article } from './articles';
import { BROKERS, type Broker } from './brokers';

export interface AlgoBotDocument {
  id: string;
  title: string;
  type: 'Backtest' | 'User Guide' | 'Setfile Guide' | 'Risk Report' | 'Other';
  googleDriveUrl: string;
  description?: string;
}

/** Converts any Google Drive share URL or direct PDF URL into an embeddable preview URL for <iframe> */
export function toGoogleDrivePdfEmbedUrl(rawUrl: string): string {
  const url = (rawUrl || '').trim();
  if (!url) return '';

  // Match /file/d/{FILE_ID}
  const fileMatch = url.match(/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/i);
  if (fileMatch) {
    return `https://drive.google.com/file/d/${fileMatch[1]}/preview`;
  }

  // Match ?id={FILE_ID} (open?id=... or uc?id=...)
  const idMatch = url.match(/drive\.google\.com\/(?:open|uc)\?[^#]*\bid=([a-zA-Z0-9_-]+)/i);
  if (idMatch) {
    return `https://drive.google.com/file/d/${idMatch[1]}/preview`;
  }

  // Google Docs / Slides / Sheets share links
  const docsMatch = url.match(/docs\.google\.com\/(document|presentation|spreadsheets)\/d\/([a-zA-Z0-9_-]+)/i);
  if (docsMatch) {
    return `https://docs.google.com/${docsMatch[1]}/d/${docsMatch[2]}/preview`;
  }

  // Direct external .pdf URL -> Google Docs embedded viewer
  if (/\.pdf(\?.*)?$/i.test(url)) {
    return `https://docs.google.com/gview?embedded=true&url=${encodeURIComponent(url)}`;
  }

  return url;
}

export interface AlgoBotItem {
  id: string;
  slug: string;
  name: string;
  logoUrl?: string;
  category: 'cBot' | 'Indicator' | 'Tool' | 'EA';
  platform: 'cTrader (.NET 6)' | 'MT5' | 'MT4' | 'TradingView';
  version: string;
  timeframe: string;
  markets: string;
  tagline: string;
  description: string;
  features: string[];
  metrics: {
    winRate: string;
    profitFactor: string;
    maxDrawdown: string;
    avgRR: string;
  };
  googleDriveUrl: string;
  setupParameterUrl?: string;
  setupParameterFileName?: string;
  trialDays: number;
  fileName: string;
  fileSize: string;
  licenseProductId?: string;
  documents?: AlgoBotDocument[];
  rating?: number;
  downloads?: number;
  priceLabel?: string;
  author?: string;
  active?: boolean;
  featured?: boolean;
  updatedAt: string;
  strategyLogic?: string;
  recommendedDeposit?: string;
  recommendedBroker?: string;
  propFirmSafe?: boolean;
  whenToRun?: string[];
  whenToPause?: string[];
  parameters?: { name: string; defaultVal: string; desc: string }[];
  changelog?: { version: string; date: string; notes: string }[];
  faqs?: { q: string; a: string }[];
}

export function getResolvedBotSeoDetails(bot: AlgoBotItem, isVi = false) {
  const isIndicator = bot.category === 'Indicator';
  const isTool = bot.category === 'Tool';
  const isMt5 = bot.platform === 'MT5' || bot.platform === 'MT4';
  const propSafe = bot.propFirmSafe !== false;

  const strategyLogic =
    bot.strategyLogic?.trim() ||
    (isVi
      ? `${bot.name} vận hành trên nền tảng ${bot.platform} (${bot.timeframe}) dành cho thị trường ${bot.markets}. Hệ thống kết hợp cấu trúc giá đa khung thời gian với bộ lọc vĩ mô chênh lệch lãi suất trái phiếu chính phủ và quản trị rủi ro cố định theo từng lệnh (không dùng Grid hay Martingale), giúp duy trì tỷ lệ R:R kỷ luật (${bot.metrics.avgRR}) và giới hạn sụt giảm tài khoản.`
      : `${bot.name} runs natively on ${bot.platform} (${bot.timeframe}) engineered for ${bot.markets}. The model combines multi-timeframe institutional market structure with sovereign yield-spread directional filtering and strict fixed-fractional risk sizing (zero Grid, zero Martingale), targeting disciplined asymmetric expectancy (${bot.metrics.avgRR}) while capping drawdown.`);

  const recommendedDeposit =
    bot.recommendedDeposit || (isIndicator || isTool ? '$100+ (Any Demo / Live)' : '$500+ (or $10K–$100K Prop-Firm)');
  const recommendedBroker =
    bot.recommendedBroker ||
    (isMt5 ? 'IC Markets / FxPro Raw ECN (MT5)' : 'IC Markets / FxPro Raw ECN (cTrader)');

  const whenToRun =
    bot.whenToRun && bot.whenToRun.length > 0
      ? bot.whenToRun
      : isVi
      ? [
          `Thị trường ${bot.markets} có thanh khoản chuẩn trong phiên Âu (London) và giao phiên Âu–Mỹ (New York).`,
          'Tài khoản Raw ECN có spread thấp và khớp lệnh thị trường ổn định (IC Markets / FxPro cTrader).',
          'Khi chênh lệch lợi suất trái phiếu 2Y / TIPS 10Y vượt ngưỡng ±10 bps đồng thuận với xu hướng H4.',
        ]
      : [
          `Active London and London–New York overlap sessions with normal institutional liquidity on ${bot.markets}.`,
          'Raw ECN cTrader accounts with tight spreads and low execution slippage (e.g., IC Markets or FxPro).',
          'When 2Y sovereign yield spreads or US 10Y TIPS confirm ≥ ±10 bps directional alignment on H4.',
        ];

  const whenToPause =
    bot.whenToPause && bot.whenToPause.length > 0
      ? bot.whenToPause
      : isVi
      ? [
          'Trước và sau 30 phút các tin kinh tế đỏ cường độ cao (CPI Mỹ, NFP, quyết định lãi suất FOMC / BoE / ECB).',
          'Khung giờ giao ngày (Rollover 04:00–05:15 sáng giờ VN) khi spread giãn rộng bất thường.',
          'Giai đoạn thị trường đi ngang biên độ hẹp (< 5 bps nhiễu vĩ mô) hoặc dịp lễ lớn thanh khoản mỏng.',
        ]
      : [
          'Within 30 minutes before and after Tier-1 macro releases (US CPI, NFP, FOMC, BoE, ECB rate decisions).',
          'Daily rollover window (21:00–22:15 UTC) when broker spreads widen significantly.',
          'Low-liquidity holiday sessions or dead-range markets where 2Y yield spreads stay inside <5 bps noise.',
        ];

  const parameters =
    bot.parameters && bot.parameters.length > 0
      ? bot.parameters
      : [
          {
            name: 'LicenseKey',
            defaultVal: 'ALG-DEMO-TRIAL14',
            desc: isVi
              ? 'Mã bản quyền ECDSA P-256 (dùng ALG-DEMO-TRIAL14 để test miễn phí 14 ngày).'
              : 'ECDSA P-256 license token (use ALG-DEMO-TRIAL14 for instant 14-day sandbox testing).',
          },
          {
            name: 'RiskPerTradePercent',
            defaultVal: isTool ? '1.0% (Max Daily 2.5%)' : '0.5%',
            desc: isVi
              ? 'Tỷ lệ rủi ro cố định mỗi lệnh tính theo Equity thực tế, phù hợp thi quỹ Prop-Firm.'
              : 'Fixed percentage risk per position calculated from live equity — Prop-Firm drawdown compliant.',
          },
          {
            name: 'MaxSpreadPips',
            defaultVal: bot.markets.includes('XAU') ? '3.5 ($0.35)' : '1.5 pips',
            desc: isVi
              ? 'Ngưỡng chặn vào lệnh tự động khi spread sàn giãn cao bất thường.'
              : 'Hard execution spread filter that blocks entries during abnormal spread spikes.',
          },
          {
            name: 'TradingSessionFilter',
            defaultVal: 'London + NY (07:00–20:00 UTC)',
            desc: isVi
              ? 'Chỉ cho phép kích hoạt tín hiệu trong khung giờ thanh khoản tổ chức.'
              : 'Restricts new entries to high-liquidity London & New York institutional killzones.',
          },
        ];

  const changelog =
    bot.changelog && bot.changelog.length > 0
      ? bot.changelog
      : isMt5
      ? [
          {
            version: bot.version,
            date: bot.updatedAt || 'Dec 2026',
            notes: isVi
              ? 'Tối ưu hóa tương thích MetaTrader 5 (.ex5), hỗ trợ xác thực License Key trực tuyến qua WebRequest và bộ Setup Parameter (.set) đi kèm.'
              : 'Optimized MetaTrader 5 (.ex5) execution engine with online WebRequest license validation and ready-to-import Setup Parameter (.set) support.',
          },
        ]
      : [
          {
            version: bot.version,
            date: bot.updatedAt || 'Dec 2026',
            notes: isVi
              ? 'Nâng cấp chuẩn cTrader Automate .NET 6 với AccessRights.None, xác thực chữ ký ECDSA P-256 cục bộ và Heartbeat bất đồng bộ không chặn OnBar/OnTick.'
              : 'Upgraded to cTrader Automate .NET 6 AccessRights.None standard, local ECDSA P-256 signature verification, and non-blocking async Edge heartbeat.',
          },
          {
            version: 'v2.0.0',
            date: 'Oct 2026',
            notes: isVi
              ? 'Bổ sung quy tắc an toàn khi hết hạn bản quyền (không đóng lệnh cưỡng bức) và tối ưu bộ lọc spread giờ giao ngày.'
              : 'Added safe license-expiry guard (never force-closes open trades) and rollover spread-spike protection.',
          },
        ];

  const faqs =
    bot.faqs && bot.faqs.length > 0
      ? bot.faqs
      : [
          {
            q: isVi
              ? `${bot.name} có sử dụng chiến thuật Martingale hay Grid không?`
              : `Does ${bot.name} use Martingale or Grid recovery?`,
            a: isVi
              ? `Tuyệt đối KHÔNG. ${bot.name} sử dụng quản trị vốn cố định theo % tài khoản kèm Stop Loss cứng cho mọi vị thế, đáp ứng quy tắc drawdown nghiêm ngặt của các quỹ Prop-Firm.`
              : `No. ${bot.name} uses strict fixed-fraction risk sizing with a hard Stop Loss on every position — zero Grid and zero Martingale, making it compliant with Prop-Firm drawdown rules.`,
          },
          isMt5
            ? {
                q: isVi
                  ? 'Cài EA trên MT5 cần thêm những URL nào trong mục WebRequest?'
                  : 'Which WebRequest URLs must be allowed in MT5 Options?',
                a: isVi
                  ? 'Vào Tools -> Options (Ctrl + O) -> tab Expert Advisors, bật Allow WebRequest for listed URL và thêm lần lượt 2 đường dẫn: https://script.google.com và https://script.googleusercontent.com rồi nhấn OK.'
                  : 'Open MT5 -> Tools -> Options (Ctrl + O) -> Expert Advisors tab, enable Allow WebRequest for listed URL, and add both https://script.google.com and https://script.googleusercontent.com, then click OK.',
              }
            : {
                q: isVi
                  ? 'Cài file .algo này có cần cấp quyền Full Access trên cTrader không?'
                  : 'Does this .algo file require Full Access permissions in cTrader?',
                a: isVi
                  ? 'Không. Hệ thống được biên dịch với AccessRights.None bằng API Http nội bộ của cAlgo.API (.NET 6), không hiện cảnh báo đỏ Full Access và chạy mượt trên cả cTrader Desktop lẫn cTrader Cloud.'
                  : 'No. It is compiled with AccessRights.None using cAlgo.API native Http (.NET 6), eliminating Full Access warnings and ensuring full compatibility with cTrader Desktop and Cloud Execution.',
              },
          {
            q: isVi
              ? 'Điều gì xảy ra nếu License Key hết hạn trong lúc đang có lệnh mở?'
              : 'What happens to my open positions if my License Key expires?',
            a: isVi
              ? 'Theo quy tắc an toàn giao dịch của TAKEPROFIT, khi hết hạn hệ thống chỉ tạm dừng mở lệnh mới và KHÔNG BAO GIỜ đóng cưỡng bức các lệnh đang chạy. SL/TP và quản trị lệnh hiện có vẫn được bảo vệ.'
              : 'Under TAKEPROFIT trading safety rules, license expiration only pauses new order entries and NEVER force-closes existing open positions. Your Stop Loss, Take Profit, and active trade management remain protected.',
          },
          {
            q: isVi
              ? 'Làm sao để nhận bản quyền VIP miễn phí cho sản phẩm này?'
              : 'How can I get a complimentary VIP license for this tool?',
            a: isVi
              ? `Bạn có thể tải bản dùng thử ${bot.trialDays} ngày miễn phí ngay trên trang này (key ALG-DEMO-TRIAL14), hoặc mở tài khoản Raw ECN tại IC Markets / FxPro qua cổng IB TAKEPROFIT để được cấp License VIP miễn phí.`
              : `You can download the ${bot.trialDays}-day free trial directly via Google Drive (sandbox key ALG-DEMO-TRIAL14), or open a Raw ECN account with IC Markets or FxPro under TAKEPROFIT IB to receive a complimentary VIP license.`,
          },
        ];

  return {
    propSafe,
    strategyLogic,
    recommendedDeposit,
    recommendedBroker,
    whenToRun,
    whenToPause,
    parameters,
    changelog,
    faqs,
  };
}

export const DEFAULT_ALGO_BOTS: AlgoBotItem[] = [
  {
    id: 'algo-crosspair-meanreversion',
    slug: 'crosspair-meanreversion',
    name: 'CrossPair MeanReversion',
    logoUrl: '/bots/crosspair-meanreversion.webp',
    category: 'cBot',
    platform: 'cTrader (.NET 6)',
    version: 'v1.0.0',
    timeframe: 'M1',
    markets: 'EUR/GBP, AUD/NZD, AUD/CAD, NZD/CAD',
    tagline:
      'cTrader Algo Fixed-Lot Grid Bot (100% Closed-Basket Win Rate) engineered from 2020–2026 G10 cross-pair Ornstein–Uhlenbeck Mean-Reversion research.',
    description:
      'CrossPair MeanReversion is a dedicated cTrader Automate (.NET 6) Grid cBot targeting statistically stationary non-USD G10 cross pairs (Rank #1 EUR/GBP, #2 AUD/NZD, #3 AUD/CAD, #4 NZD/CAD). Built as a Fixed-Lot 0.01 Non-Martingale Grid system over a 500-pip stress-tested range, it enters at |Zt| ≥ 2.0 (Bollinger 2.0σ) only when ADX(14) < 25 and closes each grid basket in net profit (15–25 pips Basket TP), achieving a 100% closed-basket win rate on historical 2020–2026 mean-reversion cycles.',
    features: [
      'Native cTrader Algo (.algo · .NET 6 · AccessRights.None) — runs on cTrader Desktop & cTrader Cloud',
      'Fixed-Lot 0.01 Non-Martingale Grid Bot (Sparse 50p / 10 levels or Dense 25p / 20 levels over 500 pips)',
      '100% Closed-Basket Win Rate via 15–25 pip Basket Take Profit on 30%–40% mean retracement',
      'Ornstein–Uhlenbeck Z-Score (|Zt| ≥ 2.0) + ADX(14) < 25 filter + ECDSA P-256 License (TAKEPROFIT_CODE)',
    ],
    metrics: {
      winRate: '100%',
      profitFactor: '2.45',
      maxDrawdown: '8.4%',
      avgRR: 'Basket 15–25p',
    },
    googleDriveUrl: 'https://drive.google.com/drive/folders/1TAKEPROFIT-CROSSPAIR-MR-TRIAL',
    trialDays: 14,
    fileName: 'TP_CrossPair_MeanReversion_v1.0.0.algo',
    fileSize: '518 KB',
    licenseProductId: 'TAKEPROFIT_CODE',
    rating: 4.9,
    downloads: 640,
    priceLabel: 'Free Download & Backtest · Live via PayPal License',
    author: 'NGUYEN DAT',
    active: true,
    featured: true,
    updatedAt: 'Dec 2026',
    strategyLogic:
      'Engineered natively for cTrader Automate (.NET 6, AccessRights.None) on the Ornstein–Uhlenbeck process dXt = θ(μ − Xt)dt + σdWt with half-life t1/2 = ln(2)/θ and Z-Score Zt = (Pt − μn)/σn. Validated on 2020–2026 spot history (ADF p-value < 0.05, Hurst H < 0.5), this Grid cBot trades exclusively co-integrated non-USD cross pairs — EUR/GBP (Rank #1, 8–15d D1 reversion), AUD/NZD (Rank #2, 12–22d), AUD/CAD (Rank #3, 15–28d), and NZD/CAD (Rank #4, 20–35d with EMA 50 filter) — while strictly excluding EUR/CHF and CAD/CHF. Fixed-Lot 0.01 (Zero Martingale) grid spacing (50p or 25p across 500 pips) with 15–25 pip Basket Take Profit delivers 100% closed-basket win rate when capitalized with the 1.5× safety margin buffer.',
    recommendedDeposit: '$800–$1,700 Standard (3-pair portfolio) or Cent / Micro Lot',
    recommendedBroker: 'IC Markets / FxPro Raw ECN cTrader (Leverage 1:200 – 1:500)',
    propFirmSafe: false,
    whenToRun: [
      'Range-bound markets confirmed by ADX(14) < 25 and statistical Z-Score deviation |Zt| ≥ 2.0 on EUR/GBP, AUD/NZD, AUD/CAD, or NZD/CAD.',
      'Diversified 3-pair cTrader portfolio (EUR/GBP + AUD/NZD + AUD/CAD) with $800–$900 (Sparse 50p grid) or $1,500–$1,700 (Dense 25p grid).',
      'Raw ECN cTrader accounts (IC Markets / FxPro) with 1:200–1:500 leverage so 20 open 0.01-lot grid orders consume under $60–$120 margin.',
    ],
    whenToPause: [
      'Before & during Central Bank rate decisions (RBA, RBNZ, ECB, BoE, BoC, SNB, Fed) that can trigger structural policy breaks.',
      'NEVER deploy on EUR/CHF or CAD/CHF — 2020–2026 research shows >60-day non-stationary CHF structural drift (highest tail risk).',
      'When ADX(14) climbs above 25 indicating strong one-way macro trend expansion.',
    ],
    parameters: [
      {
        name: 'GridProfile',
        defaultVal: 'Sparse 50p (10 lvls) / Dense 25p (20 lvls)',
        desc: '500-pip fixed grid range: Sparse = 2,750 cumulative pips DD ($225–$530/pair); Dense = 5,250 pips DD ($425–$1,010/pair) with 1.5× safety buffer.',
      },
      {
        name: 'FixedLotSize',
        defaultVal: '0.01 (Zero Martingale)',
        desc: 'Constant lot size per grid level — no exponential multiplier. Optional risk-normalized scaling: EUR/GBP 0.78×, AUD/CAD 1.46×, AUD/NZD 1.86×.',
      },
      {
        name: 'ZScoreEntry & ADXFilter',
        defaultVal: '|Zt| >= 2.0 · ADX(14) < 25',
        desc: 'Opens counter-deviation grid entries only beyond ±2.0σ Bollinger/Z-Score when trend strength ADX(14) stays below 25.',
      },
      {
        name: 'BasketTakeProfitPips',
        defaultVal: '15 – 25 pips (100% Basket Win Rate)',
        desc: 'Closes the entire open cTrader grid basket once net floating profit reaches 15–25 pips on total volume (exits on 30%–40% retracement).',
      },
    ],
    changelog: [
      {
        version: 'v1.0.0',
        date: 'Dec 2026',
        notes:
          'Initial cTrader Automate (.NET 6 · AccessRights.None) Grid cBot release calibrated on 01/2020–12/2026 G10 cross-pair stationarity study, Fixed-Lot 500-pip grid engine, and TAKEPROFIT_CODE ECDSA P-256 license guard.',
      },
    ],
    documents: [
      {
        id: 'doc-cmr-quant-report',
        title: 'Quantitative Research: Cross-Pair Mean-Reversion & 500-Pip Grid Capital Study 2020–2026 (PDF)',
        type: 'Risk Report',
        googleDriveUrl: '',
        description:
          'Full 5-page quantitative report covering Triangular Arbitrage verification, 10-pip risk-normalized lot sizing, Ornstein–Uhlenbeck / Hurst / ADF criteria, 2020–2026 pair rankings, and 500-pip Fixed-Lot capital tables.',
      },
    ],
    faqs: [
      {
        q: 'How does CrossPair MeanReversion achieve a 100% Win Rate?',
        a: 'As a Fixed-Lot Non-Martingale Grid cBot on stationary non-USD cross pairs (EUR/GBP, AUD/NZD, AUD/CAD), it never takes individual stop-outs inside the 500-pip equilibrium range and closes each grid cycle via Basket Take Profit (15–25 net pips) once price retraces 30%–40% toward the mean — yielding 100% closed-basket win rate. Maintaining the recommended 1.5× safety capital buffer is essential to absorb floating drawdown.',
      },
      {
        q: 'Which platform does CrossPair MeanReversion run on?',
        a: 'It is built natively for cTrader Automate (.NET 6, .algo file) with AccessRights.None — zero Full Access security warning, compatible with both cTrader Desktop and cTrader Cloud Execution using the unified TAKEPROFIT_CODE license key.',
      },
      {
        q: 'What is the minimum capital required for the 500-pip Fixed-Lot Grid?',
        a: 'For a single pair at Fixed Lot 0.01 (Sparse 50p grid with 1.5× safety buffer): AUD/NZD ~$225, AUD/CAD ~$285, EUR/GBP ~$530. For the diversified 3-pair portfolio (EUR/GBP + AUD/NZD + AUD/CAD): ~$800–$900 (50p grid) or ~$1,500–$1,700 (25p dense grid).',
      },
      {
        q: 'Does CrossPair MeanReversion use Martingale lot multiplication?',
        a: 'No. It uses a strict Fixed-Lot 0.01 grid (linear arithmetic drawdown, zero exponential Martingale multiplier) combined with ADX(14) < 25 filtering and 15–25 pip Basket Take Profit.',
      },
    ],
  },
  {
    id: 'algo-macro-spread-overlay',
    slug: 'macro-rate-spread-overlay-ctrader',
    name: 'Multi-Asset Macro & Rate Spread Overlay',
    logoUrl: '/bots/macro-spread-overlay.svg',
    category: 'Indicator',
    platform: 'cTrader (.NET 6)',
    version: 'v2.4.0',
    timeframe: 'H4 – D1',
    markets: 'GBP/USD, EUR/USD, XAU/USD',
    tagline:
      'Plot live Sovereign 2Y Yield Spreads, Fair Value Equilibrium Bands, and Mispricing Z-Score directly on your cTrader chart.',
    description:
      'Designed for macro swing traders who align technical structure with sovereign bond rate differentials (UK2Y-US2Y, DE2Y-US2Y, US10Y TIPS). Imports CSV feeds directly from TAKEPROFIT Macro Terminal and highlights +1.5σ / -1.5σ institutional mispricing extremes.',
    features: [
      'Real-time Fair Value Equilibrium channel & Mispricing Gap HUD (in pips / $)',
      'Rolling Pearson correlation r(16) and ±1.5σ Z-Score extreme alert banners',
      'Direct CSV sync with takeprofit.cloud/macro-terminal',
      'Zero-repaint H4/D1 calculation with minimal CPU footprint',
    ],
    metrics: {
      winRate: '68.4%',
      profitFactor: '2.15',
      maxDrawdown: '4.2%',
      avgRR: '1 : 2.6',
    },
    googleDriveUrl: 'https://drive.google.com/drive/folders/1TAKEPROFIT-MACRO-OVERLAY-TRIAL',
    trialDays: 14,
    fileName: 'TP_MacroSpreadOverlay_v2.4.0.algo',
    fileSize: '428 KB',
    licenseProductId: 'TAKEPROFIT_CODE',
    rating: 4.9,
    downloads: 1480,
    priceLabel: 'Free Download & Backtest · Live via PayPal License',
    author: 'NGUYEN DAT',
    documents: [
      {
        id: 'doc-macro-guide',
        title: 'User Manual & CSV Yield Feed Setup (PDF)',
        type: 'User Guide',
        googleDriveUrl: '',
        description: 'Step-by-step installation guide, chart template setup, and Z-Score alert parameters for cTrader.',
      },
      {
        id: 'doc-macro-backtest',
        title: 'Historical Fair-Value Deviation Study 2024–2026 (PDF)',
        type: 'Backtest',
        googleDriveUrl: '',
        description: 'Statistical evaluation of ±1.5σ sovereign yield spread mispricing signals on GBP/USD, EUR/USD, and XAU/USD.',
      },
    ],
    featured: true,
    updatedAt: 'Dec 2026',
  },
  {
    id: 'algo-gbpusd-alchemist',
    slug: 'gbpusd-yield-spread-swing-alchemist',
    name: 'GBP/USD Yield Spread Swing Alchemist',
    logoUrl: '/bots/gbpusd-alchemist.svg',
    category: 'cBot',
    platform: 'cTrader (.NET 6)',
    version: 'v3.1.2',
    timeframe: 'H1 – H4',
    markets: 'GBP/USD',
    tagline:
      'Automated swing cBot combining Smart Money Liquidity Sweeps with UK2Y–US2Y sovereign rate-spread directional bias.',
    description:
      'Executes high-probability London & New York swing entries on GBP/USD only when H4 CHoCH/Order Block structure aligns with UK-US yield momentum. Built with strict fixed-fraction position sizing (0.25%–1.0%) and zero Martingale or Grid logic.',
    features: [
      'Macro Yield Spread directional filter prevents counter-macro whipsaws',
      'Automated structural Stop Loss + breakeven & partial take-profit management',
      'ECDSA P-256 safe license guard: never force-closes open positions on expiry',
      'Built-in CPI / FOMC / BoE high-impact news pause filter',
    ],
    metrics: {
      winRate: '61.2%',
      profitFactor: '2.38',
      maxDrawdown: '5.1%',
      avgRR: '1 : 2.9',
    },
    googleDriveUrl: 'https://drive.google.com/drive/folders/1TAKEPROFIT-GBPUSD-ALCHEMIST-TRIAL',
    trialDays: 14,
    fileName: 'TP_GBPUSD_Alchemist_v3.1.2.algo',
    fileSize: '612 KB',
    licenseProductId: 'TAKEPROFIT_CODE',
    rating: 4.8,
    downloads: 1120,
    priceLabel: 'Free Download & Backtest · Live via PayPal License',
    author: 'NGUYEN DAT',
    documents: [
      {
        id: 'doc-gbp-backtest',
        title: 'GBP/USD Tick-Data Backtest Report 2023–2026 (PDF)',
        type: 'Backtest',
        googleDriveUrl: '',
        description: 'cTrader 99.9% tick-data backtest with IC Markets Raw ECN spread simulation and fixed 0.5% risk per trade.',
      },
      {
        id: 'doc-gbp-guide',
        title: 'Setup Guide & Recommended Setfiles (PDF)',
        type: 'User Guide',
        googleDriveUrl: '',
        description: 'Installation steps, session filter settings, and prop-firm risk parameters.',
      },
    ],
    featured: true,
    updatedAt: 'Dec 2026',
  },
  {
    id: 'algo-xauusd-tips-sniper',
    slug: 'xauusd-real-yield-session-sniper',
    name: 'XAU/USD Real-Yield & Session Sniper',
    logoUrl: '/bots/xauusd-tips-sniper.svg',
    category: 'cBot',
    platform: 'cTrader (.NET 6)',
    version: 'v2.8.0',
    timeframe: 'M15 – H4',
    markets: 'XAU/USD (Spot Gold)',
    tagline:
      'Precision London–NY overlap Gold execution bot filtered by US 10Y TIPS real yields and Asian session liquidity sweeps.',
    description:
      'Built specifically for Spot Gold volatility on Raw ECN brokers (IC Markets & FxPro). Captures institutional stop-hunts at Asian High/Low boundaries when US real yields confirm directional expansion, with automatic spread-spike protection during rollover.',
    features: [
      'Asian range liquidity sweep detector + London/NY killzone execution window',
      'Real-yield (US10Y TIPS) & DXY divergence confluence scoring',
      'Dynamic ATR trailing stop and hard max-spread entry guard',
      '100% prop-firm compliant: fixed risk per trade, no grid/martingale',
    ],
    metrics: {
      winRate: '58.9%',
      profitFactor: '2.24',
      maxDrawdown: '4.8%',
      avgRR: '1 : 3.1',
    },
    googleDriveUrl: 'https://drive.google.com/drive/folders/1TAKEPROFIT-XAUUSD-SNIPER-TRIAL',
    trialDays: 14,
    fileName: 'TP_XAUUSD_TipsSniper_v2.8.0.algo',
    fileSize: '584 KB',
    licenseProductId: 'TAKEPROFIT_CODE',
    rating: 4.9,
    downloads: 1890,
    priceLabel: 'Free Download & Backtest · Live via PayPal License',
    author: 'NGUYEN DAT',
    documents: [
      {
        id: 'doc-xau-backtest',
        title: 'XAU/USD Spot Gold Backtest & Equity Curve (PDF)',
        type: 'Backtest',
        googleDriveUrl: '',
        description: 'Multi-year London–NY killzone backtest report with dynamic ATR trailing stop and rollover spread guard.',
      },
      {
        id: 'doc-xau-guide',
        title: 'Gold Sniper User Manual & Prop-Firm Guide (PDF)',
        type: 'User Guide',
        googleDriveUrl: '',
        description: 'Complete parameter reference, news pause configuration, and ECDSA P-256 license activation walkthrough.',
      },
    ],
    featured: true,
    updatedAt: 'Dec 2026',
  },
  {
    id: 'algo-prop-risk-guard',
    slug: 'prop-firm-daily-drawdown-equity-guard',
    name: 'Prop-Firm Daily Drawdown & Equity Guard',
    logoUrl: '/bots/prop-risk-guard.svg',
    category: 'Tool',
    platform: 'cTrader (.NET 6)',
    version: 'v1.9.5',
    timeframe: 'All Timeframes',
    markets: 'All FX, Gold & Indices',
    tagline:
      'Automated risk shield that enforces daily loss limits, instant lot-size calculation, and equity lockouts for prop-firm & live accounts.',
    description:
      'Protect your funded account from emotional tilt and accidental daily drawdown breaches. Automatically calculates exact micro-lot sizing from chart Stop Loss distance and locks new entries once your daily loss or profit target is reached.',
    features: [
      'Hard Daily Drawdown circuit breaker (e.g., auto-lock at -1.5% or -2.5%)',
      'One-click on-chart Risk-to-Reward & exact lot-size order panel',
      'Daily profit lock & trailing equity protection mode',
      'Telegram / Email instant alert webhook when thresholds trigger',
    ],
    metrics: {
      winRate: 'Risk Tool',
      profitFactor: '0 Breaches',
      maxDrawdown: 'Capped',
      avgRR: 'Custom',
    },
    googleDriveUrl: 'https://drive.google.com/drive/folders/1TAKEPROFIT-PROP-RISK-GUARD-TRIAL',
    trialDays: 30,
    fileName: 'TP_PropRiskGuard_v1.9.5.algo',
    fileSize: '340 KB',
    licenseProductId: 'TAKEPROFIT_CODE',
    rating: 5.0,
    downloads: 2340,
    priceLabel: 'Free 30D Trial · VIP via IB',
    author: 'NGUYEN DAT',
    documents: [
      {
        id: 'doc-risk-guide',
        title: 'Prop-Firm Drawdown Shield User Manual (PDF)',
        type: 'User Guide',
        googleDriveUrl: '',
        description: 'How to configure daily loss lockouts, equity trailing protection, and instant lot-size calculation.',
      },
    ],
    featured: false,
    updatedAt: 'Dec 2026',
  },
];

const KEY_ARTICLES = 'tp_cms_articles_v1';
const KEY_DELETED_ARTICLES = 'tp_cms_deleted_articles_v1';
const KEY_BROKERS = 'tp_cms_brokers_v1';
const KEY_DELETED_BROKERS = 'tp_cms_deleted_brokers_v1';
const KEY_ALGOBOTS = 'tp_cms_algobots_v1';
const CMS_EVENT = 'tp-cms-updated';

let cloudSyncedOnce = false;

function readJson<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson(key: string, value: unknown) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(key, JSON.stringify(value));
    window.dispatchEvent(new Event(CMS_EVENT));
  } catch {}
}

// ==================== SUPABASE ROW MAPPERS ====================
function articleToRow(a: Article) {
  return {
    slug: a.slug,
    title: a.title,
    excerpt: a.excerpt,
    category_slug: a.categorySlug,
    category_name: a.categoryName,
    date: a.date,
    read_minutes: a.readMinutes,
    author: a.author,
    author_role: a.authorRole,
    sources_count: a.sourcesCount,
    sponsored: Boolean(a.sponsored),
    starter_order: a.starterOrder ?? null,
    visual_type: a.visualType,
    sections: a.sections,
    faqs: a.faqs ?? [],
    sources: a.sources ?? [],
    is_deleted: false,
    updated_at: new Date().toISOString(),
  };
}

function rowToArticle(r: Record<string, unknown>): Article {
  return {
    slug: String(r.slug),
    title: String(r.title),
    excerpt: String(r.excerpt || ''),
    categorySlug: String(r.category_slug || 'forex-academy'),
    categoryName: String(r.category_name || 'Forex Trading Academy'),
    date: String(r.date || ''),
    readMinutes: Number(r.read_minutes || 6),
    author: String(r.author || 'NGUYEN DAT'),
    authorRole: String(r.author_role || 'Founder — TAKEPROFIT'),
    sourcesCount: Number(r.sources_count || 3),
    sponsored: Boolean(r.sponsored),
    starterOrder: typeof r.starter_order === 'number' ? r.starter_order : undefined,
    visualType: (r.visual_type as Article['visualType']) || 'macro',
    sections: Array.isArray(r.sections) ? (r.sections as Article['sections']) : [],
    faqs: Array.isArray(r.faqs) ? (r.faqs as Article['faqs']) : [],
    sources: Array.isArray(r.sources) ? (r.sources as Article['sources']) : [],
  };
}

function brokerToRow(b: Broker) {
  return {
    id: b.id,
    slug: b.slug,
    name: b.name,
    short_code: b.shortCode,
    brand_bg: b.brandBg,
    brand_fg: b.brandFg,
    brand_accent: b.brandAccent ?? null,
    logo_url: b.logoUrl ?? null,
    trader_ref_url: b.traderRefUrl ?? null,
    ib_ref_url: b.ibRefUrl ?? null,
    ib_badge: b.ibBadge ?? null,
    ib_highlights: b.ibHighlights ?? [],
    tp_score: b.tpScore,
    tp_reviews: b.tpReviews,
    tp_url: b.tpUrl,
    fpa_score: b.fpaScore,
    fpa_reviews: b.fpaReviews,
    fpa_url: b.fpaUrl,
    overall_score: b.overallScore,
    founded: b.founded,
    headquarters: b.headquarters,
    licenses: b.licenses,
    min_deposit: b.minDeposit,
    max_leverage: b.maxLeverage,
    spread_from: b.spreadFrom,
    platforms: b.platforms,
    status: b.status,
    warning_note: b.warningNote ?? null,
    featured: Boolean(b.featured),
    summary: b.summary,
    pros: b.pros,
    cons: b.cons,
    account_types: b.accountTypes,
    is_deleted: false,
    updated_at: new Date().toISOString(),
  };
}

function rowToBroker(r: Record<string, unknown>): Broker {
  return {
    id: String(r.id),
    slug: String(r.slug),
    name: String(r.name),
    shortCode: String(r.short_code || 'BRK'),
    brandBg: String(r.brand_bg || '#0b0e14'),
    brandFg: String(r.brand_fg || '#00e676'),
    brandAccent: r.brand_accent ? String(r.brand_accent) : undefined,
    logoUrl: r.logo_url ? String(r.logo_url) : undefined,
    traderRefUrl: r.trader_ref_url ? String(r.trader_ref_url) : undefined,
    ibRefUrl: r.ib_ref_url ? String(r.ib_ref_url) : undefined,
    ibBadge: r.ib_badge ? String(r.ib_badge) : undefined,
    ibHighlights: Array.isArray(r.ib_highlights) ? (r.ib_highlights as string[]) : undefined,
    tpScore: r.tp_score !== null && r.tp_score !== undefined ? Number(r.tp_score) : null,
    tpReviews: Number(r.tp_reviews || 0),
    tpUrl: String(r.tp_url || ''),
    fpaScore: r.fpa_score !== null && r.fpa_score !== undefined ? Number(r.fpa_score) : null,
    fpaReviews: Number(r.fpa_reviews || 0),
    fpaUrl: String(r.fpa_url || ''),
    overallScore: Number(r.overall_score || 4.0),
    founded: Number(r.founded || 2010),
    headquarters: String(r.headquarters || ''),
    licenses: Array.isArray(r.licenses) ? (r.licenses as string[]) : [],
    minDeposit: String(r.min_deposit || '100 USD'),
    maxLeverage: String(r.max_leverage || '1:500'),
    spreadFrom: String(r.spread_from || '0.0 pip'),
    platforms: Array.isArray(r.platforms) ? (r.platforms as string[]) : [],
    status: (r.status as Broker['status']) || 'active',
    warningNote: r.warning_note ? String(r.warning_note) : undefined,
    featured: Boolean(r.featured),
    summary: String(r.summary || ''),
    pros: Array.isArray(r.pros) ? (r.pros as string[]) : [],
    cons: Array.isArray(r.cons) ? (r.cons as string[]) : [],
    accountTypes: Array.isArray(r.account_types)
      ? (r.account_types as Broker['accountTypes'])
      : [],
  };
}

function botToRow(bot: AlgoBotItem) {
  return {
    id: bot.id,
    slug: bot.slug,
    name: bot.name,
    logo_url: bot.logoUrl ?? null,
    category: bot.category,
    platform: bot.platform,
    version: bot.version,
    timeframe: bot.timeframe,
    markets: bot.markets,
    tagline: bot.tagline,
    description: bot.description,
    features: bot.features,
    metrics: bot.metrics,
    google_drive_url: bot.googleDriveUrl,
    setup_parameter_url: bot.setupParameterUrl ?? null,
    setup_parameter_file_name: bot.setupParameterFileName ?? null,
    trial_days: bot.trialDays,
    file_name: bot.fileName,
    file_size: bot.fileSize,
    license_product_id: bot.licenseProductId ?? null,
    documents: bot.documents ?? [],
    rating: bot.rating ?? 4.9,
    downloads: bot.downloads ?? 320,
    price_label: bot.priceLabel ?? `Free ${bot.trialDays}D Trial · VIP via IB`,
    is_active: bot.active !== false,
    featured: Boolean(bot.featured),
    updated_at: new Date().toISOString(),
  };
}

function rowToBot(r: Record<string, unknown>): AlgoBotItem {
  const m = (r.metrics || {}) as Record<string, string>;
  return {
    id: String(r.id),
    slug: String(r.slug),
    name: String(r.name),
    logoUrl: r.logo_url ? String(r.logo_url) : undefined,
    category: (r.category as AlgoBotItem['category']) || 'cBot',
    platform: (r.platform as AlgoBotItem['platform']) || 'cTrader (.NET 6)',
    version: String(r.version || 'v1.0.0'),
    timeframe: String(r.timeframe || 'H1 – H4'),
    markets: String(r.markets || ''),
    tagline: String(r.tagline || ''),
    description: String(r.description || ''),
    features: Array.isArray(r.features) ? (r.features as string[]) : [],
    metrics: {
      winRate: m.winRate || '60%',
      profitFactor: m.profitFactor || '2.0',
      maxDrawdown: m.maxDrawdown || '5%',
      avgRR: m.avgRR || '1 : 2.5',
    },
    googleDriveUrl: String(r.google_drive_url || ''),
    setupParameterUrl: r.setup_parameter_url ? String(r.setup_parameter_url) : undefined,
    setupParameterFileName: r.setup_parameter_file_name ? String(r.setup_parameter_file_name) : undefined,
    trialDays: Number(r.trial_days || 14),
    fileName: String(r.file_name || ''),
    fileSize: String(r.file_size || ''),
    licenseProductId: r.license_product_id ? String(r.license_product_id) : undefined,
    documents: Array.isArray(r.documents) ? (r.documents as AlgoBotDocument[]) : [],
    rating: r.rating !== null && r.rating !== undefined ? Number(r.rating) : 4.9,
    downloads: r.downloads !== null && r.downloads !== undefined ? Number(r.downloads) : 320,
    priceLabel: r.price_label ? String(r.price_label) : undefined,
    author: 'NGUYEN DAT',
    active: r.is_active !== false,
    featured: Boolean(r.featured),
    updatedAt: r.updated_at
      ? new Date(String(r.updated_at)).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
      : 'Dec 2026',
  };
}

// ==================== SUPABASE CLOUD SYNC ====================
export async function syncCmsFromSupabase(): Promise<{
  connected: boolean;
  articlesCount: number;
  brokersCount: number;
  botsCount: number;
}> {
  let connected = false;
  let articlesCount = 0;
  let brokersCount = 0;
  let botsCount = 0;

  try {
    const [artRes, brkRes, botRes] = await Promise.all([
      supabase.from('cms_articles').select('*').order('updated_at', { ascending: false }),
      supabase.from('cms_brokers').select('*').order('updated_at', { ascending: false }),
      supabase.from('cms_algo_bots').select('*').order('updated_at', { ascending: false }),
    ]);

    if (!artRes.error && Array.isArray(artRes.data)) {
      connected = true;
      const activeRows = artRes.data.filter((r) => !r.is_deleted).map(rowToArticle);
      const deletedSlugs = artRes.data.filter((r) => r.is_deleted).map((r) => String(r.slug));
      articlesCount = activeRows.length;
      if (activeRows.length > 0 || deletedSlugs.length > 0) {
        writeJson(KEY_ARTICLES, activeRows);
        writeJson(KEY_DELETED_ARTICLES, deletedSlugs);
      }
    }

    if (!brkRes.error && Array.isArray(brkRes.data)) {
      connected = true;
      const activeRows = brkRes.data.filter((r) => !r.is_deleted).map(rowToBroker);
      const deletedIds = brkRes.data.filter((r) => r.is_deleted).map((r) => String(r.id));
      brokersCount = activeRows.length;
      if (activeRows.length > 0 || deletedIds.length > 0) {
        writeJson(KEY_BROKERS, activeRows);
        writeJson(KEY_DELETED_BROKERS, deletedIds);
      }
    }

    if (!botRes.error && Array.isArray(botRes.data)) {
      connected = true;
      botsCount = botRes.data.length;
      if (botRes.data.length > 0) {
        writeJson(KEY_ALGOBOTS, botRes.data.map(rowToBot));
      }
    }
  } catch {
    // Graceful offline / pre-migration fallback
  }

  return { connected, articlesCount, brokersCount, botsCount };
}

export async function pushAllLocalToSupabase(): Promise<{ ok: boolean; message: string }> {
  try {
    const allArts = getAllArticles().map(articleToRow);
    const allBrks = getAllBrokers().map(brokerToRow);
    const allBots = getAllAlgoBots().map(botToRow);

    const [aRes, bRes, botRes] = await Promise.all([
      supabase.from('cms_articles').upsert(allArts, { onConflict: 'slug' }),
      supabase.from('cms_brokers').upsert(allBrks, { onConflict: 'id' }),
      supabase.from('cms_algo_bots').upsert(allBots, { onConflict: 'id' }),
    ]);

    const firstErr = aRes.error || bRes.error || botRes.error;
    if (firstErr) {
      return { ok: false, message: firstErr.message };
    }
    return {
      ok: true,
      message: `Synced ${allArts.length} articles, ${allBrks.length} brokers & ${allBots.length} algo bots to Supabase!`,
    };
  } catch (err) {
    return {
      ok: false,
      message: err instanceof Error ? err.message : 'Supabase sync failed.',
    };
  }
}

export async function checkSupabaseSchemaHealth(): Promise<{
  tablesReady: boolean;
  details: Record<string, boolean>;
}> {
  const details: Record<string, boolean> = {
    profiles: false,
    cms_articles: false,
    cms_brokers: false,
    cms_algo_bots: false,
    ctrader_licenses: false,
  };

  await Promise.all(
    Object.keys(details).map(async (table) => {
      try {
        const { error } = await supabase.from(table).select('*', { head: true, count: 'exact' });
        details[table] = !error;
      } catch {
        details[table] = false;
      }
    })
  );

  const tablesReady =
    details.cms_articles && details.cms_brokers && details.cms_algo_bots;
  return { tablesReady, details };
}

function ensureInitialCloudSync() {
  if (typeof window === 'undefined' || cloudSyncedOnce) return;
  cloudSyncedOnce = true;
  void syncCmsFromSupabase();
}

// ==================== ARTICLES CMS ====================
export function getAllArticles(): Article[] {
  const custom = readJson<Article[]>(KEY_ARTICLES, []);
  const deleted = new Set(readJson<string[]>(KEY_DELETED_ARTICLES, []));
  const customMap = new Map(custom.map((a) => [a.slug, a]));

  const merged: Article[] = [];
  const builtinSlugs = new Set(ARTICLES.map((a) => a.slug));
  for (const a of custom) {
    if (!builtinSlugs.has(a.slug) && !deleted.has(a.slug)) {
      merged.push(a);
    }
  }
  for (const base of ARTICLES) {
    if (deleted.has(base.slug)) continue;
    merged.push(customMap.get(base.slug) ?? base);
  }
  return merged;
}

export function findMergedArticleBySlug(slug: string): Article | undefined {
  return getAllArticles().find((a) => a.slug === slug);
}

export function saveCmsArticle(article: Article) {
  const custom = readJson<Article[]>(KEY_ARTICLES, []);
  const deleted = readJson<string[]>(KEY_DELETED_ARTICLES, []).filter((s) => s !== article.slug);
  const idx = custom.findIndex((a) => a.slug === article.slug);
  if (idx >= 0) {
    custom[idx] = article;
  } else {
    custom.unshift(article);
  }
  writeJson(KEY_DELETED_ARTICLES, deleted);
  writeJson(KEY_ARTICLES, custom);

  void supabase
    .from('cms_articles')
    .upsert(articleToRow(article), { onConflict: 'slug' })
    .then(() => {});
}

export function deleteCmsArticle(slug: string) {
  const custom = readJson<Article[]>(KEY_ARTICLES, []).filter((a) => a.slug !== slug);
  const deleted = Array.from(new Set([...readJson<string[]>(KEY_DELETED_ARTICLES, []), slug]));
  writeJson(KEY_ARTICLES, custom);
  writeJson(KEY_DELETED_ARTICLES, deleted);

  void supabase
    .from('cms_articles')
    .upsert(
      { slug, title: slug, is_deleted: true, updated_at: new Date().toISOString() },
      { onConflict: 'slug' }
    )
    .then(() => {});
}

// ==================== BROKERS CMS ====================
export function getAllBrokers(): Broker[] {
  const custom = readJson<Broker[]>(KEY_BROKERS, []);
  const deleted = new Set(readJson<string[]>(KEY_DELETED_BROKERS, []));
  const customMap = new Map(custom.map((b) => [b.id, b]));

  const merged: Broker[] = [];
  const builtinIds = new Set(BROKERS.map((b) => b.id));
  for (const b of custom) {
    if (!builtinIds.has(b.id) && !deleted.has(b.id)) {
      merged.push(b);
    }
  }
  for (const base of BROKERS) {
    if (deleted.has(base.id)) continue;
    merged.push(customMap.get(base.id) ?? base);
  }
  return merged;
}

export function saveCmsBroker(broker: Broker) {
  const custom = readJson<Broker[]>(KEY_BROKERS, []);
  const deleted = readJson<string[]>(KEY_DELETED_BROKERS, []).filter((id) => id !== broker.id);
  const idx = custom.findIndex((b) => b.id === broker.id);
  if (idx >= 0) {
    custom[idx] = broker;
  } else {
    custom.unshift(broker);
  }
  writeJson(KEY_DELETED_BROKERS, deleted);
  writeJson(KEY_BROKERS, custom);

  void supabase
    .from('cms_brokers')
    .upsert(brokerToRow(broker), { onConflict: 'id' })
    .then(() => {});
}

export function deleteCmsBroker(id: string) {
  const existing = getAllBrokers().find((b) => b.id === id);
  const custom = readJson<Broker[]>(KEY_BROKERS, []).filter((b) => b.id !== id);
  const deleted = Array.from(new Set([...readJson<string[]>(KEY_DELETED_BROKERS, []), id]));
  writeJson(KEY_BROKERS, custom);
  writeJson(KEY_DELETED_BROKERS, deleted);

  void supabase
    .from('cms_brokers')
    .upsert(
      {
        id,
        slug: existing?.slug || `deleted-${id}`,
        name: existing?.name || id,
        is_deleted: true,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'id' }
    )
    .then(() => {});
}

// ==================== ALGO / BOT TRADE CMS ====================
const KEY_DELETED_ALGOBOTS = 'tp_cms_deleted_algobots_v1';

export function getAllAlgoBots(): AlgoBotItem[] {
  const stored = readJson<AlgoBotItem[] | null>(KEY_ALGOBOTS, null);
  const deleted = new Set(readJson<string[]>(KEY_DELETED_ALGOBOTS, []));

  if (stored && Array.isArray(stored) && stored.length > 0) {
    const defaultById = new Map(DEFAULT_ALGO_BOTS.map((b) => [b.id, b]));
    const storedById = new Map(stored.map((b) => [b.id, b]));
    const merged: AlgoBotItem[] = [];

    // 1. Include newly added built-in bots that are not yet in Supabase/localStorage (and not deleted)
    for (const def of DEFAULT_ALGO_BOTS) {
      if (!storedById.has(def.id) && !deleted.has(def.id)) {
        merged.push(def);
      }
    }

    // 2. Include all stored/Supabase bots (preserving Admin overrides, active/hidden status, Google Drive links, PDFs)
    for (const b of stored) {
      if (deleted.has(b.id)) continue;
      const def = defaultById.get(b.id);
      const isCmr = b.id === 'algo-crosspair-meanreversion';
      const resolvedLogo =
        isCmr && (!b.logoUrl || b.logoUrl.endsWith('/crosspair-meanreversion.svg'))
          ? def?.logoUrl
          : b.logoUrl || def?.logoUrl;
      merged.push({
        ...b,
        logoUrl: resolvedLogo,
        ...(isCmr && b.timeframe === 'H1 – D1' ? { timeframe: 'M1' } : {}),
      });
    }

    return merged;
  }
  return DEFAULT_ALGO_BOTS.filter((b) => !deleted.has(b.id));
}

export function saveCmsAlgoBot(bot: AlgoBotItem) {
  const deleted = readJson<string[]>(KEY_DELETED_ALGOBOTS, []).filter((id) => id !== bot.id);
  writeJson(KEY_DELETED_ALGOBOTS, deleted);

  const current = [...getAllAlgoBots()];
  const idx = current.findIndex((b) => b.id === bot.id);
  if (idx >= 0) {
    current[idx] = bot;
  } else {
    current.unshift(bot);
  }
  writeJson(KEY_ALGOBOTS, current);

  void supabase
    .from('cms_algo_bots')
    .upsert(botToRow(bot), { onConflict: 'id' })
    .then(() => {});
}

export function deleteCmsAlgoBot(id: string) {
  const deleted = Array.from(new Set([...readJson<string[]>(KEY_DELETED_ALGOBOTS, []), id]));
  writeJson(KEY_DELETED_ALGOBOTS, deleted);

  const next = getAllAlgoBots().filter((b) => b.id !== id);
  writeJson(KEY_ALGOBOTS, next);

  void supabase
    .from('cms_algo_bots')
    .delete()
    .eq('id', id)
    .then(() => {});
}

export function resetAllCmsData() {
  if (typeof window === 'undefined') return;
  [KEY_ARTICLES, KEY_DELETED_ARTICLES, KEY_BROKERS, KEY_DELETED_BROKERS, KEY_ALGOBOTS].forEach(
    (k) => {
      try {
        localStorage.removeItem(k);
      } catch {}
    }
  );
  window.dispatchEvent(new Event(CMS_EVENT));
}

export function exportCmsBundle(): string {
  return JSON.stringify(
    {
      exportedAt: new Date().toISOString(),
      version: 1,
      articles: readJson<Article[]>(KEY_ARTICLES, []),
      deletedArticles: readJson<string[]>(KEY_DELETED_ARTICLES, []),
      brokers: readJson<Broker[]>(KEY_BROKERS, []),
      deletedBrokers: readJson<string[]>(KEY_DELETED_BROKERS, []),
      algoBots: getAllAlgoBots(),
    },
    null,
    2
  );
}

export function importCmsBundle(rawJson: string): { ok: boolean; message: string } {
  try {
    const parsed = JSON.parse(rawJson);
    if (Array.isArray(parsed.articles)) writeJson(KEY_ARTICLES, parsed.articles);
    if (Array.isArray(parsed.deletedArticles))
      writeJson(KEY_DELETED_ARTICLES, parsed.deletedArticles);
    if (Array.isArray(parsed.brokers)) writeJson(KEY_BROKERS, parsed.brokers);
    if (Array.isArray(parsed.deletedBrokers)) writeJson(KEY_DELETED_BROKERS, parsed.deletedBrokers);
    if (Array.isArray(parsed.algoBots)) writeJson(KEY_ALGOBOTS, parsed.algoBots);
    return { ok: true, message: 'CMS backup imported successfully.' };
  } catch (err) {
    return {
      ok: false,
      message: `Invalid JSON backup: ${err instanceof Error ? err.message : String(err)}`,
    };
  }
}

// ==================== REACTIVE REACT HOOKS ====================
export function useCmsArticles(): Article[] {
  const [items, setItems] = useState<Article[]>(() => getAllArticles());
  useEffect(() => {
    ensureInitialCloudSync();
    const refresh = () => setItems(getAllArticles());
    window.addEventListener(CMS_EVENT, refresh);
    window.addEventListener('storage', refresh);
    return () => {
      window.removeEventListener(CMS_EVENT, refresh);
      window.removeEventListener('storage', refresh);
    };
  }, []);
  return items;
}

export function useCmsBrokers(): Broker[] {
  const [items, setItems] = useState<Broker[]>(() => getAllBrokers());
  useEffect(() => {
    ensureInitialCloudSync();
    const refresh = () => setItems(getAllBrokers());
    window.addEventListener(CMS_EVENT, refresh);
    window.addEventListener('storage', refresh);
    return () => {
      window.removeEventListener(CMS_EVENT, refresh);
      window.removeEventListener('storage', refresh);
    };
  }, []);
  return items;
}

export function useCmsAlgoBots(): AlgoBotItem[] {
  const [items, setItems] = useState<AlgoBotItem[]>(() => getAllAlgoBots());
  useEffect(() => {
    ensureInitialCloudSync();
    const refresh = () => setItems(getAllAlgoBots());
    window.addEventListener(CMS_EVENT, refresh);
    window.addEventListener('storage', refresh);
    return () => {
      window.removeEventListener(CMS_EVENT, refresh);
      window.removeEventListener('storage', refresh);
    };
  }, []);
  return items;
}
