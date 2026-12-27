import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { AlgoBotLogo, BrokerBadge } from '../components/Visuals';
import { SITE_FOUNDER_NAME, SITE_ORIGIN } from '../config/site';
import { CATEGORIES, type Article, type ArticleSection } from '../data/articles';
import type { Broker } from '../data/brokers';
import {
  checkSupabaseSchemaHealth,
  deleteCmsAlgoBot,
  deleteCmsArticle,
  deleteCmsBroker,
  exportCmsBundle,
  importCmsBundle,
  pushAllLocalToSupabase,
  resetAllCmsData,
  saveCmsAlgoBot,
  saveCmsArticle,
  saveCmsBroker,
  syncCmsFromSupabase,
  useCmsAlgoBots,
  useCmsArticles,
  useCmsBrokers,
  type AlgoBotDocument,
  type AlgoBotItem,
} from '../data/cmsStore';
import { useI18n } from '../i18n/I18nContext';
import { SUPABASE_URL } from '../lib/supabase';
import { CtraderLicensePage } from './CtraderLicensePage';

type AdminTab = 'overview' | 'articles' | 'brokers' | 'licenses' | 'algobots';

function slugify(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

const VISUAL_TYPES: Article['visualType'][] = [
  'backtest',
  'smc',
  'breakout',
  'ea',
  'gold',
  'plan',
  'journal',
  'divergence',
  'propfirm',
  'liquidity',
  'demo',
  'supply',
  'psychology',
  'regulator',
  'macro',
  'stock',
  'legend',
];

function createBlankArticle(): Article {
  const today = new Date().toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
  return {
    slug: '',
    title: '',
    excerpt: '',
    categorySlug: 'kien-thuc-forex',
    categoryName: CATEGORIES['kien-thuc-forex'].name,
    date: today,
    readMinutes: 6,
    author: SITE_FOUNDER_NAME,
    authorRole: 'Founder — TAKEPROFIT',
    sourcesCount: 3,
    visualType: 'macro',
    sections: [
      {
        id: '1-core-framework',
        number: '01',
        heading: '1. Core Market Thesis & Key Drivers',
        paragraphs: [''],
        bullets: [],
      },
    ],
    faqs: [],
  };
}

function createBlankBroker(): Broker {
  return {
    id: '',
    slug: '',
    name: '',
    shortCode: '',
    brandBg: '#0b0e14',
    brandFg: '#00e676',
    logoUrl: '',
    traderRefUrl: '',
    ibRefUrl: '',
    ibBadge: 'Official Regulated IB Broker',
    ibHighlights: [
      'Raw ECN spreads from 0.0 pips with deep tier-1 liquidity',
      'Automated real-time IB rebates & multi-platform support',
    ],
    tpScore: 4.5,
    tpReviews: 5000,
    tpUrl: 'https://www.trustpilot.com',
    fpaScore: 4.0,
    fpaReviews: 500,
    fpaUrl: 'https://www.forexpeacearmy.com',
    overallScore: 4.3,
    founded: 2010,
    headquarters: 'London, UK',
    licenses: ['FCA (UK)', 'ASIC (Australia)'],
    minDeposit: '100 USD',
    maxLeverage: '1:500',
    spreadFrom: '0.0 pip',
    platforms: ['MT4', 'MT5', 'cTrader'],
    status: 'active',
    summary: '',
    pros: ['Tier-1 regulated entity with segregated client accounts'],
    cons: ['Verify regional leverage caps before funding'],
    accountTypes: [
      {
        name: 'Raw ECN',
        minDeposit: '100 USD',
        spread: 'From 0.0 pip',
        commission: '$7 / lot',
        bestFor: 'Scalping, EA & cTrader',
      },
    ],
  };
}

function createBlankAlgoBot(): AlgoBotItem {
  return {
    id: `algo-${Date.now()}`,
    slug: '',
    name: '',
    logoUrl: '/bots/macro-spread-overlay.svg',
    category: 'cBot',
    platform: 'cTrader (.NET 6)',
    version: 'v1.0.0',
    timeframe: 'H1 – H4',
    markets: 'XAU/USD, GBP/USD',
    tagline: '',
    description: '',
    features: [
      'Strict fixed-percentage risk management (no Martingale or Grid)',
      'ECDSA P-256 safe license guard',
    ],
    metrics: {
      winRate: '62.0%',
      profitFactor: '2.10',
      maxDrawdown: '4.5%',
      avgRR: '1 : 2.5',
    },
    googleDriveUrl: 'https://drive.google.com/file/d/YOUR_FILE_ID/view?usp=sharing',
    trialDays: 14,
    fileName: 'TP_CustomBot_v1.0.0.algo',
    fileSize: '480 KB',
    licenseProductId: 'MACRO_SPREAD_OVERLAY',
    featured: true,
    updatedAt: new Date().toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
  };
}

export const AdminPage: React.FC = () => {
  const { lp } = useI18n();
  const { user, profile, loading: authLoading, isAdmin, signInWithGoogle, signOut } = useAuth();
  const articles = useCmsArticles();
  const brokers = useCmsBrokers();
  const algoBots = useCmsAlgoBots();

  // Strict Admin-Only Access Gate (enforced by Supabase profiles.role === 'admin' + RLS)
  const authed = Boolean(user && isAdmin);

  // Supabase Backend Health & Sync State
  const [sbHealth, setSbHealth] = useState<{
    checked: boolean;
    tablesReady: boolean;
    details: Record<string, boolean>;
  }>({ checked: false, tablesReady: false, details: {} });
  const [sbSyncing, setSbSyncing] = useState(false);

  useEffect(() => {
    if (!authed) return;
    void checkSupabaseSchemaHealth().then((res) =>
      setSbHealth({ checked: true, tablesReady: res.tablesReady, details: res.details })
    );
  }, [authed]);

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [toast, setToast] = useState<string | null>(null);
  const importInputRef = useRef<HTMLInputElement | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 3200);
  };

  // ==================== ARTICLES SEO EDITOR STATE ====================
  const [articleSearch, setArticleSearch] = useState('');
  const [editingArticle, setEditingArticle] = useState<Article | null>(null);
  const [focusKeyword, setFocusKeyword] = useState('');
  const [articlePreview, setArticlePreview] = useState(false);

  // ==================== BROKER MANAGER STATE ====================
  const [brokerSearch, setBrokerSearch] = useState('');
  const [editingBroker, setEditingBroker] = useState<Broker | null>(null);
  const [brokerLicensesText, setBrokerLicensesText] = useState('');
  const [brokerPlatformsText, setBrokerPlatformsText] = useState('');
  const [brokerProsText, setBrokerProsText] = useState('');
  const [brokerConsText, setBrokerConsText] = useState('');
  const [brokerHighlightsText, setBrokerHighlightsText] = useState('');

  // ==================== ALGO / BOT MANAGER STATE ====================
  const [botSearch, setBotSearch] = useState('');
  const [editingBot, setEditingBot] = useState<AlgoBotItem | null>(null);
  const [botFeaturesText, setBotFeaturesText] = useState('');
  const botLogoFileRef = useRef<HTMLInputElement | null>(null);

  const PRESET_BOT_LOGOS = [
    { label: 'Macro Spread', url: '/bots/macro-spread-overlay.svg' },
    { label: 'GBP Alchemist', url: '/bots/gbpusd-alchemist.svg' },
    { label: 'XAU Sniper', url: '/bots/xauusd-tips-sniper.svg' },
    { label: 'Risk Guard', url: '/bots/prop-risk-guard.svg' },
  ];

  const handleUploadBotLogo = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !editingBot) return;

    if (file.type === 'image/svg+xml') {
      const reader = new FileReader();
      reader.onload = () => {
        setEditingBot((prev) => (prev ? { ...prev, logoUrl: String(reader.result || '') } : prev));
        showToast('Uploaded custom SVG bot logo!');
      };
      reader.readAsDataURL(file);
      e.target.value = '';
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxDim = 600;
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, w, h);
          const dataUrl = canvas.toDataURL('image/png', 0.9);
          setEditingBot((prev) => (prev ? { ...prev, logoUrl: dataUrl } : prev));
          showToast('Uploaded & optimized bot logo!');
        }
      };
      img.src = String(reader.result || '');
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  // Live SEO Score Calculator for Article Editor
  const seoAudit = useMemo(() => {
    if (!editingArticle) return null;
    const titleLen = editingArticle.title.trim().length;
    const descLen = editingArticle.excerpt.trim().length;
    const kw = focusKeyword.trim().toLowerCase();
    const fullBody = editingArticle.sections
      .map((s) => `${s.heading} ${s.paragraphs.join(' ')} ${(s.bullets || []).join(' ')}`)
      .join(' ');
    const wordCount = fullBody.trim() ? fullBody.trim().split(/\s+/).length : 0;
    const h2Count = editingArticle.sections.filter((s) => s.heading.trim().length > 0).length;
    const faqCount = (editingArticle.faqs || []).filter((f) => f.q.trim() && f.a.trim()).length;

    const checks = [
      {
        label: `SEO Title length (${titleLen} chars — ideal 45–65)`,
        pass: titleLen >= 35 && titleLen <= 70,
        weight: 20,
      },
      {
        label: `Meta Description / Excerpt (${descLen} chars — ideal 115–165)`,
        pass: descLen >= 100 && descLen <= 175,
        weight: 20,
      },
      {
        label: `Clean URL Slug (${editingArticle.slug || 'missing'})`,
        pass: /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(editingArticle.slug),
        weight: 15,
      },
      {
        label: `Structured H2 Headings (${h2Count} sections)`,
        pass: h2Count >= 2,
        weight: 15,
      },
      {
        label: kw
          ? `Focus Keyword "${focusKeyword}" in Title & Excerpt`
          : 'Focus Keyword set (optional but recommended)',
        pass: kw
          ? editingArticle.title.toLowerCase().includes(kw) &&
            editingArticle.excerpt.toLowerCase().includes(kw)
          : false,
        weight: 15,
      },
      {
        label: `Content depth (${wordCount} words) & FAQ Schema (${faqCount} FAQs)`,
        pass: wordCount >= 120 || faqCount >= 1,
        weight: 15,
      },
    ];

    const score = checks.reduce((sum, c) => sum + (c.pass ? c.weight : 0), 0);
    return { score, checks, wordCount, estReadMin: Math.max(2, Math.ceil(wordCount / 180)) };
  }, [editingArticle, focusKeyword]);

  const handleLogout = async () => {
    await signOut();
  };

  const handlePushToSupabase = async () => {
    setSbSyncing(true);
    const res = await pushAllLocalToSupabase();
    showToast(res.message);
    const health = await checkSupabaseSchemaHealth();
    setSbHealth({ checked: true, tablesReady: health.tablesReady, details: health.details });
    setSbSyncing(false);
  };

  const handlePullFromSupabase = async () => {
    setSbSyncing(true);
    const res = await syncCmsFromSupabase();
    showToast(
      res.connected
        ? `Pulled from Supabase (${res.articlesCount} articles, ${res.brokersCount} brokers, ${res.botsCount} bots).`
        : 'Supabase tables not initialized yet — run SQL migration first.'
    );
    setSbSyncing(false);
  };

  // ==================== ARTICLE HANDLERS ====================
  const openEditArticle = (art: Article | null) => {
    const next = art ? JSON.parse(JSON.stringify(art)) : createBlankArticle();
    setEditingArticle(next);
    setFocusKeyword(art ? art.title.split(':')[0].split('?')[0].slice(0, 32) : '');
    setArticlePreview(false);
  };

  const handleSaveArticle = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingArticle) return;
    const finalSlug = editingArticle.slug.trim() || slugify(editingArticle.title);
    if (!editingArticle.title.trim() || !finalSlug) {
      showToast('Please enter an Article Title and URL Slug.');
      return;
    }
    const catMeta = CATEGORIES[editingArticle.categorySlug] ?? CATEGORIES['kien-thuc-forex'];
    const cleanSections: ArticleSection[] = editingArticle.sections
      .filter((s) => s.heading.trim() || s.paragraphs.some((p) => p.trim()))
      .map((s, idx) => ({
        ...s,
        id: s.id.trim() || `${idx + 1}-${slugify(s.heading || `section-${idx + 1}`)}`,
        number: `0${idx + 1}`,
        paragraphs: s.paragraphs.filter((p) => p.trim().length > 0),
        bullets: s.bullets && s.bullets.filter((b) => b.trim()).length > 0
          ? s.bullets.filter((b) => b.trim())
          : undefined,
      }));

    const payload: Article = {
      ...editingArticle,
      slug: finalSlug,
      categoryName: catMeta.name,
      readMinutes: seoAudit ? seoAudit.estReadMin : editingArticle.readMinutes || 6,
      sections:
        cleanSections.length > 0
          ? cleanSections
          : [
              {
                id: '1-overview',
                number: '01',
                heading: '1. Overview',
                paragraphs: [editingArticle.excerpt],
              },
            ],
      faqs: (editingArticle.faqs || []).filter((f) => f.q.trim() && f.a.trim()),
    };

    saveCmsArticle(payload);
    setEditingArticle(null);
    showToast(`Published "${payload.title}" live at /${payload.slug}`);
  };

  // ==================== BROKER HANDLERS ====================
  const openEditBroker = (b: Broker | null) => {
    const next: Broker = b ? JSON.parse(JSON.stringify(b)) : createBlankBroker();
    setEditingBroker(next);
    setBrokerLicensesText(next.licenses.join(', '));
    setBrokerPlatformsText(next.platforms.join(', '));
    setBrokerProsText(next.pros.join('\n'));
    setBrokerConsText(next.cons.join('\n'));
    setBrokerHighlightsText((next.ibHighlights || []).join('\n'));
  };

  const handleSaveBroker = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingBroker) return;
    const cleanName = editingBroker.name.trim();
    if (!cleanName) {
      showToast('Please enter the Broker Name.');
      return;
    }
    const id = editingBroker.id.trim() || slugify(cleanName);
    const slug = editingBroker.slug.trim() || `danh-gia-san-${id}`;
    const shortCode =
      editingBroker.shortCode.trim() ||
      cleanName
        .split(/\s+/)
        .map((w) => w[0])
        .join('')
        .toUpperCase()
        .slice(0, 3);

    const tp = editingBroker.tpScore ?? 0;
    const fpa = editingBroker.fpaScore ?? 0;
    const overall =
      tp > 0 && fpa > 0 ? Number(((tp + fpa) / 2).toFixed(1)) : Number((tp || fpa || 4.2).toFixed(1));

    const payload: Broker = {
      ...editingBroker,
      id,
      slug,
      name: cleanName,
      shortCode,
      overallScore: overall,
      traderRefUrl: editingBroker.traderRefUrl?.trim() || undefined,
      ibRefUrl: editingBroker.ibRefUrl?.trim() || undefined,
      licenses: brokerLicensesText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      platforms: brokerPlatformsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      pros: brokerProsText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      cons: brokerConsText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      ibHighlights: brokerHighlightsText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
    };

    saveCmsBroker(payload);
    setEditingBroker(null);
    showToast(`Saved broker "${payload.name}" live on /san & /doi-tac-ib!`);
  };

  // ==================== ALGO / BOT HANDLERS ====================
  const openEditBot = (bot: AlgoBotItem | null) => {
    const next: AlgoBotItem = bot ? JSON.parse(JSON.stringify(bot)) : createBlankAlgoBot();
    setEditingBot(next);
    setBotFeaturesText(next.features.join('\n'));
  };

  const handleSaveBot = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingBot) return;
    if (!editingBot.name.trim() || !editingBot.googleDriveUrl.trim()) {
      showToast('Please enter the Bot Name and Google Drive Trial Download Link.');
      return;
    }
    const payload: AlgoBotItem = {
      ...editingBot,
      slug: editingBot.slug.trim() || slugify(editingBot.name),
      features: botFeaturesText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      updatedAt: new Date().toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
    };
    saveCmsAlgoBot(payload);
    setEditingBot(null);
    showToast(`Published "${payload.name}" to /algo-bots with Google Drive trial link!`);
  };

  // ==================== BACKUP / RESTORE ====================
  const handleDownloadBackup = () => {
    const json = exportCmsBundle();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `takeprofit-cms-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Exported complete CMS JSON backup!');
  };

  const handleImportBackup = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const res = importCmsBundle(String(reader.result || ''));
      showToast(res.message);
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const brokersWithRef = useMemo(
    () => brokers.filter((b) => Boolean(b.traderRefUrl || b.ibRefUrl)),
    [brokers]
  );

  const filteredArticles = useMemo(() => {
    const q = articleSearch.trim().toLowerCase();
    if (!q) return articles;
    return articles.filter(
      (a) =>
        a.title.toLowerCase().includes(q) ||
        a.slug.toLowerCase().includes(q) ||
        a.categoryName.toLowerCase().includes(q)
    );
  }, [articles, articleSearch]);

  const filteredBrokers = useMemo(() => {
    const q = brokerSearch.trim().toLowerCase();
    if (!q) return brokers;
    return brokers.filter(
      (b) =>
        b.name.toLowerCase().includes(q) ||
        b.licenses.join(' ').toLowerCase().includes(q) ||
        b.platforms.join(' ').toLowerCase().includes(q)
    );
  }, [brokers, brokerSearch]);

  const filteredBots = useMemo(() => {
    const q = botSearch.trim().toLowerCase();
    if (!q) return algoBots;
    return algoBots.filter(
      (b) =>
        b.name.toLowerCase().includes(q) ||
        b.category.toLowerCase().includes(q) ||
        b.markets.toLowerCase().includes(q)
    );
  }, [algoBots, botSearch]);

  // ==================== STRICT ADMIN-ONLY ACCESS GATE ====================
  if (authLoading) {
    return (
      <div className="flex min-h-[75vh] items-center justify-center px-5 pt-28 text-center">
        <div className="inline-flex items-center gap-3 rounded-full border border-tint/10 bg-tint/[0.04] px-5 py-2.5 text-sm font-medium text-soft">
          <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-accent" />
          <span>Verifying Admin permissions...</span>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="relative flex min-h-[82vh] items-center justify-center px-5 pb-16 pt-32">
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
          <div className="aurora aurora-soft" />
          <div className="grid-bg" />
        </div>

        <div className="glass relative w-full max-w-md p-7 text-center sm:p-9" style={{ borderRadius: 28 }}>
          <span className="inline-flex items-center gap-2 rounded-full border border-accent/30 bg-brand/15 px-3 py-1 font-mono text-xs font-bold text-accent">
            <span className="h-2 w-2 rounded-full bg-[#00e676]" />
            RESTRICTED ADMIN ACCESS
          </span>
          <h1 className="mt-4 font-display text-2xl font-extrabold text-strong sm:text-3xl">
            Admin Sign-In Required
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            Only an authorized administrator account can access the TAKEPROFIT Admin Console.
          </p>

          <button
            type="button"
            onClick={() => void signInWithGoogle('/admin')}
            className="mt-6 flex w-full cursor-pointer items-center justify-center gap-3 rounded-2xl border border-tint/15 bg-white px-5 py-3 font-display text-sm font-bold text-[#0f172a] shadow-lg transition hover:bg-slate-100"
          >
            <svg className="h-5 w-5" viewBox="0 0 24 24" aria-hidden="true">
              <path fill="#4285F4" d="M23.745 12.27c0-.79-.07-1.54-.19-2.27h-11.3v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82Z" />
              <path fill="#34A853" d="M12.255 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96h-3.98v3.09C3.515 21.3 7.565 24 12.255 24Z" />
              <path fill="#FBBC05" d="M5.525 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62h-3.98a11.86 11.86 0 0 0 0 10.76l3.98-3.09Z" />
              <path fill="#EA4335" d="M12.255 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C18.205 1.19 15.495 0 12.255 0c-4.69 0-8.74 2.7-10.71 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96Z" />
            </svg>
            <span>Continue with Google (Admin)</span>
          </button>

          <Link
            to={lp('/login?next=/admin')}
            className="btn btn-ghost mt-3 flex w-full items-center justify-center !py-2.5 !text-xs"
          >
            Sign in with Admin Email &amp; Password →
          </Link>

          <div className="mt-5 border-t border-line pt-4">
            <Link to={lp('/')} className="text-xs text-faint hover:text-soft">
              ← Return to takeprofit.cloud
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="relative flex min-h-[82vh] items-center justify-center px-5 pb-16 pt-32">
        <div className="glass relative w-full max-w-md border border-rose/35 p-7 text-center sm:p-9" style={{ borderRadius: 28 }}>
          <span className="inline-flex items-center gap-2 rounded-full border border-rose/40 bg-rose/15 px-3 py-1 font-mono text-xs font-bold text-rose">
            403 · ACCESS DENIED
          </span>
          <h1 className="mt-4 font-display text-2xl font-extrabold text-strong">
            Administrator Access Only
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            You are currently signed in as{' '}
            <strong className="font-mono text-soft">{user.email}</strong> (Role:{' '}
            <strong className="uppercase">{profile?.role || 'member'}</strong>). This workspace is restricted strictly to the website administrator.
          </p>
          <div className="mt-6 flex flex-col gap-2.5">
            <Link to={lp('/')} className="btn btn-primary w-full !py-2.5 !text-sm">
              ← Back to Homepage
            </Link>
            <button
              type="button"
              onClick={() => void handleLogout()}
              className="btn btn-ghost w-full !py-2.5 !text-xs"
            >
              Sign Out &amp; Switch Account
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ==================== AUTHENTICATED ADMIN CONSOLE ====================
  const navItems: { id: AdminTab; icon: string; label: string; count?: number | string }[] = [
    { id: 'overview', icon: '📊', label: 'Overview' },
    { id: 'articles', icon: '✍️', label: 'SEO Articles', count: articles.length },
    { id: 'brokers', icon: '🏦', label: 'Brokers & Referral', count: brokers.length },
    { id: 'licenses', icon: '🔑', label: 'License Keys', count: 'ECDSA' },
    { id: 'algobots', icon: '🤖', label: 'Algo / Bot Trade', count: algoBots.length },
  ];

  return (
    <div className="min-h-screen pb-20 pt-24 sm:pt-28">
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 rounded-xl border border-[#00e676]/45 bg-[#101622] px-4 py-3 font-mono text-xs font-semibold text-[#00e676] shadow-2xl">
          ✓ {toast}
        </div>
      )}

      <div className="mx-auto max-w-[1380px] px-4 sm:px-7">
        {/* Top Admin Header */}
        <div className="glass mb-6 flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center sm:p-6">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#00e676]/35 bg-[#00e676]/15 px-2.5 py-0.5 font-mono text-[11px] font-bold text-[#00e676]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#00e676]" />
                ADMIN CMS LIVE
              </span>
              <span className="font-mono text-xs text-muted">Founder: {SITE_FOUNDER_NAME}</span>
            </div>
            <h1 className="mt-1.5 font-display text-2xl font-extrabold text-strong sm:text-3xl">
              TAKEPROFIT Website Management Console
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleDownloadBackup}
              className="cursor-pointer rounded-xl border border-tint/15 bg-tint/[0.04] px-3.5 py-2 font-mono text-xs font-semibold text-soft transition hover:border-accent/40 hover:text-strong"
            >
              ↓ Export JSON
            </button>
            <button
              type="button"
              onClick={() => importInputRef.current?.click()}
              className="cursor-pointer rounded-xl border border-tint/15 bg-tint/[0.04] px-3.5 py-2 font-mono text-xs font-semibold text-soft transition hover:border-accent/40 hover:text-strong"
            >
              ↑ Import JSON
            </button>
            <input
              ref={importInputRef}
              type="file"
              accept="application/json"
              onChange={handleImportBackup}
              className="hidden"
            />
            <button
              type="button"
              onClick={handleLogout}
              className="cursor-pointer rounded-xl border border-rose/35 bg-rose/10 px-3.5 py-2 font-mono text-xs font-semibold text-rose transition hover:bg-rose/20"
            >
              Lock
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="mb-6 flex flex-wrap gap-2 rounded-2xl border border-tint/10 bg-card/80 p-2 backdrop-blur">
          {navItems.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex cursor-pointer items-center gap-2 rounded-xl px-4 py-2.5 font-display text-sm font-semibold transition ${
                  active
                    ? 'bg-inverse text-on-inverse shadow-sm'
                    : 'text-soft hover:bg-tint/[0.05] hover:text-strong'
                }`}
              >
                <span>{tab.icon}</span>
                <span>{tab.label}</span>
                {tab.count !== undefined && (
                  <span
                    className={`rounded-full px-2 py-0.5 font-mono text-[10.5px] font-bold ${
                      active ? 'bg-black/15 text-on-inverse' : 'bg-tint/10 text-muted'
                    }`}
                  >
                    {tab.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* ================================================================= */}
        {/* TAB 1: OVERVIEW                                                   */}
        {/* ================================================================= */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="glass p-6">
                <p className="font-mono text-xs text-muted uppercase">Published Articles</p>
                <p className="text-num mt-2 font-display text-4xl font-extrabold">{articles.length}</p>
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('articles');
                    openEditArticle(null);
                  }}
                  className="mt-4 cursor-pointer text-xs font-semibold text-accent hover:underline"
                >
                  + Write SEO Article →
                </button>
              </div>

              <div className="glass p-6">
                <p className="font-mono text-xs text-muted uppercase">Brokers ({brokersWithRef.length} w/ Ref Links)</p>
                <p className="text-num mt-2 font-display text-4xl font-extrabold">{brokers.length}</p>
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('brokers');
                    openEditBroker(null);
                  }}
                  className="mt-4 cursor-pointer text-xs font-semibold text-[#00e676] hover:underline"
                >
                  + Add Broker &amp; Trader/IB Links →
                </button>
              </div>

              <div className="glass p-6">
                <p className="font-mono text-xs text-muted uppercase">Algo &amp; Bot Trade Catalog</p>
                <p className="text-num mt-2 font-display text-4xl font-extrabold">{algoBots.length}</p>
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('algobots');
                    openEditBot(null);
                  }}
                  className="mt-4 cursor-pointer text-xs font-semibold text-accent hover:underline"
                >
                  + Add Algo/Bot + Google Drive →
                </button>
              </div>

              <div className="glass p-6">
                <p className="font-mono text-xs text-muted uppercase">cTrader License Engine</p>
                <p className="mt-2 font-mono text-2xl font-extrabold text-[#00e676]">ECDSA P-256</p>
                <button
                  type="button"
                  onClick={() => setActiveTab('licenses')}
                  className="mt-5 cursor-pointer text-xs font-semibold text-accent hover:underline"
                >
                  Open License Key Manager →
                </button>
              </div>
            </div>

            <div className="glass grid gap-6 p-6 lg:grid-cols-2">
              <div>
                <h2 className="font-display text-lg font-bold text-strong">Live Public Pages Connected to CMS</h2>
                <p className="mt-1 text-sm text-muted">
                  Every article, broker referral link, and Algo/Bot Google Drive trial added here updates the live site immediately.
                </p>
                <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
                  {[
                    { to: lp('/blog'), label: 'Research & Articles (/blog)' },
                    { to: lp('/brokers'), label: 'Broker Rankings (/san)' },
                    { to: lp('/ib-partners'), label: 'IB Partner Hub (/doi-tac-ib)' },
                    { to: lp('/algo-bots'), label: 'Algo & Bot Trade (/algo-bots)' },
                    { to: lp('/ctrader-license'), label: 'cTrader License (/ctrader-license)' },
                    { to: lp('/macro-terminal'), label: 'Macro Terminal (/macro-terminal)' },
                  ].map((item) => (
                    <Link
                      key={item.to}
                      to={item.to}
                      className="flex items-center justify-between rounded-xl border border-line bg-bg/60 px-4 py-3 text-xs font-semibold text-soft transition hover:border-accent/40 hover:text-strong"
                    >
                      <span>{item.label}</span>
                      <span className="text-accent">↗</span>
                    </Link>
                  ))}
                </div>
              </div>

              <div className="flex flex-col justify-between rounded-2xl border border-line bg-bg/50 p-5">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-display text-base font-bold text-strong">
                      Supabase Cloud Backend
                    </h3>
                    <span
                      className={`rounded-full px-2.5 py-0.5 font-mono text-[10.5px] font-bold ${
                        sbHealth.tablesReady
                          ? 'border border-[#00e676]/40 bg-[#00e676]/15 text-[#00e676]'
                          : 'border border-amber-400/40 bg-amber-400/15 text-amber-300'
                      }`}
                    >
                      {sbHealth.tablesReady ? '● CONNECTED & READY' : '⚠ RUN SQL MIGRATION'}
                    </span>
                  </div>
                  <p className="mt-1.5 truncate font-mono text-[11px] text-accent">{SUPABASE_URL}</p>
                  <p className="mt-1 text-xs text-muted">
                    Signed in as:{' '}
                    <strong className="text-strong">
                      {user ? `${profile?.full_name || user.email} (${profile?.role || 'member'})` : 'Local Passcode Session'}
                    </strong>
                  </p>
                  {sbHealth.checked && (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {Object.entries(sbHealth.details).map(([tbl, ok]) => (
                        <span
                          key={tbl}
                          className={`rounded-md border px-2 py-0.5 font-mono text-[10px] ${
                            ok
                              ? 'border-[#00e676]/35 bg-[#00e676]/10 text-[#00e676]'
                              : 'border-rose/35 bg-rose/10 text-rose'
                          }`}
                        >
                          {ok ? '✓' : '✕'} {tbl}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
                <div className="mt-5 flex flex-wrap gap-2">
                  <button
                    type="button"
                    disabled={sbSyncing}
                    onClick={handlePushToSupabase}
                    className="btn btn-primary !px-3.5 !py-2 !text-xs disabled:opacity-50"
                  >
                    {sbSyncing ? 'Syncing...' : '↑ Sync All Data → Supabase'}
                  </button>
                  <button
                    type="button"
                    disabled={sbSyncing}
                    onClick={handlePullFromSupabase}
                    className="cursor-pointer rounded-full border border-accent/35 bg-brand/10 px-3.5 py-2 font-mono text-xs font-semibold text-accent hover:bg-brand/20"
                  >
                    ↓ Pull from Supabase
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (window.confirm('Reset all custom local CMS edits back to factory defaults?')) {
                        resetAllCmsData();
                        showToast('Reset local CMS data to factory defaults.');
                      }
                    }}
                    className="cursor-pointer rounded-full border border-rose/35 bg-rose/10 px-3.5 py-2 font-mono text-xs font-semibold text-rose hover:bg-rose/20"
                  >
                    Reset Local
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ================================================================= */}
        {/* TAB 2: SEO ARTICLE WRITING STUDIO                                 */}
        {/* ================================================================= */}
        {activeTab === 'articles' && (
          <div className="space-y-6">
            {!editingArticle ? (
              <div className="glass p-6">
                <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                  <div>
                    <h2 className="font-display text-xl font-bold text-strong">SEO Articles Manager</h2>
                    <p className="text-xs text-muted">
                      Create and optimize long-form articles with live Google SERP preview, SEO checklist &amp; FAQ Schema.
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <input
                      type="search"
                      value={articleSearch}
                      onChange={(e) => setArticleSearch(e.target.value)}
                      placeholder="Filter articles by title or slug..."
                      className="rounded-xl border border-line bg-bg/70 px-3.5 py-2 text-xs text-strong outline-none focus:border-accent"
                    />
                    <button
                      type="button"
                      onClick={() => openEditArticle(null)}
                      className="btn btn-primary !px-4 !py-2 !text-xs"
                    >
                      + New SEO Article
                    </button>
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full min-w-[720px] border-collapse text-left text-xs sm:text-sm">
                    <thead>
                      <tr className="border-b border-line text-[11px] font-semibold text-muted uppercase">
                        <th className="pb-3 pr-4">Title &amp; Slug</th>
                        <th className="pb-3 pr-4">Category</th>
                        <th className="pb-3 pr-4">Author</th>
                        <th className="pb-3 pr-4">Sections</th>
                        <th className="pb-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-line">
                      {filteredArticles.map((art) => (
                        <tr key={art.slug} className="hover:bg-tint/[0.02]">
                          <td className="py-3.5 pr-4">
                            <p className="font-semibold text-strong">{art.title}</p>
                            <p className="font-mono text-[11px] text-accent">/{art.slug}</p>
                          </td>
                          <td className="py-3.5 pr-4 text-xs text-soft">{art.categoryName}</td>
                          <td className="py-3.5 pr-4 text-xs text-muted">{art.author}</td>
                          <td className="num py-3.5 pr-4 text-xs text-muted">
                            {art.sections.length} H2 · {art.readMinutes}m
                          </td>
                          <td className="py-3.5 text-right">
                            <div className="inline-flex gap-1.5">
                              <Link
                                to={lp(`/${art.slug}`)}
                                target="_blank"
                                className="rounded-lg border border-tint/15 px-2.5 py-1 font-mono text-[11px] text-soft hover:text-strong"
                              >
                                View ↗
                              </Link>
                              <button
                                type="button"
                                onClick={() => openEditArticle(art)}
                                className="cursor-pointer rounded-lg border border-accent/35 bg-brand/10 px-2.5 py-1 font-mono text-[11px] font-semibold text-accent hover:bg-brand/20"
                              >
                                Edit
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  if (window.confirm(`Delete "${art.title}"?`)) {
                                    deleteCmsArticle(art.slug);
                                    showToast(`Deleted "${art.title}"`);
                                  }
                                }}
                                className="cursor-pointer rounded-lg border border-rose/35 bg-rose/10 px-2.5 py-1 font-mono text-[11px] text-rose hover:bg-rose/20"
                              >
                                Delete
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : (
              /* SEO ARTICLE STUDIO FORM */
              <form onSubmit={handleSaveArticle} className="grid gap-6 lg:grid-cols-[1fr_360px]">
                <div className="glass space-y-5 p-6">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
                    <div>
                      <h2 className="font-display text-xl font-bold text-strong">
                        ✍️ SEO Article Writing Studio
                      </h2>
                      <p className="text-xs text-muted">
                        Write structured H2 sections, bullet lists, callouts &amp; FAQ Schema for Google rich results.
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setArticlePreview((v) => !v)}
                        className="cursor-pointer rounded-xl border border-accent/35 bg-brand/10 px-3.5 py-2 font-mono text-xs font-semibold text-accent"
                      >
                        {articlePreview ? '← Back to Editor' : '👁 Live Preview'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingArticle(null)}
                        className="cursor-pointer rounded-xl border border-line px-3.5 py-2 text-xs text-muted hover:text-strong"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>

                  {articlePreview ? (
                    <div className="rp-prose rounded-2xl border border-line bg-bg/60 p-6">
                      <p className="tag">{editingArticle.categoryName}</p>
                      <h1 className="mt-2 font-display text-3xl font-bold text-strong">
                        {editingArticle.title || 'Untitled Article'}
                      </h1>
                      <p className="mt-3 text-ink">
                        <strong>Key Summary:</strong> {editingArticle.excerpt}
                      </p>
                      {editingArticle.sections.map((s, idx) => (
                        <div key={idx} className="mt-6">
                          <h2>{s.heading || `Section ${idx + 1}`}</h2>
                          {s.paragraphs.map((p, pIdx) => (
                            <p key={pIdx}>{p}</p>
                          ))}
                          {s.bullets && s.bullets.length > 0 && (
                            <ul>
                              {s.bullets.map((b, bIdx) => (
                                <li key={bIdx}>{b}</li>
                              ))}
                            </ul>
                          )}
                          {s.callout?.text && (
                            <blockquote>
                              <strong>{s.callout.title || 'Key Insight'}:</strong> {s.callout.text}
                            </blockquote>
                          )}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <>
                      <div className="grid gap-4 sm:grid-cols-2">
                        <div className="sm:col-span-2">
                          <label className="mb-1 block text-xs font-semibold text-soft">
                            H1 Article Title (SEO Title — ideal 45–65 chars)
                          </label>
                          <input
                            type="text"
                            required
                            value={editingArticle.title}
                            onChange={(e) => {
                              const title = e.target.value;
                              setEditingArticle((prev) =>
                                prev
                                  ? {
                                      ...prev,
                                      title,
                                      slug: prev.slug || slugify(title),
                                    }
                                  : prev
                              );
                            }}
                            placeholder="e.g., Sovereign 2Y Yield Spreads Explained: Trading GBP/USD Fair Value"
                            className="w-full rounded-xl border border-line bg-bg/70 px-4 py-2.5 text-sm font-semibold text-strong outline-none focus:border-accent"
                          />
                        </div>

                        <div>
                          <label className="mb-1 block text-xs font-semibold text-soft">
                            Canonical URL Slug
                          </label>
                          <div className="flex items-center rounded-xl border border-line bg-bg/70 px-3">
                            <span className="font-mono text-xs text-faint">/</span>
                            <input
                              type="text"
                              required
                              value={editingArticle.slug}
                              onChange={(e) =>
                                setEditingArticle({ ...editingArticle, slug: slugify(e.target.value) })
                              }
                              placeholder="sovereign-yield-spreads-gbpusd"
                              className="w-full bg-transparent py-2.5 pl-1 font-mono text-xs text-accent outline-none"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="mb-1 block text-xs font-semibold text-soft">
                            Focus SEO Keyword
                          </label>
                          <input
                            type="text"
                            value={focusKeyword}
                            onChange={(e) => setFocusKeyword(e.target.value)}
                            placeholder="e.g., yield spread trading"
                            className="w-full rounded-xl border border-line bg-bg/70 px-3.5 py-2.5 text-xs text-strong outline-none focus:border-accent"
                          />
                        </div>

                        <div className="sm:col-span-2">
                          <label className="mb-1 block text-xs font-semibold text-soft">
                            Meta Description / Excerpt (ideal 120–160 chars)
                          </label>
                          <textarea
                            rows={2}
                            required
                            value={editingArticle.excerpt}
                            onChange={(e) =>
                              setEditingArticle({ ...editingArticle, excerpt: e.target.value })
                            }
                            placeholder="Compelling summary shown on Google Search results & article cards..."
                            className="w-full rounded-xl border border-line bg-bg/70 px-3.5 py-2.5 text-xs text-strong outline-none focus:border-accent"
                          />
                        </div>

                        <div>
                          <label className="mb-1 block text-xs font-semibold text-soft">Category</label>
                          <select
                            value={editingArticle.categorySlug}
                            onChange={(e) => {
                              const slug = e.target.value;
                              setEditingArticle({
                                ...editingArticle,
                                categorySlug: slug,
                                categoryName: CATEGORIES[slug]?.name || slug,
                              });
                            }}
                            className="w-full rounded-xl border border-line bg-bg/70 px-3 py-2.5 text-xs text-strong outline-none focus:border-accent"
                          >
                            {Object.values(CATEGORIES).map((cat) => (
                              <option key={cat.slug} value={cat.slug}>
                                {cat.name}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label className="mb-1 block text-xs font-semibold text-soft">
                            Cover Illustration Theme
                          </label>
                          <select
                            value={editingArticle.visualType}
                            onChange={(e) =>
                              setEditingArticle({
                                ...editingArticle,
                                visualType: e.target.value as Article['visualType'],
                              })
                            }
                            className="w-full rounded-xl border border-line bg-bg/70 px-3 py-2.5 font-mono text-xs text-strong outline-none focus:border-accent"
                          >
                            {VISUAL_TYPES.map((vt) => (
                              <option key={vt} value={vt}>
                                {vt}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      {/* Structured H2 Sections Builder */}
                      <div className="space-y-4 border-t border-line pt-5">
                        <div className="flex items-center justify-between">
                          <h3 className="font-display text-sm font-bold text-strong">
                            Structured H2 Sections ({editingArticle.sections.length})
                          </h3>
                          <button
                            type="button"
                            onClick={() =>
                              setEditingArticle({
                                ...editingArticle,
                                sections: [
                                  ...editingArticle.sections,
                                  {
                                    id: `${editingArticle.sections.length + 1}-section`,
                                    number: `0${editingArticle.sections.length + 1}`,
                                    heading: `${editingArticle.sections.length + 1}. `,
                                    paragraphs: [''],
                                    bullets: [],
                                  },
                                ],
                              })
                            }
                            className="cursor-pointer rounded-lg border border-[#00e676]/40 bg-[#00e676]/10 px-3 py-1.5 font-mono text-xs font-bold text-[#00e676]"
                          >
                            + Add H2 Section
                          </button>
                        </div>

                        {editingArticle.sections.map((sec, sIdx) => (
                          <div
                            key={sIdx}
                            className="space-y-3 rounded-2xl border border-line bg-bg/50 p-4"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-mono text-[11px] font-bold text-accent">
                                SECTION 0{sIdx + 1} (H2)
                              </span>
                              {editingArticle.sections.length > 1 && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    setEditingArticle({
                                      ...editingArticle,
                                      sections: editingArticle.sections.filter((_, i) => i !== sIdx),
                                    })
                                  }
                                  className="cursor-pointer text-xs text-rose hover:underline"
                                >
                                  Remove
                                </button>
                              )}
                            </div>

                            <input
                              type="text"
                              value={sec.heading}
                              onChange={(e) => {
                                const next = [...editingArticle.sections];
                                next[sIdx] = {
                                  ...sec,
                                  heading: e.target.value,
                                  id: `${sIdx + 1}-${slugify(e.target.value)}`,
                                };
                                setEditingArticle({ ...editingArticle, sections: next });
                              }}
                              placeholder="H2 Heading..."
                              className="w-full rounded-xl border border-line bg-card px-3.5 py-2 text-sm font-semibold text-strong outline-none focus:border-accent"
                            />

                            <textarea
                              rows={4}
                              value={sec.paragraphs.join('\n\n')}
                              onChange={(e) => {
                                const next = [...editingArticle.sections];
                                next[sIdx] = {
                                  ...sec,
                                  paragraphs: e.target.value.split(/\n\s*\n/),
                                };
                                setEditingArticle({ ...editingArticle, sections: next });
                              }}
                              placeholder="Write paragraphs separated by a blank line..."
                              className="w-full rounded-xl border border-line bg-card px-3.5 py-2 text-xs leading-relaxed text-strong outline-none focus:border-accent"
                            />

                            <textarea
                              rows={2}
                              value={(sec.bullets || []).join('\n')}
                              onChange={(e) => {
                                const next = [...editingArticle.sections];
                                next[sIdx] = {
                                  ...sec,
                                  bullets: e.target.value ? e.target.value.split('\n') : [],
                                };
                                setEditingArticle({ ...editingArticle, sections: next });
                              }}
                              placeholder="Optional bullet points (one bullet per line)..."
                              className="w-full rounded-xl border border-line bg-card px-3.5 py-2 text-xs text-soft outline-none focus:border-accent"
                            />
                          </div>
                        ))}
                      </div>

                      {/* FAQ Schema Builder */}
                      <div className="space-y-3 border-t border-line pt-5">
                        <div className="flex items-center justify-between">
                          <h3 className="font-display text-sm font-bold text-strong">
                            FAQ Rich-Snippet Schema ({(editingArticle.faqs || []).length})
                          </h3>
                          <button
                            type="button"
                            onClick={() =>
                              setEditingArticle({
                                ...editingArticle,
                                faqs: [...(editingArticle.faqs || []), { q: '', a: '' }],
                              })
                            }
                            className="cursor-pointer rounded-lg border border-accent/35 bg-brand/10 px-3 py-1 font-mono text-xs font-semibold text-accent"
                          >
                            + Add FAQ
                          </button>
                        </div>

                        {(editingArticle.faqs || []).map((faq, fIdx) => (
                          <div key={fIdx} className="space-y-2 rounded-xl border border-line bg-bg/50 p-3">
                            <input
                              type="text"
                              value={faq.q}
                              onChange={(e) => {
                                const next = [...(editingArticle.faqs || [])];
                                next[fIdx] = { ...faq, q: e.target.value };
                                setEditingArticle({ ...editingArticle, faqs: next });
                              }}
                              placeholder="FAQ Question..."
                              className="w-full rounded-lg border border-line bg-card px-3 py-1.5 text-xs font-semibold text-strong outline-none"
                            />
                            <textarea
                              rows={2}
                              value={faq.a}
                              onChange={(e) => {
                                const next = [...(editingArticle.faqs || [])];
                                next[fIdx] = { ...faq, a: e.target.value };
                                setEditingArticle({ ...editingArticle, faqs: next });
                              }}
                              placeholder="Concise answer..."
                              className="w-full rounded-lg border border-line bg-card px-3 py-1.5 text-xs text-soft outline-none"
                            />
                          </div>
                        ))}
                      </div>
                    </>
                  )}

                  <div className="flex justify-end gap-3 border-t border-line pt-4">
                    <button
                      type="button"
                      onClick={() => setEditingArticle(null)}
                      className="btn btn-ghost !py-2.5 !text-xs"
                    >
                      Cancel
                    </button>
                    <button type="submit" className="btn btn-primary !py-2.5 !text-xs">
                      ✓ Publish SEO Article Live
                    </button>
                  </div>
                </div>

                {/* Right Column: Live SEO Score & Google SERP Preview */}
                <aside className="space-y-5">
                  {seoAudit && (
                    <div className="glass sticky top-24 space-y-5 p-5">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-mono text-[11px] font-bold text-muted uppercase">
                            Real-Time SEO Score
                          </p>
                          <p className="text-xs text-faint">
                            {seoAudit.wordCount} words · ~{seoAudit.estReadMin} min read
                          </p>
                        </div>
                        <span
                          className={`grid h-14 w-14 place-items-center rounded-2xl font-mono text-xl font-extrabold ${
                            seoAudit.score >= 80
                              ? 'border border-[#00e676]/40 bg-[#00e676]/15 text-[#00e676]'
                              : seoAudit.score >= 50
                              ? 'border border-amber-400/40 bg-amber-400/15 text-amber-300'
                              : 'border border-rose/40 bg-rose/15 text-rose'
                          }`}
                        >
                          {seoAudit.score}
                        </span>
                      </div>

                      {/* Google SERP Preview */}
                      <div className="rounded-2xl border border-line bg-white p-4 text-left">
                        <p className="text-[11px] text-[#202124]">
                          {SITE_ORIGIN}/{editingArticle.slug || 'your-article-slug'}
                        </p>
                        <p className="mt-1 line-clamp-2 text-[15px] font-semibold leading-snug text-[#1a0dab]">
                          {editingArticle.title || 'Your SEO Article Title | TAKEPROFIT'}
                        </p>
                        <p className="mt-1 line-clamp-3 text-[12px] leading-relaxed text-[#4d5156]">
                          {editingArticle.excerpt ||
                            'Your meta description preview appears here in Google Search results...'}
                        </p>
                      </div>

                      {/* Checklist */}
                      <ul className="space-y-2 text-xs">
                        {seoAudit.checks.map((c) => (
                          <li key={c.label} className="flex items-start gap-2">
                            <span className={c.pass ? 'text-[#00e676]' : 'text-amber-400'}>
                              {c.pass ? '✓' : '○'}
                            </span>
                            <span className={c.pass ? 'text-soft' : 'text-muted'}>{c.label}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </aside>
              </form>
            )}
          </div>
        )}

        {/* ================================================================= */}
        {/* TAB 3: BROKERS & REFERRAL LINK EMBED MANAGER (TRADER & IB)        */}
        {/* ================================================================= */}
        {activeTab === 'brokers' && (
          <div className="space-y-6">
            {!editingBroker ? (
              <div className="glass p-6">
                <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                  <div>
                    <h2 className="font-display text-xl font-bold text-strong">
                      Brokers &amp; Referral Link Manager (Trader &amp; IB)
                    </h2>
                    <p className="text-xs text-muted">
                      Add new brokers or embed Trader &amp; IB referral URLs. Public cards display clean Trader &amp; IB buttons without exposing camp/partner tags.
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <input
                      type="search"
                      value={brokerSearch}
                      onChange={(e) => setBrokerSearch(e.target.value)}
                      placeholder="Search broker or license..."
                      className="rounded-xl border border-line bg-bg/70 px-3.5 py-2 text-xs text-strong outline-none focus:border-accent"
                    />
                    <button
                      type="button"
                      onClick={() => openEditBroker(null)}
                      className="btn btn-primary !px-4 !py-2 !text-xs"
                    >
                      + Add New Broker
                    </button>
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full min-w-[760px] border-collapse text-left text-xs sm:text-sm">
                    <thead>
                      <tr className="border-b border-line text-[11px] font-semibold text-muted uppercase">
                        <th className="pb-3 pr-4">Broker</th>
                        <th className="pb-3 pr-4">Score</th>
                        <th className="pb-3 pr-4">Regulation</th>
                        <th className="pb-3 pr-4">Embedded Referral Links</th>
                        <th className="pb-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-line">
                      {filteredBrokers.map((b) => (
                        <tr key={b.id} className="hover:bg-tint/[0.02]">
                          <td className="py-3 pr-4">
                            <div className="flex items-center gap-3">
                              <BrokerBadge
                                name={b.name}
                                shortCode={b.shortCode}
                                bg={b.brandBg}
                                fg={b.brandFg}
                                logoUrl={b.logoUrl}
                                size={36}
                                radius={9}
                              />
                              <div>
                                <p className="font-semibold text-strong">{b.name}</p>
                                <p className="font-mono text-[11px] text-faint">/{b.slug}</p>
                              </div>
                            </div>
                          </td>
                          <td className="num py-3 pr-4 font-bold text-accent">
                            ★ {b.overallScore.toFixed(1)}
                          </td>
                          <td className="py-3 pr-4 text-xs text-soft">
                            {b.licenses.slice(0, 2).join(', ')}
                          </td>
                          <td className="py-3 pr-4">
                            <div className="flex flex-wrap gap-1.5">
                              {b.traderRefUrl ? (
                                <span className="rounded-full border border-[#00e5ff]/35 bg-[#00e5ff]/10 px-2 py-0.5 font-mono text-[10.5px] font-bold text-[#00e5ff]">
                                  ✓ Trader Link
                                </span>
                              ) : (
                                <span className="text-[11px] text-faint">—</span>
                              )}
                              {b.ibRefUrl && (
                                <span className="rounded-full border border-[#00e676]/35 bg-[#00e676]/10 px-2 py-0.5 font-mono text-[10.5px] font-bold text-[#00e676]">
                                  ✓ IB Link
                                </span>
                              )}
                            </div>
                          </td>
                          <td className="py-3 text-right">
                            <div className="inline-flex gap-1.5">
                              <Link
                                to={lp(`/${b.slug}`)}
                                target="_blank"
                                className="rounded-lg border border-tint/15 px-2.5 py-1 font-mono text-[11px] text-soft hover:text-strong"
                              >
                                View ↗
                              </Link>
                              <button
                                type="button"
                                onClick={() => openEditBroker(b)}
                                className="cursor-pointer rounded-lg border border-accent/35 bg-brand/10 px-2.5 py-1 font-mono text-[11px] font-semibold text-accent hover:bg-brand/20"
                              >
                                Edit / Ref
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  if (window.confirm(`Delete broker "${b.name}"?`)) {
                                    deleteCmsBroker(b.id);
                                    showToast(`Deleted broker "${b.name}"`);
                                  }
                                }}
                                className="cursor-pointer rounded-lg border border-rose/35 bg-rose/10 px-2.5 py-1 font-mono text-[11px] text-rose hover:bg-rose/20"
                              >
                                Delete
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : (
              /* ADD / EDIT BROKER & REFERRAL EMBED FORM */
              <form onSubmit={handleSaveBroker} className="grid gap-6 lg:grid-cols-[1fr_360px]">
                <div className="glass space-y-5 p-6">
                  <div className="flex items-center justify-between border-b border-line pb-4">
                    <div>
                      <h2 className="font-display text-xl font-bold text-strong">
                        🏦 {editingBroker.id ? `Edit Broker: ${editingBroker.name}` : 'Add New Broker & Referral Links'}
                      </h2>
                      <p className="text-xs text-muted">
                        Configure broker specs and embed direct Trader &amp; IB referral URLs.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setEditingBroker(null)}
                      className="cursor-pointer rounded-xl border border-line px-3.5 py-2 text-xs text-muted hover:text-strong"
                    >
                      Cancel
                    </button>
                  </div>

                  {/* Referral Embed Highlight Box */}
                  <div className="space-y-3 rounded-2xl border border-[#00e676]/35 bg-[#00e676]/[0.05] p-4">
                    <p className="font-mono text-xs font-bold text-[#00e676] uppercase">
                      🔗 Embedded Referral Links (Trader &amp; IB)
                    </p>
                    <div className="grid gap-3.5 sm:grid-cols-2">
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-soft">
                          🔹 Trader Referral Link
                        </label>
                        <input
                          type="url"
                          value={editingBroker.traderRefUrl || ''}
                          onChange={(e) =>
                            setEditingBroker({ ...editingBroker, traderRefUrl: e.target.value })
                          }
                          placeholder="https://takeprofit.cloud/go/broker-name"
                          className="w-full rounded-xl border border-line bg-bg/80 px-3.5 py-2.5 font-mono text-xs text-strong outline-none focus:border-[#00e5ff]"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-soft">
                          🤝 IB Referral Link (Displayed as IB)
                        </label>
                        <input
                          type="url"
                          value={editingBroker.ibRefUrl || ''}
                          onChange={(e) =>
                            setEditingBroker({ ...editingBroker, ibRefUrl: e.target.value })
                          }
                          placeholder="https://takeprofit.cloud/go/broker-name-ib"
                          className="w-full rounded-xl border border-line bg-bg/80 px-3.5 py-2.5 font-mono text-xs text-strong outline-none focus:border-[#00e676]"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Basic Broker Info */}
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-soft">Broker Name *</label>
                      <input
                        type="text"
                        required
                        value={editingBroker.name}
                        onChange={(e) =>
                          setEditingBroker({ ...editingBroker, name: e.target.value })
                        }
                        placeholder="e.g., Pepperstone"
                        className="w-full rounded-xl border border-line bg-bg/70 px-3.5 py-2.5 text-sm font-semibold text-strong outline-none focus:border-accent"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-soft">Official Logo URL</label>
                      <input
                        type="text"
                        value={editingBroker.logoUrl || ''}
                        onChange={(e) =>
                          setEditingBroker({ ...editingBroker, logoUrl: e.target.value })
                        }
                        placeholder="/brokers/pepperstone.png or https://..."
                        className="w-full rounded-xl border border-line bg-bg/70 px-3.5 py-2.5 font-mono text-xs text-strong outline-none focus:border-accent"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-soft">Trustpilot Score (0–5)</label>
                      <input
                        type="number"
                        step="0.1"
                        min="0"
                        max="5"
                        value={editingBroker.tpScore ?? 4.5}
                        onChange={(e) =>
                          setEditingBroker({ ...editingBroker, tpScore: Number(e.target.value) })
                        }
                        className="w-full rounded-xl border border-line bg-bg/70 px-3.5 py-2 text-xs text-strong outline-none"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-soft">FPA Score (0–5)</label>
                      <input
                        type="number"
                        step="0.1"
                        min="0"
                        max="5"
                        value={editingBroker.fpaScore ?? 4.0}
                        onChange={(e) =>
                          setEditingBroker({ ...editingBroker, fpaScore: Number(e.target.value) })
                        }
                        className="w-full rounded-xl border border-line bg-bg/70 px-3.5 py-2 text-xs text-strong outline-none"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-soft">Licenses (comma separated)</label>
                      <input
                        type="text"
                        value={brokerLicensesText}
                        onChange={(e) => setBrokerLicensesText(e.target.value)}
                        placeholder="FCA (UK), ASIC (Australia), CySEC"
                        className="w-full rounded-xl border border-line bg-bg/70 px-3.5 py-2 text-xs text-strong outline-none"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-soft">Platforms (comma separated)</label>
                      <input
                        type="text"
                        value={brokerPlatformsText}
                        onChange={(e) => setBrokerPlatformsText(e.target.value)}
                        placeholder="MT4, MT5, cTrader, TradingView"
                        className="w-full rounded-xl border border-line bg-bg/70 px-3.5 py-2 text-xs text-strong outline-none"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-soft">Spread From</label>
                      <input
                        type="text"
                        value={editingBroker.spreadFrom}
                        onChange={(e) =>
                          setEditingBroker({ ...editingBroker, spreadFrom: e.target.value })
                        }
                        className="w-full rounded-xl border border-line bg-bg/70 px-3.5 py-2 text-xs text-strong outline-none"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-soft">Max Leverage / Min Deposit</label>
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          type="text"
                          value={editingBroker.maxLeverage}
                          onChange={(e) =>
                            setEditingBroker({ ...editingBroker, maxLeverage: e.target.value })
                          }
                          placeholder="1:500"
                          className="rounded-xl border border-line bg-bg/70 px-3 py-2 text-xs text-strong outline-none"
                        />
                        <input
                          type="text"
                          value={editingBroker.minDeposit}
                          onChange={(e) =>
                            setEditingBroker({ ...editingBroker, minDeposit: e.target.value })
                          }
                          placeholder="100 USD"
                          className="rounded-xl border border-line bg-bg/70 px-3 py-2 text-xs text-strong outline-none"
                        />
                      </div>
                    </div>
                    <div className="sm:col-span-2">
                      <label className="mb-1 block text-xs font-semibold text-soft">Executive Summary</label>
                      <textarea
                        rows={2}
                        value={editingBroker.summary}
                        onChange={(e) =>
                          setEditingBroker({ ...editingBroker, summary: e.target.value })
                        }
                        placeholder="Objective overview of execution model, liquidity & target traders..."
                        className="w-full rounded-xl border border-line bg-bg/70 px-3.5 py-2 text-xs text-strong outline-none"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-soft">Pros (one per line)</label>
                      <textarea
                        rows={3}
                        value={brokerProsText}
                        onChange={(e) => setBrokerProsText(e.target.value)}
                        className="w-full rounded-xl border border-line bg-bg/70 px-3 py-2 text-xs text-strong outline-none"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-soft">Cons (one per line)</label>
                      <textarea
                        rows={3}
                        value={brokerConsText}
                        onChange={(e) => setBrokerConsText(e.target.value)}
                        className="w-full rounded-xl border border-line bg-bg/70 px-3 py-2 text-xs text-strong outline-none"
                      />
                    </div>
                  </div>

                  <div className="flex justify-end gap-3 border-t border-line pt-4">
                    <button
                      type="button"
                      onClick={() => setEditingBroker(null)}
                      className="btn btn-ghost !py-2.5 !text-xs"
                    >
                      Cancel
                    </button>
                    <button type="submit" className="btn btn-primary !py-2.5 !text-xs">
                      ✓ Save Broker &amp; Referral Links
                    </button>
                  </div>
                </div>

                {/* Live Broker Referral Card Preview */}
                <aside className="space-y-4">
                  <div className="glass sticky top-24 space-y-4 p-5">
                    <p className="font-mono text-[11px] font-bold text-muted uppercase">
                      Live Public Card Preview
                    </p>
                    <div className="flex items-center gap-3.5">
                      <BrokerBadge
                        name={editingBroker.name || 'Broker'}
                        shortCode={editingBroker.shortCode || 'BRK'}
                        bg={editingBroker.brandBg}
                        fg={editingBroker.brandFg}
                        logoUrl={editingBroker.logoUrl}
                        size={54}
                        radius={14}
                      />
                      <div>
                        <div className="flex items-center gap-2">
                          <strong className="font-display text-lg text-strong">
                            {editingBroker.name || 'Broker Name'}
                          </strong>
                          {editingBroker.ibRefUrl && (
                            <span className="rounded-full border border-[#00e676]/35 bg-[#00e676]/15 px-2 py-0.5 font-mono text-[10px] font-bold text-[#00e676]">
                              IB
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-muted">
                          ★ {(editingBroker.tpScore ?? 4.5).toFixed(1)} · Spread {editingBroker.spreadFrom}
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2 pt-2">
                      <span className="btn btn-primary !py-2 !text-xs">🔹 Trader ↗</span>
                      <span className="inline-flex items-center justify-center rounded-full border border-[#00e676]/45 bg-[#00e676]/15 py-2 font-display text-xs font-bold text-[#00e676]">
                        🤝 IB ↗
                      </span>
                    </div>
                  </div>
                </aside>
              </form>
            )}
          </div>
        )}

        {/* ================================================================= */}
        {/* TAB 4: CTRADER LICENSE KEY MANAGER (EMBEDDED FULL ENGINE)         */}
        {/* ================================================================= */}
        {activeTab === 'licenses' && <CtraderLicensePage embedded />}

        {/* ================================================================= */}
        {/* TAB 5: ALGO TRADE & BOT TRADE MANAGER (GOOGLE DRIVE TRIALS)       */}
        {/* ================================================================= */}
        {activeTab === 'algobots' && (
          <div className="space-y-6">
            {!editingBot ? (
              <div className="glass p-6">
                <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                  <div>
                    <h2 className="font-display text-xl font-bold text-strong">
                      Algo Trade &amp; Bot Trade Manager (Google Drive Trials)
                    </h2>
                    <p className="text-xs text-muted">
                      Publish cBots, Indicators, EAs &amp; Risk Tools to <code className="text-accent">/algo-bots</code> with direct Google Drive free trial download links.
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <input
                      type="search"
                      value={botSearch}
                      onChange={(e) => setBotSearch(e.target.value)}
                      placeholder="Search bot or indicator..."
                      className="rounded-xl border border-line bg-bg/70 px-3.5 py-2 text-xs text-strong outline-none focus:border-accent"
                    />
                    <button
                      type="button"
                      onClick={() => openEditBot(null)}
                      className="btn btn-primary !px-4 !py-2 !text-xs"
                    >
                      + Add Algo / Bot Trade
                    </button>
                  </div>
                </div>

                <div className="grid gap-4 lg:grid-cols-2">
                  {filteredBots.map((bot) => {
                    const isBotActive = bot.active !== false;
                    return (
                    <div
                      key={bot.id}
                      className={`flex flex-col justify-between gap-4 rounded-2xl border p-5 transition ${
                        isBotActive
                          ? 'border-line bg-bg/55'
                          : 'border-amber-500/35 bg-bg/35 opacity-80'
                      }`}
                    >
                      <div className="flex items-start gap-3.5">
                        <AlgoBotLogo
                          name={bot.name}
                          category={bot.category}
                          logoUrl={bot.logoUrl}
                          portrait
                          size={56}
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="rounded-full border border-[#00e676]/40 bg-[#00e676]/15 px-2.5 py-0.5 font-mono text-[10.5px] font-bold text-[#00e676]">
                                {bot.category}
                              </span>
                              <span
                                className={`rounded-full px-2 py-0.5 font-mono text-[10px] font-bold uppercase ${
                                  isBotActive
                                    ? 'border border-emerald-500/40 bg-emerald-500/15 text-emerald-400'
                                    : 'border border-amber-500/40 bg-amber-500/15 text-amber-300'
                                }`}
                              >
                                {isBotActive ? '● Active in Store' : '○ Hidden'}
                              </span>
                              <span className="font-mono text-xs text-muted">
                                {bot.platform} · {bot.version}
                              </span>
                            </div>
                            <span className="font-mono text-[11px] font-bold text-amber-300">
                              {bot.trialDays}d Trial
                            </span>
                          </div>
                          <h3 className="mt-2 font-display text-lg font-bold text-strong">{bot.name}</h3>
                          <p className="mt-1 text-xs text-muted">{bot.tagline}</p>
                          <p className="mt-2 truncate rounded-lg border border-line bg-card px-2.5 py-1.5 font-mono text-[11px] text-[#00e5ff]">
                            Drive: {bot.googleDriveUrl}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3">
                        <span className="font-mono text-[11px] text-faint">
                          {bot.fileName} ({bot.fileSize})
                        </span>
                        <div className="flex flex-wrap items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              const nextActive = !isBotActive;
                              saveCmsAlgoBot({ ...bot, active: nextActive });
                              showToast(
                                nextActive
                                  ? `Shown "${bot.name}" (Active in Store)`
                                  : `Hidden "${bot.name}" from Store`
                              );
                            }}
                            className={`cursor-pointer rounded-lg border px-2.5 py-1 font-mono text-[11px] font-bold transition ${
                              isBotActive
                                ? 'border-amber-500/40 bg-amber-500/12 text-amber-300 hover:bg-amber-500/20'
                                : 'border-emerald-500/40 bg-emerald-500/15 text-emerald-400 hover:bg-emerald-500/25'
                            }`}
                          >
                            {isBotActive ? 'Hide from Store' : 'Activate in Store'}
                          </button>
                          <a
                            href={bot.googleDriveUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="rounded-lg border border-tint/15 px-2.5 py-1 font-mono text-[11px] text-soft hover:text-strong"
                          >
                            Test Drive ↗
                          </a>
                          <button
                            type="button"
                            onClick={() => openEditBot(bot)}
                            className="cursor-pointer rounded-lg border border-accent/35 bg-brand/10 px-2.5 py-1 font-mono text-[11px] font-semibold text-accent"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              if (window.confirm(`Delete "${bot.name}"?`)) {
                                deleteCmsAlgoBot(bot.id);
                                showToast(`Deleted "${bot.name}"`);
                              }
                            }}
                            className="cursor-pointer rounded-lg border border-rose/35 bg-rose/10 px-2.5 py-1 font-mono text-[11px] text-rose"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    </div>
                    );
                  })}
                </div>
              </div>
            ) : (
              /* ADD / EDIT ALGO / BOT FORM */
              <form onSubmit={handleSaveBot} className="glass space-y-5 p-6">
                <div className="flex items-center justify-between border-b border-line pb-4">
                  <div>
                    <h2 className="font-display text-xl font-bold text-strong">
                      🤖 {editingBot.name ? `Edit: ${editingBot.name}` : 'Add New Algo Trade / Bot Trade'}
                    </h2>
                    <p className="text-xs text-muted">
                      Attach a Google Drive trial download URL so visitors on <code className="text-accent">/algo-bots</code> can download &amp; test immediately.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setEditingBot(null)}
                    className="cursor-pointer rounded-xl border border-line px-3.5 py-2 text-xs text-muted hover:text-strong"
                  >
                    Cancel
                  </button>
                </div>

                {/* Bot Logo Uploader & Preset Picker */}
                <div className="flex flex-col gap-4 rounded-2xl border border-accent/30 bg-brand/[0.05] p-4 sm:flex-row sm:items-center">
                  <AlgoBotLogo
                    name={editingBot.name || 'Bot Logo'}
                    category={editingBot.category}
                    logoUrl={editingBot.logoUrl}
                    portrait
                    size={96}
                    className="mx-auto sm:mx-0"
                  />
                  <div className="min-w-0 flex-1 space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="font-mono text-xs font-bold text-accent uppercase">
                        🎨 Bot Logo Emblem (Upload Image, Paste URL, or Pick Preset)
                      </p>
                      <button
                        type="button"
                        onClick={() => botLogoFileRef.current?.click()}
                        className="cursor-pointer rounded-xl border border-[#00e676]/45 bg-[#00e676]/15 px-3 py-1.5 font-mono text-xs font-bold text-[#00e676] transition hover:bg-[#00e676]/25"
                      >
                        ↑ Upload Logo (PNG/JPG/SVG)
                      </button>
                      <input
                        ref={botLogoFileRef}
                        type="file"
                        accept="image/*"
                        onChange={handleUploadBotLogo}
                        className="hidden"
                      />
                    </div>
                    <input
                      type="text"
                      value={editingBot.logoUrl || ''}
                      onChange={(e) => setEditingBot({ ...editingBot, logoUrl: e.target.value })}
                      placeholder="/bots/xauusd-tips-sniper.svg or https://..."
                      className="w-full rounded-xl border border-line bg-bg/80 px-3.5 py-2 font-mono text-xs text-strong outline-none focus:border-accent"
                    />
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-[10.5px] text-muted">Presets:</span>
                      {PRESET_BOT_LOGOS.map((preset) => (
                        <button
                          key={preset.url}
                          type="button"
                          onClick={() => setEditingBot({ ...editingBot, logoUrl: preset.url })}
                          className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-2 py-1 font-mono text-[10.5px] transition ${
                            editingBot.logoUrl === preset.url
                              ? 'border-accent bg-brand/20 font-bold text-accent'
                              : 'border-line bg-bg/60 text-soft hover:text-strong'
                          }`}
                        >
                          <img src={preset.url} alt={preset.label} className="h-4 w-4 rounded" />
                          <span>{preset.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Google Drive Trial Box */}
                <div className="space-y-3 rounded-2xl border border-[#00e5ff]/35 bg-[#00e5ff]/[0.05] p-4">
                  <p className="font-mono text-xs font-bold text-[#00e5ff] uppercase">
                    ⬇ Google Drive Trial Download Configuration
                  </p>
                  <div className="grid gap-3.5 sm:grid-cols-3">
                    <div className="sm:col-span-2">
                      <label className="mb-1 block text-xs font-semibold text-soft">
                        Google Drive Trial URL *
                      </label>
                      <input
                        type="url"
                        required
                        value={editingBot.googleDriveUrl}
                        onChange={(e) =>
                          setEditingBot({ ...editingBot, googleDriveUrl: e.target.value })
                        }
                        placeholder="https://drive.google.com/file/d/.../view?usp=sharing"
                        className="w-full rounded-xl border border-line bg-bg/80 px-3.5 py-2.5 font-mono text-xs text-strong outline-none focus:border-[#00e5ff]"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-soft">
                        Trial Period (Days)
                      </label>
                      <input
                        type="number"
                        min={1}
                        max={365}
                        value={editingBot.trialDays}
                        onChange={(e) =>
                          setEditingBot({ ...editingBot, trialDays: Number(e.target.value) || 14 })
                        }
                        className="w-full rounded-xl border border-line bg-bg/80 px-3.5 py-2.5 font-mono text-xs text-strong outline-none"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="mb-1 block text-xs font-semibold text-[#00e676]">
                        ⚙️ Setup Parameter Pack — Google Drive URL (.cbotset / .set / .zip)
                      </label>
                      <input
                        type="url"
                        value={editingBot.setupParameterUrl || ''}
                        onChange={(e) =>
                          setEditingBot({ ...editingBot, setupParameterUrl: e.target.value })
                        }
                        placeholder="https://drive.google.com/file/d/.../view?usp=sharing"
                        className="w-full rounded-xl border border-[#00e676]/35 bg-bg/80 px-3.5 py-2.5 font-mono text-xs text-strong outline-none focus:border-[#00e676]"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-soft">
                        Setup File Label (optional)
                      </label>
                      <input
                        type="text"
                        value={editingBot.setupParameterFileName || ''}
                        onChange={(e) =>
                          setEditingBot({ ...editingBot, setupParameterFileName: e.target.value })
                        }
                        placeholder="Setup_Parameters.cbotset"
                        className="w-full rounded-xl border border-line bg-bg/80 px-3.5 py-2.5 font-mono text-xs text-strong outline-none focus:border-[#00e676]"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-soft">File Name</label>
                      <input
                        type="text"
                        value={editingBot.fileName}
                        onChange={(e) => setEditingBot({ ...editingBot, fileName: e.target.value })}
                        placeholder="TP_GoldSniper_v2.0.algo"
                        className="w-full rounded-xl border border-line bg-bg/80 px-3.5 py-2 font-mono text-xs text-strong outline-none"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-soft">File Size</label>
                      <input
                        type="text"
                        value={editingBot.fileSize}
                        onChange={(e) => setEditingBot({ ...editingBot, fileSize: e.target.value })}
                        placeholder="540 KB"
                        className="w-full rounded-xl border border-line bg-bg/80 px-3.5 py-2 font-mono text-xs text-strong outline-none"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-soft">
                        Linked License Product ID
                      </label>
                      <input
                        type="text"
                        value={editingBot.licenseProductId || ''}
                        onChange={(e) =>
                          setEditingBot({ ...editingBot, licenseProductId: e.target.value })
                        }
                        placeholder="XAUUSD_TIPS_SNIPER"
                        className="w-full rounded-xl border border-line bg-bg/80 px-3.5 py-2 font-mono text-xs text-[#00e676] outline-none"
                      />
                    </div>
                  </div>
                </div>

                {/* Product Metadata */}
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  <div className="sm:col-span-2">
                    <label className="mb-1 block text-xs font-semibold text-soft">Bot / Algo Name *</label>
                    <input
                      type="text"
                      required
                      value={editingBot.name}
                      onChange={(e) => setEditingBot({ ...editingBot, name: e.target.value })}
                      placeholder="e.g., XAU/USD Real-Yield Sniper"
                      className="w-full rounded-xl border border-line bg-bg/70 px-3.5 py-2.5 text-sm font-semibold text-strong outline-none focus:border-accent"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-soft">Category</label>
                    <select
                      value={editingBot.category}
                      onChange={(e) =>
                        setEditingBot({
                          ...editingBot,
                          category: e.target.value as AlgoBotItem['category'],
                        })
                      }
                      className="w-full rounded-xl border border-line bg-bg/70 px-3 py-2.5 text-xs text-strong outline-none"
                    >
                      <option value="cBot">cBot</option>
                      <option value="Indicator">Indicator</option>
                      <option value="Tool">Tool</option>
                      <option value="EA">EA (MT4/MT5)</option>
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-soft">Platform</label>
                    <select
                      value={editingBot.platform}
                      onChange={(e) =>
                        setEditingBot({
                          ...editingBot,
                          platform: e.target.value as AlgoBotItem['platform'],
                        })
                      }
                      className="w-full rounded-xl border border-line bg-bg/70 px-3 py-2.5 text-xs text-strong outline-none"
                    >
                      <option value="cTrader (.NET 6)">cTrader (.NET 6)</option>
                      <option value="MT5">MT5</option>
                      <option value="MT4">MT4</option>
                      <option value="TradingView">TradingView</option>
                    </select>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-semibold text-soft">Version</label>
                    <input
                      type="text"
                      value={editingBot.version}
                      onChange={(e) => setEditingBot({ ...editingBot, version: e.target.value })}
                      className="w-full rounded-xl border border-line bg-bg/70 px-3 py-2 font-mono text-xs text-strong outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-soft">Timeframe</label>
                    <input
                      type="text"
                      value={editingBot.timeframe}
                      onChange={(e) => setEditingBot({ ...editingBot, timeframe: e.target.value })}
                      className="w-full rounded-xl border border-line bg-bg/70 px-3 py-2 text-xs text-strong outline-none"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="mb-1 block text-xs font-semibold text-soft">Target Markets</label>
                    <input
                      type="text"
                      value={editingBot.markets}
                      onChange={(e) => setEditingBot({ ...editingBot, markets: e.target.value })}
                      placeholder="GBP/USD, EUR/USD, XAU/USD"
                      className="w-full rounded-xl border border-line bg-bg/70 px-3 py-2 text-xs text-strong outline-none"
                    />
                  </div>

                  {/* Performance Metrics */}
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-soft">Win Rate</label>
                    <input
                      type="text"
                      value={editingBot.metrics.winRate}
                      onChange={(e) =>
                        setEditingBot({
                          ...editingBot,
                          metrics: { ...editingBot.metrics, winRate: e.target.value },
                        })
                      }
                      className="w-full rounded-xl border border-line bg-bg/70 px-3 py-2 font-mono text-xs text-[#00e676] outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-soft">Profit Factor</label>
                    <input
                      type="text"
                      value={editingBot.metrics.profitFactor}
                      onChange={(e) =>
                        setEditingBot({
                          ...editingBot,
                          metrics: { ...editingBot.metrics, profitFactor: e.target.value },
                        })
                      }
                      className="w-full rounded-xl border border-line bg-bg/70 px-3 py-2 font-mono text-xs text-[#00e5ff] outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-soft">Max Drawdown</label>
                    <input
                      type="text"
                      value={editingBot.metrics.maxDrawdown}
                      onChange={(e) =>
                        setEditingBot({
                          ...editingBot,
                          metrics: { ...editingBot.metrics, maxDrawdown: e.target.value },
                        })
                      }
                      className="w-full rounded-xl border border-line bg-bg/70 px-3 py-2 font-mono text-xs text-amber-300 outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-soft">Avg R:R</label>
                    <input
                      type="text"
                      value={editingBot.metrics.avgRR}
                      onChange={(e) =>
                        setEditingBot({
                          ...editingBot,
                          metrics: { ...editingBot.metrics, avgRR: e.target.value },
                        })
                      }
                      className="w-full rounded-xl border border-line bg-bg/70 px-3 py-2 font-mono text-xs text-strong outline-none"
                    />
                  </div>

                  <div className="sm:col-span-2 lg:col-span-4">
                    <label className="mb-1 block text-xs font-semibold text-soft">Headline Tagline</label>
                    <input
                      type="text"
                      required
                      value={editingBot.tagline}
                      onChange={(e) => setEditingBot({ ...editingBot, tagline: e.target.value })}
                      placeholder="Short value proposition displayed at the top of the card..."
                      className="w-full rounded-xl border border-line bg-bg/70 px-3.5 py-2 text-xs text-strong outline-none"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="mb-1 block text-xs font-semibold text-soft">Detailed Description</label>
                    <textarea
                      rows={4}
                      value={editingBot.description}
                      onChange={(e) => setEditingBot({ ...editingBot, description: e.target.value })}
                      className="w-full rounded-xl border border-line bg-bg/70 px-3.5 py-2 text-xs text-strong outline-none"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="mb-1 block text-xs font-semibold text-soft">
                      Key Features (one per line)
                    </label>
                    <textarea
                      rows={4}
                      value={botFeaturesText}
                      onChange={(e) => setBotFeaturesText(e.target.value)}
                      className="w-full rounded-xl border border-line bg-bg/70 px-3.5 py-2 text-xs text-strong outline-none"
                    />
                  </div>

                  {/* Store Metadata (Rating, Downloads, Price Label) */}
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-soft">Store Rating (1–5)</label>
                    <input
                      type="number"
                      step="0.1"
                      min={1}
                      max={5}
                      value={editingBot.rating ?? 4.9}
                      onChange={(e) =>
                        setEditingBot({ ...editingBot, rating: Number(e.target.value) || 4.9 })
                      }
                      className="w-full rounded-xl border border-line bg-bg/70 px-3 py-2 font-mono text-xs text-star outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-soft">Downloads Count</label>
                    <input
                      type="number"
                      min={0}
                      value={editingBot.downloads ?? 320}
                      onChange={(e) =>
                        setEditingBot({ ...editingBot, downloads: Number(e.target.value) || 0 })
                      }
                      className="w-full rounded-xl border border-line bg-bg/70 px-3 py-2 font-mono text-xs text-strong outline-none"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="mb-1 block text-xs font-semibold text-soft">Store Price / Trial Badge</label>
                    <input
                      type="text"
                      value={editingBot.priceLabel || ''}
                      onChange={(e) => setEditingBot({ ...editingBot, priceLabel: e.target.value })}
                      placeholder="Free 14D Trial · VIP via IB"
                      className="w-full rounded-xl border border-line bg-bg/70 px-3.5 py-2 text-xs text-[#00e676] outline-none"
                    />
                  </div>
                  <div className="sm:col-span-2 lg:col-span-4">
                    <label className="mb-1 block text-xs font-semibold text-soft">
                      Strategy Logic / How It Works (SEO Content Depth — optional)
                    </label>
                    <textarea
                      rows={3}
                      value={editingBot.strategyLogic || ''}
                      onChange={(e) => setEditingBot({ ...editingBot, strategyLogic: e.target.value })}
                      placeholder="Explain entry logic, yield spread filters, SL/TP management (auto-generated if left blank)..."
                      className="w-full rounded-xl border border-line bg-bg/70 px-3.5 py-2 text-xs text-strong outline-none"
                    />
                  </div>

                  <div className="sm:col-span-2 lg:col-span-4">
                    <label className="inline-flex cursor-pointer items-center gap-2.5 rounded-xl border border-line bg-bg/60 px-3.5 py-2.5 text-xs font-semibold text-strong">
                      <input
                        type="checkbox"
                        checked={editingBot.active !== false}
                        onChange={(e) => setEditingBot({ ...editingBot, active: e.target.checked })}
                        className="h-4 w-4 cursor-pointer accent-emerald-500"
                      />
                      <span>
                        {editingBot.active !== false
                          ? '● Active — Visible publicly in Algo Store (/algo-bots)'
                          : '○ Hidden — Concealed from public Algo Store (Admin preview only)'}
                      </span>
                    </label>
                  </div>
                </div>

                {/* Embedded Google Drive PDF Documents Manager (Backtest, User Manual, Setfiles) */}
                <div className="space-y-3 rounded-2xl border border-accent/35 bg-brand/[0.05] p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="font-mono text-xs font-bold text-accent uppercase">
                        📄 Embedded Google Drive PDF Documents (Backtest, User Guide, etc.)
                      </p>
                      <p className="mt-0.5 text-[11px] text-muted">
                        Paste any Google Drive PDF share link (&quot;Anyone with the link can view&quot;). It automatically embeds inline on the bot&apos;s product page.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        const newDoc: AlgoBotDocument = {
                          id: `doc-${Date.now().toString(36)}`,
                          title: 'Backtest Report (PDF)',
                          type: 'Backtest',
                          googleDriveUrl: '',
                          description: '',
                        };
                        setEditingBot({
                          ...editingBot,
                          documents: [...(editingBot.documents || []), newDoc],
                        });
                      }}
                      className="cursor-pointer rounded-xl border border-[#00e676]/45 bg-[#00e676]/15 px-3 py-1.5 font-mono text-xs font-bold text-[#00e676] transition hover:bg-[#00e676]/25"
                    >
                      + Add PDF Document
                    </button>
                  </div>

                  {(editingBot.documents || []).length === 0 ? (
                    <p className="rounded-xl border border-line bg-bg/50 px-3.5 py-3 text-xs text-muted">
                      No PDF documents attached yet. Click &quot;+ Add PDF Document&quot; to embed a Backtest Report or User Guide from Google Drive.
                    </p>
                  ) : (
                    <div className="space-y-2.5">
                      {(editingBot.documents || []).map((doc, idx) => (
                        <div
                          key={doc.id}
                          className="grid gap-2.5 rounded-xl border border-line bg-bg/65 p-3 sm:grid-cols-12"
                        >
                          <div className="sm:col-span-4">
                            <label className="mb-1 block text-[10.5px] font-semibold text-muted">
                              Document Title
                            </label>
                            <input
                              type="text"
                              value={doc.title}
                              onChange={(e) => {
                                const nextDocs = [...(editingBot.documents || [])];
                                nextDocs[idx] = { ...doc, title: e.target.value };
                                setEditingBot({ ...editingBot, documents: nextDocs });
                              }}
                              placeholder="Backtest Report 2024–2026 (PDF)"
                              className="w-full rounded-lg border border-line bg-bg px-2.5 py-1.5 text-xs text-strong outline-none focus:border-accent"
                            />
                          </div>
                          <div className="sm:col-span-2">
                            <label className="mb-1 block text-[10.5px] font-semibold text-muted">
                              Category
                            </label>
                            <select
                              value={doc.type}
                              onChange={(e) => {
                                const nextDocs = [...(editingBot.documents || [])];
                                nextDocs[idx] = {
                                  ...doc,
                                  type: e.target.value as AlgoBotDocument['type'],
                                };
                                setEditingBot({ ...editingBot, documents: nextDocs });
                              }}
                              className="w-full rounded-lg border border-line bg-bg px-2 py-1.5 text-xs text-strong outline-none focus:border-accent"
                            >
                              <option value="Backtest">Backtest</option>
                              <option value="User Guide">User Guide</option>
                              <option value="Setfile Guide">Setfile Guide</option>
                              <option value="Risk Report">Risk Report</option>
                              <option value="Other">Other</option>
                            </select>
                          </div>
                          <div className="sm:col-span-5">
                            <label className="mb-1 block text-[10.5px] font-semibold text-muted">
                              Google Drive PDF Link
                            </label>
                            <input
                              type="url"
                              value={doc.googleDriveUrl}
                              onChange={(e) => {
                                const nextDocs = [...(editingBot.documents || [])];
                                nextDocs[idx] = { ...doc, googleDriveUrl: e.target.value };
                                setEditingBot({ ...editingBot, documents: nextDocs });
                              }}
                              placeholder="https://drive.google.com/file/d/.../view?usp=sharing"
                              className="w-full rounded-lg border border-line bg-bg px-2.5 py-1.5 font-mono text-[11px] text-accent outline-none focus:border-accent"
                            />
                          </div>
                          <div className="flex items-end justify-end sm:col-span-1">
                            <button
                              type="button"
                              onClick={() => {
                                const nextDocs = (editingBot.documents || []).filter((_, i) => i !== idx);
                                setEditingBot({ ...editingBot, documents: nextDocs });
                              }}
                              title="Remove PDF"
                              className="cursor-pointer rounded-lg border border-rose/35 bg-rose/10 px-2.5 py-1.5 text-xs font-bold text-rose hover:bg-rose/20"
                            >
                              ✕
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex justify-end gap-3 border-t border-line pt-4">
                  <button
                    type="button"
                    onClick={() => setEditingBot(null)}
                    className="btn btn-ghost !py-2.5 !text-xs"
                  >
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary !py-2.5 !text-xs">
                    ✓ Publish Algo / Bot to /algo-bots
                  </button>
                </div>
              </form>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
