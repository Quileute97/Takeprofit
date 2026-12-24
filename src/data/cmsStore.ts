import { useEffect, useState } from 'react';
import { ARTICLES, type Article } from './articles';
import { BROKERS, type Broker } from './brokers';

export interface AlgoBotItem {
  id: string;
  slug: string;
  name: string;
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
  trialDays: number;
  fileName: string;
  fileSize: string;
  licenseProductId?: string;
  featured?: boolean;
  updatedAt: string;
}

export const DEFAULT_ALGO_BOTS: AlgoBotItem[] = [
  {
    id: 'algo-macro-spread-overlay',
    slug: 'macro-rate-spread-overlay-ctrader',
    name: 'Multi-Asset Macro & Rate Spread Overlay',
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
    licenseProductId: 'MACRO_SPREAD_OVERLAY',
    featured: true,
    updatedAt: 'Dec 2026',
  },
  {
    id: 'algo-gbpusd-alchemist',
    slug: 'gbpusd-yield-spread-swing-alchemist',
    name: 'GBP/USD Yield Spread Swing Alchemist',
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
    licenseProductId: 'GBPUSD_ALCHEMIST',
    featured: true,
    updatedAt: 'Dec 2026',
  },
  {
    id: 'algo-xauusd-tips-sniper',
    slug: 'xauusd-real-yield-session-sniper',
    name: 'XAU/USD Real-Yield & Session Sniper',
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
    licenseProductId: 'XAUUSD_TIPS_SNIPER',
    featured: true,
    updatedAt: 'Dec 2026',
  },
  {
    id: 'algo-prop-risk-guard',
    slug: 'prop-firm-daily-drawdown-equity-guard',
    name: 'Prop-Firm Daily Drawdown & Equity Guard',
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
    licenseProductId: 'PROP_RISK_GUARD',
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

// ==================== ARTICLES CMS ====================
export function getAllArticles(): Article[] {
  const custom = readJson<Article[]>(KEY_ARTICLES, []);
  const deleted = new Set(readJson<string[]>(KEY_DELETED_ARTICLES, []));
  const customMap = new Map(custom.map((a) => [a.slug, a]));

  const merged: Article[] = [];
  // Newest custom articles that are not overrides come first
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
}

export function deleteCmsArticle(slug: string) {
  const custom = readJson<Article[]>(KEY_ARTICLES, []).filter((a) => a.slug !== slug);
  const deleted = Array.from(new Set([...readJson<string[]>(KEY_DELETED_ARTICLES, []), slug]));
  writeJson(KEY_ARTICLES, custom);
  writeJson(KEY_DELETED_ARTICLES, deleted);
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
}

export function deleteCmsBroker(id: string) {
  const custom = readJson<Broker[]>(KEY_BROKERS, []).filter((b) => b.id !== id);
  const deleted = Array.from(new Set([...readJson<string[]>(KEY_DELETED_BROKERS, []), id]));
  writeJson(KEY_BROKERS, custom);
  writeJson(KEY_DELETED_BROKERS, deleted);
}

// ==================== ALGO / BOT TRADE CMS ====================
export function getAllAlgoBots(): AlgoBotItem[] {
  const stored = readJson<AlgoBotItem[] | null>(KEY_ALGOBOTS, null);
  if (stored && Array.isArray(stored) && stored.length > 0) {
    return stored;
  }
  return DEFAULT_ALGO_BOTS;
}

export function saveCmsAlgoBot(bot: AlgoBotItem) {
  const current = [...getAllAlgoBots()];
  const idx = current.findIndex((b) => b.id === bot.id);
  if (idx >= 0) {
    current[idx] = bot;
  } else {
    current.unshift(bot);
  }
  writeJson(KEY_ALGOBOTS, current);
}

export function deleteCmsAlgoBot(id: string) {
  const next = getAllAlgoBots().filter((b) => b.id !== id);
  writeJson(KEY_ALGOBOTS, next);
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
