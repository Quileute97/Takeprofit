import React from 'react';
import type { BookReview } from '../data/books';
import { useI18n } from '../i18n/I18nContext';

/** TAKEPROFIT Bespoke Vector Brand Mark & Wordmark (takeprofit.cloud) */
export const SinvestLogo: React.FC<{ height?: number }> = ({ height = 34 }) => {
  const iconSize = Math.round(height * 1.02);
  return (
    <span className="group inline-flex items-center gap-2.5 select-none" style={{ height }}>
      <span
        className="relative inline-flex shrink-0 items-center justify-center rounded-[10px] shadow-[0_6px_20px_-6px_rgba(124,58,237,0.68)] transition-transform duration-300 group-hover:scale-[1.04]"
        style={{ width: iconSize, height: iconSize }}
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 64 64"
          width={iconSize}
          height={iconSize}
          fill="none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="tp-nav-bg" x1="6" y1="4" x2="58" y2="60" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#191336" />
              <stop offset="55%" stopColor="#0d0a1f" />
              <stop offset="100%" stopColor="#07060d" />
            </linearGradient>
            <linearGradient id="tp-nav-rim" x1="4" y1="4" x2="60" y2="60" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#c4b5fd" stopOpacity="0.85" />
              <stop offset="48%" stopColor="#7c3aed" stopOpacity="0.72" />
              <stop offset="100%" stopColor="#22c55e" stopOpacity="0.78" />
            </linearGradient>
            <linearGradient id="tp-nav-bolt" x1="34" y1="46" x2="50" y2="30" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#8b5cf6" />
              <stop offset="55%" stopColor="#a78bfa" />
              <stop offset="100%" stopColor="#4ade80" />
            </linearGradient>
          </defs>
          <rect x="2" y="2" width="60" height="60" rx="16" fill="url(#tp-nav-bg)" />
          <rect x="2.75" y="2.75" width="58.5" height="58.5" rx="15.25" stroke="url(#tp-nav-rim)" strokeWidth="1.6" />
          <path
            d="M14 19.5C14 17.567 15.567 16 17.5 16H36.5C38.433 16 40 17.567 40 19.5C40 21.433 38.433 23 36.5 23H30.5V45.5C30.5 47.433 28.933 49 27 49C25.067 49 23.5 47.433 23.5 45.5V23H17.5C15.567 23 14 21.433 14 19.5Z"
            fill="#ffffff"
          />
          <path
            d="M35.5 44.5L47.5 32.5M47.5 32.5V41.5M47.5 32.5H38.5"
            stroke="url(#tp-nav-bolt)"
            strokeWidth="5.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="48" cy="19.5" r="4.5" fill="#4ade80" />
          <circle cx="48" cy="19.5" r="8" fill="#22c55e" fillOpacity="0.22" />
        </svg>
      </span>
      <span className="inline-flex items-baseline gap-1">
        <span
          className="font-display font-extrabold tracking-[-0.035em] text-strong"
          style={{ fontSize: height * 0.56, lineHeight: 1 }}
        >
          TAKE<span className="text-aurora">PROFIT</span>
        </span>
        <span
          className="rounded-md border border-accent/30 bg-brand/15 px-1.5 py-0.5 font-mono font-bold text-accent"
          style={{ fontSize: Math.max(9, height * 0.24), lineHeight: 1 }}
        >
          .CLOUD
        </span>
      </span>
    </span>
  );
};

const OFFICIAL_BROKER_LOGO_BY_NAME: Record<string, string> = {
  'global prime': '/brokers/global-prime.png',
  'ic markets': '/brokers/icmarkets.png',
  icmarkets: '/brokers/icmarkets.png',
  nordfx: '/brokers/nordfx.png',
  'fp markets': '/brokers/fp-markets.png',
  exness: '/brokers/exness.jpg',
  pepperstone: '/brokers/pepperstone.png',
  xm: '/brokers/xm.png',
  tickmill: '/brokers/tickmill.jpeg',
  ig: '/brokers/ig.png',
  oanda: '/brokers/oanda.png',
  'interactive brokers': '/brokers/interactive-brokers.png',
  darwinex: '/brokers/darwinex.png',
  dukascopy: '/brokers/dukascopy.png',
  fbs: '/brokers/fbs.png',
  vantage: '/brokers/vantage.png',
  fxpro: '/brokers/fxpro.png',
  avatrade: '/brokers/avatrade.png',
  etoro: '/brokers/etoro.jpg',
  'octa (octafx)': '/brokers/octafx.png',
  octafx: '/brokers/octafx.png',
  tigerwit: '/brokers/quotex-inactive.png',
  'admiral markets': '/brokers/admiral-markets.png',
  admirals: '/brokers/admiral-markets.png',
  fxcm: '/brokers/fxcm.png',
  'go markets': '/brokers/go-markets.jpg',
  axi: '/brokers/axi.png',
  thinkmarkets: '/brokers/thinkmarkets.png',
  'saxo bank': '/brokers/saxo-bank.png',
  'cmc markets': '/brokers/cmc-markets.png',
  plus500: '/brokers/plus500.png',
  fxtm: '/brokers/fxtm.png',
  roboforex: '/brokers/roboforex.png',
  hfm: '/brokers/hfm.jpg',
  hotforex: '/brokers/hfm.jpg',
  swissquote: '/brokers/swissquote.jpg',
  'vt markets': '/brokers/vt-markets.png',
  atfx: '/brokers/atfx.png',
  mitrade: '/brokers/mitrade.png',
  litefinance: '/brokers/litefinance.png',
};

/** Official Forex Broker Logo Badge (with automatic lookup & vector fallback) */
export const BrokerBadge: React.FC<{
  name: string;
  shortCode: string;
  bg: string;
  fg: string;
  logoUrl?: string;
  size?: number;
  radius?: number;
  className?: string;
}> = ({ name, shortCode, bg, fg, logoUrl, size = 44, radius = 11, className = '' }) => {
  const [imgFailed, setImgFailed] = React.useState(false);
  const resolvedLogo =
    logoUrl || OFFICIAL_BROKER_LOGO_BY_NAME[name.trim().toLowerCase()];
  const fontSize =
    shortCode.length >= 4 ? size * 0.25 : shortCode.length === 3 ? size * 0.29 : size * 0.35;

  if (resolvedLogo && !imgFailed) {
    return (
      <span
        className={`relative inline-flex shrink-0 items-center justify-center overflow-hidden bg-white select-none ${className}`}
        style={{
          width: size,
          height: size,
          borderRadius: radius,
        }}
        title={name}
        aria-label={name}
      >
        <img
          src={resolvedLogo}
          alt={name}
          width={size}
          height={size}
          loading="lazy"
          onError={() => setImgFailed(true)}
          className="h-full w-full object-contain"
        />
        <span
          className="pointer-events-none absolute inset-0 shadow-[inset_0_0_0_1px_rgb(15_23_42/0.12)]"
          style={{ borderRadius: radius }}
        />
      </span>
    );
  }

  return (
    <span
      className={`relative inline-grid shrink-0 place-items-center overflow-hidden font-display font-extrabold select-none ${className}`}
      style={{
        width: size,
        height: size,
        borderRadius: radius,
        backgroundColor: bg,
        color: fg,
        fontSize,
        letterSpacing: '-0.03em',
      }}
      title={name}
      aria-label={name}
    >
      {shortCode}
      <span
        className="pointer-events-none absolute inset-0 shadow-[inset_0_0_0_1px_rgb(255_255_255/0.12)]"
        style={{ borderRadius: radius }}
      />
    </span>
  );
};

/** Editorial Vector Illustration for Article Thumbnails */
export const ArticleVisual: React.FC<{
  type: string;
  title?: string;
  className?: string;
}> = ({ type, className = '' }) => {
  const palettes: Record<string, { c1: string; c2: string; accent: string; badge: string }> = {
    backtest: { c1: '#0c1c38', c2: '#080d18', accent: '#7cc8ff', badge: 'BAR REPLAY · BACKTEST' },
    smc: { c1: '#111b3a', c2: '#080b16', accent: '#8ba6ff', badge: 'SMC · BOS & CHoCH' },
    breakout: { c1: '#0b2633', c2: '#070e16', accent: '#38bdf8', badge: 'PRICE ACTION · BREAKOUT' },
    ea: { c1: '#17163b', c2: '#090918', accent: '#a78bfa', badge: 'MQL5 · ALGO TRADING' },
    gold: { c1: '#2b200d', c2: '#0f0c06', accent: '#f4c542', badge: 'XAU/USD · SESSIONS' },
    plan: { c1: '#0d262b', c2: '#071014', accent: '#4ade80', badge: 'TRADING PLAN · SYSTEM' },
    journal: { c1: '#1a2338', c2: '#0a0e18', accent: '#7cc8ff', badge: 'TRADING JOURNAL' },
    divergence: { c1: '#231636', c2: '#0b0814', accent: '#c084fc', badge: 'RSI · MACD DIVERGENCE' },
    propfirm: { c1: '#0f2922', c2: '#06110e', accent: '#34d399', badge: 'PROP FIRM · RISK 0.5%' },
    liquidity: { c1: '#10213d', c2: '#070c17', accent: '#60a5fa', badge: 'LIQUIDITY SWEEP' },
    demo: { c1: '#122238', c2: '#080d17', accent: '#7cc8ff', badge: 'MT5 · DEMO PRACTICE' },
    supply: { c1: '#1f1a3a', c2: '#090814', accent: '#818cf8', badge: 'SUPPLY & DEMAND' },
    psychology: { c1: '#311322', c2: '#11070c', accent: '#fb7185', badge: 'TRADING PSYCHOLOGY' },
    regulator: { c1: '#0f243d', c2: '#070f1a', accent: '#7cc8ff', badge: 'FCA · ASIC · CYSEC' },
    macro: { c1: '#19253d', c2: '#090d18', accent: '#93c5fd', badge: 'MACRO · CPI & FED' },
    stock: { c1: '#0d2b24', c2: '#06120f', accent: '#4ade80', badge: 'VN-INDEX · EQUITIES' },
    legend: { c1: '#2c2110', c2: '#100c06', accent: '#f4c542', badge: 'WALL STREET LEGENDS' },
  };

  const p = palettes[type] ?? palettes.backtest;

  return (
    <div
      className={`art-visual relative h-full w-full overflow-hidden select-none ${className}`}
      style={{
        background: `radial-gradient(85% 90% at 20% 15%, ${p.c1}, ${p.c2} 80%)`,
      }}
    >
      {/* Subtle 24px technical chart grid */}
      <svg className="h-full w-full" viewBox="0 0 400 240" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <defs>
          <pattern id={`g-${type}`} width="32" height="32" patternUnits="userSpaceOnUse">
            <path d="M 32 0 L 0 0 0 32" fill="none" stroke="#ffffff" strokeOpacity="0.05" strokeWidth="1" />
          </pattern>
          <linearGradient id={`area-${type}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={p.accent} stopOpacity="0.30" />
            <stop offset="100%" stopColor={p.accent} stopOpacity="0.0" />
          </linearGradient>
        </defs>
        <rect width="400" height="240" fill={`url(#g-${type})`} />

        {/* Dynamic chart illustration varied by visualType */}
        {type === 'smc' || type === 'liquidity' || type === 'supply' ? (
          <g>
            {/* Demand / Order Block Zone */}
            <rect x="44" y="148" width="312" height="30" rx="4" fill={p.accent} fillOpacity="0.14" stroke={p.accent} strokeOpacity="0.35" strokeDasharray="4 4" />
            <path
              d="M36 188 L88 132 L124 162 L186 92 L228 156 L296 66 L332 94 L368 46"
              fill="none"
              stroke={p.accent}
              strokeWidth="2.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <line x1="88" y1="132" x2="178" y2="132" stroke="#ffffff" strokeOpacity="0.45" strokeDasharray="3 3" />
            <text x="124" y="125" fill={p.accent} fontSize="10" fontWeight="700" fontFamily="Inter Tight, sans-serif">BOS</text>
            <line x1="186" y1="92" x2="285" y2="92" stroke="#ffffff" strokeOpacity="0.45" strokeDasharray="3 3" />
            <text x="225" y="85" fill="#4ade80" fontSize="10" fontWeight="700" fontFamily="Inter Tight, sans-serif">CHoCH</text>
            <circle cx="228" cy="156" r="5" fill={p.accent} />
          </g>
        ) : type === 'regulator' ? (
          <g>
            <path
              d="M200 46 L256 68 V118 C256 156 232 184 200 198 C168 184 144 156 144 118 V68 L200 46 Z"
              fill={p.accent}
              fillOpacity="0.13"
              stroke={p.accent}
              strokeWidth="2.4"
            />
            <path
              d="M180 120 L194 134 L224 102"
              fill="none"
              stroke="#4ade80"
              strokeWidth="4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>
        ) : type === 'gold' ? (
          <g>
            <circle cx="200" cy="126" r="56" fill={p.accent} fillOpacity="0.1" stroke={p.accent} strokeOpacity="0.45" strokeWidth="2" />
            <circle cx="200" cy="126" r="42" fill="none" stroke="#ffffff" strokeOpacity="0.15" strokeDasharray="3 4" />
            <path d="M200 96 V126 L224 140" fill="none" stroke={p.accent} strokeWidth="3.2" strokeLinecap="round" />
            <path d="M40 185 Q120 165 180 140 T360 78" fill="none" stroke={p.accent} strokeOpacity="0.55" strokeWidth="2" />
          </g>
        ) : type === 'psychology' ? (
          <g>
            <path
              d="M36 125 H135 L162 72 L194 182 L226 95 L252 135 H364"
              fill="none"
              stroke={p.accent}
              strokeWidth="2.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <circle cx="194" cy="182" r="5" fill="#fb7185" />
            <circle cx="162" cy="72" r="5" fill="#4ade80" />
          </g>
        ) : (
          <g>
            {/* Area curve + Candlesticks + R:R Position Box */}
            <path
              d="M28 188 L78 164 L126 172 L176 128 L222 140 L276 88 L324 98 L372 56 L372 210 L28 210 Z"
              fill={`url(#area-${type})`}
            />
            <path
              d="M28 188 L78 164 L126 172 L176 128 L222 140 L276 88 L324 98 L372 56"
              fill="none"
              stroke={p.accent}
              strokeWidth="2.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Candlesticks */}
            {[
              { x: 68, h: 28, y: 150, up: true },
              { x: 102, h: 22, y: 158, up: false },
              { x: 136, h: 34, y: 136, up: true },
              { x: 170, h: 30, y: 115, up: true },
              { x: 204, h: 24, y: 126, up: false },
              { x: 238, h: 38, y: 98, up: true },
              { x: 272, h: 32, y: 76, up: true },
            ].map((c, idx) => (
              <g key={idx}>
                <line
                  x1={c.x + 5}
                  y1={c.y - 8}
                  x2={c.x + 5}
                  y2={c.y + c.h + 8}
                  stroke={c.up ? '#4ade80' : '#fb7185'}
                  strokeOpacity="0.7"
                  strokeWidth="1.5"
                />
                <rect
                  x={c.x}
                  y={c.y}
                  width="10"
                  height={c.h}
                  rx="2"
                  fill={c.up ? '#4ade80' : '#fb7185'}
                  fillOpacity="0.85"
                />
              </g>
            ))}
            {/* 2R Profit / Stop box */}
            <rect x="292" y="54" width="66" height="44" rx="4" fill="#4ade80" fillOpacity="0.18" stroke="#4ade80" strokeOpacity="0.5" />
            <rect x="292" y="98" width="66" height="22" rx="4" fill="#fb7185" fillOpacity="0.18" stroke="#fb7185" strokeOpacity="0.5" />
            <text x="304" y="80" fill="#4ade80" fontSize="10" fontWeight="700" fontFamily="Inter Tight, sans-serif">+2.0R TP</text>
          </g>
        )}
      </svg>

      {/* Top-left subtle pill label */}
      <span
        className="pointer-events-none absolute left-3.5 top-3.5 rounded-full border border-white/12 bg-black/45 px-2.5 py-0.5 font-display text-[0.64rem] font-bold tracking-wider uppercase backdrop-blur-md"
        style={{ color: p.accent }}
      >
        {p.badge}
      </span>
    </div>
  );
};

/** 3D Editorial Book Cover Illustration */
export const BookCoverArt: React.FC<{ book: BookReview; className?: string }> = ({
  book,
  className = '',
}) => {
  return (
    <div
      className={`relative flex h-full w-full flex-col justify-between overflow-hidden p-3.5 sm:p-4 select-none ${className}`}
      style={{
        background: `linear-gradient(155deg, ${book.coverBg[0]}, ${book.coverBg[1]})`,
      }}
    >
      {/* Book spine crease & light sheen */}
      <div
        className="pointer-events-none absolute inset-y-0 left-0 w-2.5"
        style={{
          background: 'linear-gradient(90deg, rgba(255,255,255,0.18), rgba(0,0,0,0.35) 60%, transparent)',
        }}
      />
      <div
        className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full blur-2xl"
        style={{ backgroundColor: book.coverAccent, opacity: 0.22 }}
      />

      <div className="relative pl-1.5">
        <span
          className="inline-block rounded-sm px-1.5 py-0.5 font-display text-[0.58rem] font-bold tracking-wider uppercase"
          style={{
            backgroundColor: `${book.coverAccent}22`,
            color: book.coverAccent,
          }}
        >
          {book.categoryLabel}
        </span>
        <p className="mt-2.5 font-display text-[0.88rem] font-extrabold leading-[1.18] text-white sm:text-[0.98rem] line-clamp-4">
          {book.title}
        </p>
      </div>

      {/* Minimal geometric chart motif */}
      <svg className="my-auto h-10 w-full pl-1.5 opacity-65" viewBox="0 0 120 36" fill="none" aria-hidden="true">
        <path
          d="M4 30 L28 22 L48 26 L74 12 L94 16 L116 4"
          stroke={book.coverAccent}
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="116" cy="4" r="3" fill={book.coverAccent} />
      </svg>

      <div className="relative border-t border-white/12 pt-2 pl-1.5">
        <p className="truncate font-display text-[0.68rem] font-semibold text-white/85">
          {book.author}
        </p>
        <p className="mt-0.5 flex items-center gap-1 text-[0.62rem] text-white/60">
          <span style={{ color: '#f4c542' }}>★</span>
          <span className="num font-semibold text-white/85">{book.goodreadsScore}</span>
          <span>Goodreads</span>
        </p>
      </div>
    </div>
  );
};

/** Official Algo / Bot Trade Emblem Badge (supports 4x6 portrait cover or square badge with vector fallback) */
export const AlgoBotLogo: React.FC<{
  name: string;
  category: string;
  logoUrl?: string;
  size?: number;
  portrait?: boolean;
  className?: string;
}> = ({ name, category, logoUrl, size = 60, portrait = false, className = '' }) => {
  const [failed, setFailed] = React.useState(false);

  React.useEffect(() => {
    setFailed(false);
  }, [logoUrl]);

  const width = size;
  const height = portrait ? Math.round(size * 1.5) : size;
  const isSvgPreset = Boolean(logoUrl && /\.svg(\?|$)/i.test(logoUrl));

  const accent =
    category === 'cBot'
      ? '#00e676'
      : category === 'Indicator'
      ? '#00e5ff'
      : category === 'Tool'
      ? '#8ba6ff'
      : '#f5b82e';

  if (logoUrl && !failed) {
    return (
      <span
        className={`relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-tint/15 bg-[#0b0e14] shadow-lg select-none ${className}`}
        style={{
          width,
          height,
          background: isSvgPreset
            ? `radial-gradient(85% 70% at 50% 25%, ${accent}22, #0b0e14 82%)`
            : '#0b0e14',
        }}
        title={name}
      >
        <img
          src={logoUrl}
          alt={name}
          width={width}
          height={height}
          onError={() => setFailed(true)}
          className={
            isSvgPreset && portrait
              ? 'h-full w-full object-contain p-3.5'
              : 'h-full w-full object-cover'
          }
        />
      </span>
    );
  }

  return (
    <span
      className={`relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-2xl border bg-[#0b0e14] font-mono font-extrabold shadow-lg select-none ${className}`}
      style={{
        width,
        height,
        borderColor: `${accent}55`,
        color: accent,
        fontSize: Math.round(width * 0.24),
        background: `radial-gradient(85% 70% at 50% 25%, ${accent}22, #0b0e14 82%)`,
      }}
      title={name}
    >
      {category.slice(0, 4).toUpperCase()}
    </span>
  );
};

/** Official TAKEPROFIT Facebook Group Community Card (Mobile Drawer & Article/Broker Sidebars) */
export const DaoTraderCard: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  const { locale } = useI18n();
  const isVi = locale === 'vi';

  return (
    <a
      href="https://www.facebook.com/groups/1728973975626329"
      target="_blank"
      rel="noopener noreferrer"
      className={`glass glass-hover group relative block overflow-hidden ${
        compact ? '' : 'sm:grid sm:grid-cols-[2fr_3fr]'
      }`}
    >
      <span
        className={`relative block overflow-hidden ${
          compact
            ? 'aspect-[2/1] border-b border-tint/[0.07]'
            : 'aspect-[2/1] sm:aspect-auto sm:min-h-[190px] sm:border-r sm:border-tint/[0.07]'
        }`}
      >
        <div
          className="art-visual absolute inset-0 flex h-full w-full flex-col items-center justify-center p-4 transition-transform duration-500 group-hover:scale-[1.04]"
          style={{
            background: 'radial-gradient(90% 100% at 30% 20%, #1b4d6e, #081021 82%)',
          }}
        >
          <div className="flex flex-col items-center gap-2 rounded-2xl border border-white/15 bg-white/10 px-4 py-2.5 text-center backdrop-blur">
            <img
              src="/brand-logo.jpg"
              alt="TAKEPROFIT Group"
              width={36}
              height={36}
              className="h-9 w-9 rounded-lg object-cover ring-1 ring-white/25"
            />
            <div>
              <span className="block font-display text-sm font-extrabold tracking-tight text-white">
                TAKEPROFIT GROUP
              </span>
              <span className="block text-[0.66rem] font-medium text-[#7cc8ff]">
                MACRO · FOREX · CTRADER ALGO
              </span>
            </div>
          </div>
        </div>
        <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-black/70 py-1 pl-1 pr-2.5 text-[0.7rem] font-semibold text-white">
          <span className="grid h-[18px] w-[18px] place-items-center rounded-full bg-white">
            <svg className="h-[14px] w-[14px]" viewBox="0 0 24 24" fill="#1877F2" aria-hidden="true">
              <path d="M9.101 23.691v-7.98H6.627v-3.667h2.474v-1.58c0-4.085 1.848-5.978 5.858-5.978.401 0 .955.042 1.468.103a8.68 8.68 0 0 1 1.141.195v3.325a8.623 8.623 0 0 0-.653-.036 26.805 26.805 0 0 0-.733-.009c-.707 0-1.259.096-1.675.309a1.686 1.686 0 0 0-.679.622c-.258.42-.374.995-.374 1.752v1.297h3.919l-.386 2.103-.287 1.564h-3.246v8.245C19.396 23.238 24 18.179 24 12.044c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.628 3.874 10.35 9.101 11.647Z" />
            </svg>
          </span>
          Facebook Group
        </span>
      </span>

      <span className={`block ${compact ? 'p-5' : 'px-5 pb-6 pt-4 sm:flex sm:flex-col sm:justify-center sm:p-7'}`}>
        <span className="block font-display text-[1.08rem] font-semibold leading-snug text-strong">
          {isVi ? 'Cộng đồng TAKEPROFIT Chính Thức' : 'Official TAKEPROFIT Community'}
        </span>
        <span className="mt-1.5 flex items-center gap-1.5 text-[0.8rem] text-muted">
          {isVi ? 'Facebook Group · Vĩ mô, Forex & cTrader Algo' : 'Facebook Group · Macro, Forex & cTrader Algo'}
        </span>
        <span className="mt-2.5 block text-[0.86rem] leading-relaxed text-soft">
          {isVi
            ? 'Thảo luận chiến lược vĩ mô lãi suất, nhận công cụ cTrader Algo & hỗ trợ Đối tác IB trực tiếp.'
            : 'Discuss yield-spread macro setups, access cTrader Algo tools & get direct IB support.'}
        </span>
        <span className="mt-4 flex w-full items-center justify-center gap-2 rounded-full bg-[#1877F2] px-5 py-2.5 text-sm font-semibold text-white transition-colors group-hover:bg-[#166fe5]">
          {isVi ? 'Tham gia Group Facebook ↗' : 'Join Official Facebook Group ↗'}
        </span>
      </span>
    </a>
  );
};
