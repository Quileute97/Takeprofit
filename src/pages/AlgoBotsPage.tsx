import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlgoBotLogo } from '../components/Visuals';
import { SITE_FB_GROUP_URL, SITE_TG_CHANNEL_URL, SITE_TG_GROUP_URL } from '../config/site';
import { useCmsAlgoBots, type AlgoBotItem } from '../data/cmsStore';
import { useI18n } from '../i18n/I18nContext';

type CategoryFilter = 'all' | AlgoBotItem['category'];
type PlatformFilter = 'all' | AlgoBotItem['platform'];
type SortOption = 'featured' | 'rating' | 'downloads' | 'name';

function formatDownloads(n?: number): string {
  const v = n ?? 320;
  if (v >= 1000) return `${(v / 1000).toFixed(1)}k`;
  return String(v);
}

function parsePercentNum(str: string): number {
  const m = (str || '').match(/(\d+(?:\.\d+)?)/);
  if (!m) return 72;
  const val = parseFloat(m[1]);
  return Math.max(18, Math.min(100, val));
}

function getNormalizedPlatformBadge(bot: AlgoBotItem): string {
  const platShort = bot.platform.startsWith('cTrader') ? 'cTrader' : bot.platform;
  return `${bot.category} · ${platShort}`;
}

function getNormalizedFileName(bot: AlgoBotItem): string {
  const raw = (bot.fileName || '').trim();
  const base = raw ? raw.replace(/\.(algo|ex5|ex4|mq5|mq4|pine|zip)$/i, '') : bot.slug;
  if (bot.platform === 'MT5') return `${base}.ex5`;
  if (bot.platform === 'MT4') return `${base}.ex4`;
  if (bot.platform === 'TradingView') return `${base}.pine`;
  return `${base}.algo`;
}

export const AlgoBotsPage: React.FC = () => {
  const { locale, lp } = useI18n();
  const isVi = locale === 'vi';
  const allAlgoBots = useCmsAlgoBots();
  const algoBots = useMemo(() => allAlgoBots.filter((b) => b.active !== false), [allAlgoBots]);

  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('all');
  const [platformFilter, setPlatformFilter] = useState<PlatformFilter>('all');
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [pdfOnly, setPdfOnly] = useState(false);
  const [search, setSearch] = useState('');

  const storeStats = useMemo(() => {
    const totalInstalls = algoBots.reduce((sum, b) => sum + (b.downloads ?? 320), 0);
    const avgRating =
      algoBots.length > 0
        ? algoBots.reduce((sum, b) => sum + (b.rating ?? 4.9), 0) / algoBots.length
        : 4.9;
    const totalPdfs = algoBots.reduce((sum, b) => sum + (b.documents?.length ?? 0), 0);
    return { totalInstalls, avgRating, totalPdfs };
  }, [algoBots]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = algoBots.filter((item) => {
      if (categoryFilter !== 'all' && item.category !== categoryFilter) return false;
      if (platformFilter !== 'all' && item.platform !== platformFilter) return false;
      if (pdfOnly && (!item.documents || item.documents.length === 0)) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.markets.toLowerCase().includes(q) ||
        item.platform.toLowerCase().includes(q) ||
        item.tagline.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q)
      );
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'rating') return (b.rating ?? 4.8) - (a.rating ?? 4.8);
      if (sortBy === 'downloads') return (b.downloads ?? 320) - (a.downloads ?? 320);
      if (sortBy === 'name') return a.name.localeCompare(b.name);
      return (
        Number(Boolean(b.featured)) - Number(Boolean(a.featured)) ||
        (b.downloads ?? 0) - (a.downloads ?? 0)
      );
    });
  }, [algoBots, categoryFilter, platformFilter, pdfOnly, sortBy, search]);

  const categoryTabs: { id: CategoryFilter; label: string; icon: string }[] = [
    {
      id: 'all',
      label: isVi ? `Tất cả (${algoBots.length})` : `All Models (${algoBots.length})`,
      icon: '✦',
    },
    { id: 'cBot', label: 'cBots', icon: '⚡' },
    { id: 'Indicator', label: 'Indicators', icon: '📈' },
    { id: 'Tool', label: isVi ? 'Quản trị rủi ro' : 'Risk Shields', icon: '🛡️' },
    { id: 'EA', label: 'MT4 / MT5 EA', icon: '🤖' },
  ];

  const platforms: { id: PlatformFilter; label: string }[] = [
    { id: 'all', label: isVi ? 'Mọi nền tảng' : 'All Platforms' },
    { id: 'cTrader (.NET 6)', label: 'cTrader (.NET 6)' },
    { id: 'MT5', label: 'MT5' },
    { id: 'MT4', label: 'MT4' },
    { id: 'TradingView', label: 'TradingView' },
  ];

  const quickPrompts = [
    { label: '⚡ XAU/USD Gold', q: 'XAU/USD' },
    { label: '📊 Macro Spread', q: 'Macro' },
    { label: '💷 GBP/USD Swing', q: 'GBP/USD' },
    { label: '🛡️ Prop-Firm Guard', q: 'Prop-Firm' },
  ];

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#05070e] pb-24 text-slate-100">
      {/* Ambient AI Neural Backdrop */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[640px] overflow-hidden" aria-hidden="true">
        <div
          className="absolute -left-24 -top-24 h-[460px] w-[460px] rounded-full blur-[120px]"
          style={{ background: 'radial-gradient(circle, rgba(0, 229, 255, 0.22), transparent 70%)' }}
        />
        <div
          className="absolute -right-24 top-10 h-[480px] w-[480px] rounded-full blur-[130px]"
          style={{ background: 'radial-gradient(circle, rgba(139, 92, 246, 0.22), transparent 70%)' }}
        />
        <div
          className="ai-neural-grid absolute inset-0"
          style={{ maskImage: 'radial-gradient(75% 70% at 50% 20%, #000, transparent)' }}
        />
      </div>

      {/* 1. AI QUANT STORE HERO */}
      <section className="relative border-b border-white/[0.07]">
        <div className="mx-auto max-w-[1300px] px-5 pb-12 pt-28 sm:px-8 sm:pb-14 sm:pt-36">
          <div className="grid gap-8 lg:grid-cols-[1.25fr_0.95fr] lg:items-end">
            {/* Left: AI Brand Headline & Live Telemetry Strip */}
            <div>
              <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-[#00e5ff]/35 bg-[#00e5ff]/[0.08] px-3.5 py-1.5 font-mono text-[11px] font-bold tracking-wider text-[#00e5ff] shadow-[0_0_24px_-6px_rgba(0,229,255,0.45)] backdrop-blur">
                <span className="h-2 w-2 animate-pulse rounded-full bg-[#00e676] shadow-[0_0_10px_#00e676]" />
                <span>TAKEPROFIT AI ALGO LAB · CTRADER AUTOMATE .NET 6</span>
              </div>

              <h1 className="tight mt-5 font-display text-3xl font-extrabold leading-[1.08] tracking-tight text-white sm:text-5xl lg:text-[3.4rem]">
                {isVi ? (
                  <>
                    Hệ sinh thái{' '}
                    <span className="bg-gradient-to-r from-[#00e5ff] via-[#8b5cf6] to-[#00e676] bg-clip-text text-transparent">
                      AI Algo &amp; cTrader Bot
                    </span>{' '}
                    thế hệ mới.
                  </>
                ) : (
                  <>
                    Next-Gen{' '}
                    <span className="bg-gradient-to-r from-[#00e5ff] via-[#a78bfa] to-[#00e676] bg-clip-text text-transparent">
                      AI Quant &amp; cTrader
                    </span>{' '}
                    Algo Store.
                  </>
                )}
              </h1>

              <p className="mt-4 max-w-2xl text-sm leading-relaxed text-slate-300/90 sm:text-base">
                {isVi
                  ? 'Kho cBot tự động, chỉ báo chênh lệch lãi suất vĩ mô và lá chắn quản trị rủi ro chuẩn AccessRights.None — tích hợp sẵn trình xem PDF Backtest & Hướng dẫn xác thực trực tiếp cùng bảo mật chữ ký số ECDSA P-256.'
                  : 'Deploy sandbox-safe AccessRights.None cBots, sovereign yield-spread indicators, and prop-firm equity shields — complete with verified inline PDF Backtest reports and ECDSA P-256 cryptographic licensing.'}
              </p>

              {/* 4 Live Telemetry Stat Chips */}
              <div className="mt-6 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                {[
                  {
                    label: isVi ? 'Hệ thống Active' : 'Active Systems',
                    value: String(algoBots.length).padStart(2, '0'),
                    color: 'text-[#00e5ff]',
                  },
                  {
                    label: isVi ? 'Lượt cài đặt' : 'Total Installs',
                    value: formatDownloads(storeStats.totalInstalls),
                    color: 'text-[#00e676]',
                  },
                  {
                    label: isVi ? 'Đánh giá TB' : 'Avg Rating',
                    value: `★ ${storeStats.avgRating.toFixed(1)}`,
                    color: 'text-amber-300',
                  },
                  {
                    label: isVi ? 'Tài liệu PDF' : 'PDF Reports',
                    value:
                      storeStats.totalPdfs === 1
                        ? '1 Doc'
                        : `${storeStats.totalPdfs} Docs`,
                    color: 'text-[#a78bfa]',
                  },
                ].map((stat) => (
                  <div
                    key={stat.label}
                    className="rounded-2xl border border-white/[0.08] bg-white/[0.03] px-3.5 py-2.5 backdrop-blur"
                  >
                    <span className="block font-mono text-[10px] tracking-wider text-slate-400 uppercase">
                      {stat.label}
                    </span>
                    <strong className={`num mt-0.5 block font-mono text-base font-extrabold ${stat.color}`}>
                      {stat.value}
                    </strong>
                  </div>
                ))}
              </div>
            </div>

            {/* Right: Futuristic AI Smart Command Search & Quick Prompts */}
            <div className="rounded-3xl border border-[#00e5ff]/25 bg-[#0a0f1d]/85 p-5 shadow-[0_24px_64px_-24px_rgba(0,229,255,0.22)] backdrop-blur-xl">
              <div className="flex items-center justify-between gap-2 pb-3">
                <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold tracking-wider text-[#00e5ff] uppercase">
                  <span>⌘</span>
                  <span>{isVi ? 'Tìm kiếm nhanh hệ thống Algo' : 'AI System Command Finder'}</span>
                </span>
                <span
                  title="Sandbox-safe: No unauthorized filesystem or network access."
                  className="group/tip relative inline-flex cursor-help items-center gap-1 rounded-md border border-slate-600/70 bg-slate-800/80 px-2 py-0.5 font-mono text-[10px] font-semibold text-slate-200 select-none"
                >
                  <span className="text-[#00e5ff]">ⓘ</span>
                  <span>AccessRights.None</span>
                  <span className="pointer-events-none invisible absolute right-0 top-full z-30 mt-2 w-60 rounded-xl border border-[#00e5ff]/35 bg-[#070b16] p-2.5 font-sans text-[11px] font-normal leading-snug text-slate-200 opacity-0 shadow-2xl transition group-hover/tip:visible group-hover/tip:opacity-100">
                    Sandbox-safe: No unauthorized filesystem or network access.
                  </span>
                </span>
              </div>

              <div className="flex items-center gap-2.5 rounded-2xl border border-white/15 bg-[#050812] px-4 py-3 transition focus-within:border-[#00e5ff]/70 focus-within:shadow-[0_0_20px_-4px_rgba(0,229,255,0.45)]">
                <svg
                  className="h-4 w-4 shrink-0 text-[#00e5ff]"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    d="m20 20-4.2-4.2M10.8 17.6a6.8 6.8 0 1 0 0-13.6 6.8 6.8 0 0 0 0 13.6Z"
                  />
                </svg>
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={
                    isVi
                      ? 'Nhập tên bot, XAU/USD, GBP/USD, Risk Guard...'
                      : 'Search cBot, XAU/USD, Macro Spread, Prop-Firm...'
                  }
                  className="w-full bg-transparent font-mono text-xs text-white outline-none placeholder:text-slate-500 sm:text-sm"
                />
                {search && (
                  <button
                    type="button"
                    onClick={() => setSearch('')}
                    className="cursor-pointer rounded-md bg-white/10 px-2 py-0.5 font-mono text-[10px] text-slate-300 hover:text-white"
                  >
                    ESC
                  </button>
                )}
              </div>

              {/* 1-Click Quick AI Filter Prompts */}
              <div className="mt-3 flex flex-wrap gap-1.5">
                {quickPrompts.map((qp) => {
                  const active = search.toLowerCase() === qp.q.toLowerCase();
                  return (
                    <button
                      key={qp.q}
                      type="button"
                      onClick={() => setSearch(active ? '' : qp.q)}
                      className={`cursor-pointer rounded-lg border px-2.5 py-1 font-mono text-[10.5px] font-semibold transition ${
                        active
                          ? 'border-[#00e5ff]/60 bg-[#00e5ff]/15 text-[#00e5ff]'
                          : 'border-white/10 bg-white/[0.03] text-slate-300 hover:border-white/25 hover:text-white'
                      }`}
                    >
                      {qp.label}
                    </button>
                  );
                })}
              </div>

              <div className="mt-4 grid grid-cols-2 gap-2.5 border-t border-white/[0.07] pt-3.5">
                <Link
                  to={lp('/ib-partners')}
                  className="inline-flex h-10 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl bg-gradient-to-r from-[#00e676] to-[#10b981] px-3 font-display text-xs font-extrabold text-slate-950 shadow-[0_0_20px_-4px_rgba(0,230,118,0.55)] transition hover:brightness-110"
                >
                  <span>🤝</span>
                  <span>{isVi ? 'Nhận VIP qua IB' : 'Free VIP via IB'}</span>
                </Link>
                <Link
                  to={lp('/ctrader-license')}
                  className="inline-flex h-10 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border border-[#8b5cf6]/45 bg-[#8b5cf6]/15 px-3 font-display text-xs font-bold text-[#d8ccff] transition hover:border-[#a78bfa] hover:bg-[#8b5cf6]/25 hover:text-white"
                >
                  <span>🔑</span>
                  <span>License Portal</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. FLOATING CYBER CONTROL DOCK + AI PRODUCT GRID */}
      <section className="relative mx-auto max-w-[1300px] px-5 pt-8 sm:px-8">
        <div className="mb-8 flex flex-col gap-3 rounded-2xl border border-white/[0.09] bg-[#0b1020]/85 p-3 shadow-xl backdrop-blur-xl lg:flex-row lg:items-center lg:justify-between">
          {/* Category Pills (smooth horizontal scroll on mobile) */}
          <div className="flex flex-nowrap items-center gap-1.5 overflow-x-auto pb-1 lg:flex-wrap lg:overflow-visible lg:pb-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {categoryTabs.map((tab) => {
              const active = categoryFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setCategoryFilter(tab.id)}
                  className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-xl px-3.5 py-2 font-display text-xs font-bold transition sm:text-[0.82rem] ${
                    active
                      ? 'bg-gradient-to-r from-[#00e5ff] to-[#3b82f6] text-slate-950 shadow-[0_0_20px_-4px_rgba(0,229,255,0.65)]'
                      : 'text-slate-300 hover:bg-white/[0.06] hover:text-white'
                  }`}
                >
                  <span>{tab.icon}</span>
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Right Controls: PDF Verified Toggle + Platform + Sort */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setPdfOnly((v) => !v)}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl border px-3 py-2 font-mono text-xs font-semibold transition ${
                pdfOnly
                  ? 'border-[#00e5ff]/60 bg-[#00e5ff]/15 text-[#00e5ff]'
                  : 'border-white/10 bg-[#060913] text-slate-300 hover:border-white/25'
              }`}
            >
              <span>📄</span>
              <span>{isVi ? 'Có PDF Backtest' : 'PDF Verified'}</span>
            </button>

            <select
              aria-label="Filter by platform"
              value={platformFilter}
              onChange={(e) => setPlatformFilter(e.target.value as PlatformFilter)}
              className="cursor-pointer rounded-xl border border-white/10 bg-[#060913] px-3 py-2 font-mono text-xs text-slate-200 outline-none focus:border-[#00e5ff]"
            >
              {platforms.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.label}
                </option>
              ))}
            </select>

            <select
              aria-label="Sort store products"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="cursor-pointer rounded-xl border border-white/10 bg-[#060913] px-3 py-2 font-mono text-xs text-slate-200 outline-none focus:border-[#00e5ff]"
            >
              <option value="featured">{isVi ? 'Sắp xếp: Nổi bật' : 'Sort: Featured'}</option>
              <option value="rating">{isVi ? 'Đánh giá cao nhất' : 'Sort: Top Rated'}</option>
              <option value="downloads">{isVi ? 'Tải nhiều nhất' : 'Sort: Most Installed'}</option>
              <option value="name">{isVi ? 'Tên A → Z' : 'Sort: Name A–Z'}</option>
            </select>
          </div>
        </div>

        {/* AI Product Cards Grid */}
        {filtered.length === 0 ? (
          <div className="ai-card rounded-3xl p-12 text-center">
            <p className="font-mono text-xs font-bold tracking-widest text-[#00e5ff] uppercase">
              0 MODELS MATCHED
            </p>
            <p className="mt-2 font-display text-lg font-bold text-white">
              {isVi ? 'Không tìm thấy hệ thống Algo / Bot phù hợp' : 'No matching Algo / Bot models found'}
            </p>
            <button
              type="button"
              onClick={() => {
                setCategoryFilter('all');
                setPlatformFilter('all');
                setPdfOnly(false);
                setSearch('');
              }}
              className="mt-4 cursor-pointer rounded-full border border-[#00e5ff]/45 bg-[#00e5ff]/15 px-4 py-2 font-mono text-xs font-bold text-[#00e5ff] transition hover:bg-[#00e5ff]/25"
            >
              {isVi ? 'Đặt lại bộ lọc' : 'Reset Filters'}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((bot) => {
              const pdfCount = (bot.documents || []).length;
              const winPct = parsePercentNum(bot.metrics.winRate);
              const normalizedFile = getNormalizedFileName(bot);
              const platformBadge = getNormalizedPlatformBadge(bot);
              const showTagline =
                Boolean(bot.tagline?.trim()) &&
                bot.tagline.trim().toLowerCase() !== bot.platform.toLowerCase();
              const accentHex =
                bot.category === 'cBot'
                  ? '#00e676'
                  : bot.category === 'Indicator'
                  ? '#00e5ff'
                  : '#a78bfa';

              return (
                <article
                  key={bot.id}
                  className="ai-card spot group relative flex flex-col justify-between overflow-hidden rounded-[26px] p-5 hover:-translate-y-1.5"
                >
                  {/* Top Neural Telemetry Bar */}
                  <div>
                    <div className="mb-4 flex items-center justify-between gap-2 border-b border-white/[0.07] pb-2.5 font-mono text-[10.5px]">
                      <span className="inline-flex items-center gap-1.5 font-bold uppercase" style={{ color: accentHex }}>
                        <span
                          className="h-1.5 w-1.5 rounded-full"
                          style={{ backgroundColor: accentHex, boxShadow: `0 0 8px ${accentHex}` }}
                        />
                        {platformBadge}
                      </span>
                      <span className="rounded-md border border-white/10 bg-white/[0.04] px-2 py-0.5 text-slate-200">
                        {bot.version}
                      </span>
                    </div>

                    {/* Main Split: 4x6 Portrait Poster + Core Spec Readout */}
                    <div className="flex gap-4">
                      <Link
                        to={lp(`/algo-bots/${bot.slug}`)}
                        className="relative shrink-0"
                        aria-label={`Inspect ${bot.name}`}
                      >
                        <AlgoBotLogo
                          name={bot.name}
                          category={bot.category}
                          logoUrl={bot.logoUrl}
                          portrait
                          size={128}
                          className="rounded-2xl border border-white/15 ring-1 ring-white/10 transition-transform duration-300 group-hover:scale-[1.03] group-hover:ring-[#00e5ff]/50"
                        />
                        <span className="absolute bottom-2 left-2 rounded-md bg-black/80 px-1.5 py-0.5 font-mono text-[9.5px] font-bold text-[#00e676] backdrop-blur">
                          {bot.trialDays}D FREE
                        </span>
                      </Link>

                      <div className="flex min-w-0 flex-1 flex-col justify-between">
                        <div>
                          <Link to={lp(`/algo-bots/${bot.slug}`)} className="block">
                            <h2 className="line-clamp-2 font-display text-[1.12rem] font-extrabold leading-snug text-white transition-colors group-hover:text-[#00e5ff]">
                              {bot.name}
                            </h2>
                          </Link>

                          <div className="mt-2 flex flex-wrap items-center gap-2 font-mono text-[11px]">
                            <span className="font-bold text-amber-300">
                              ★ {(bot.rating ?? 4.9).toFixed(1)}
                            </span>
                            <span className="text-slate-300">⬇ {formatDownloads(bot.downloads)}</span>
                            {pdfCount > 0 && (
                              <span className="rounded-md border border-[#00e5ff]/35 bg-[#00e5ff]/12 px-1.5 py-0.5 text-[10px] font-bold text-[#00e5ff]">
                                📄 {pdfCount} PDF
                              </span>
                            )}
                            {bot.setupParameterUrl && (
                              <span className="rounded-md border border-[#00e676]/35 bg-[#00e676]/12 px-1.5 py-0.5 text-[10px] font-bold text-[#00e676]">
                                ⚙️ Setfile
                              </span>
                            )}
                          </div>
                        </div>

                        {/* AI Telemetry Performance Bars (Enhanced Readability Contrast) */}
                        <div className="mt-3 space-y-2 rounded-2xl border border-white/[0.09] bg-[#050812]/90 p-2.5">
                          <div>
                            <div className="flex items-center justify-between font-mono text-[10.5px]">
                              <span className="font-medium text-slate-200">Win Rate</span>
                              <strong className="text-[#00e676]">{bot.metrics.winRate}</strong>
                            </div>
                            <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-white/12">
                              <div
                                className="h-full rounded-full bg-gradient-to-r from-[#00e5ff] to-[#00e676]"
                                style={{ width: `${winPct}%` }}
                              />
                            </div>
                          </div>
                          <div className="grid grid-cols-2 gap-1.5 border-t border-white/[0.07] pt-1.5 font-mono text-[10.5px]">
                            <div>
                              <span className="block font-medium text-slate-300">PF</span>
                              <strong className="text-[#00e5ff]">{bot.metrics.profitFactor}</strong>
                            </div>
                            <div className="text-right">
                              <span className="block font-medium text-slate-300">Max DD</span>
                              <strong className="text-amber-300">{bot.metrics.maxDrawdown}</strong>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Tagline (skip if redundant platform string) */}
                    {showTagline && (
                      <p className="mt-4 line-clamp-2 text-xs leading-relaxed text-slate-200/90 sm:text-[0.83rem]">
                        {bot.tagline}
                      </p>
                    )}

                    {/* Markets / Timeframe / Security Chips */}
                    <div className="mt-3 flex flex-wrap gap-1.5 font-mono text-[10.5px]">
                      <span className="rounded-lg border border-white/12 bg-white/[0.04] px-2 py-0.5 text-slate-100">
                        {bot.markets}
                      </span>
                      <span className="rounded-lg border border-white/12 bg-white/[0.04] px-2 py-0.5 text-slate-300">
                        {bot.timeframe}
                      </span>
                      <span className="rounded-lg border border-[#00e676]/30 bg-[#00e676]/[0.08] px-2 py-0.5 text-[#00e676]">
                        ECDSA P-256
                      </span>
                    </div>
                  </div>

                  {/* Action Footer */}
                  <div className="mt-5 flex items-center justify-between gap-2 border-t border-white/[0.08] pt-3.5">
                    <div className="min-w-0">
                      <span className="block truncate font-mono text-[11px] font-bold text-[#00e676]">
                        {bot.priceLabel || `Free ${bot.trialDays}D Trial · VIP via IB`}
                      </span>
                      <span className="mt-0.5 block truncate font-mono text-[10.5px] font-medium text-slate-200/90">
                        {normalizedFile}
                      </span>
                    </div>

                    <div className="flex shrink-0 items-center gap-1.5">
                      <Link
                        to={`${lp(`/algo-bots/${bot.slug}`)}#parameters`}
                        title="Quick Specs & License Terms"
                        aria-label={`Quick Specs & License Terms for ${bot.name}`}
                        className="group/info relative inline-flex h-9 w-9 min-h-[36px] min-w-[36px] items-center justify-center rounded-xl border border-white/15 bg-white/[0.06] font-mono text-xs font-extrabold text-slate-100 transition hover:border-[#00e5ff]/60 hover:bg-[#00e5ff]/12 hover:text-[#00e5ff]"
                      >
                        <span>i</span>
                      </Link>
                      <Link
                        to={lp(`/algo-bots/${bot.slug}`)}
                        className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#00e5ff] to-[#3b82f6] px-3.5 font-display text-xs font-extrabold text-slate-950 shadow-[0_0_20px_-4px_rgba(0,229,255,0.55)] transition hover:brightness-110"
                      >
                        <span>{isVi ? 'Khám phá' : 'Inspect'}</span>
                        <span>→</span>
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* 3. AI ARCHITECTURE & SECURITY MATRIX */}
        <div className="mt-16 grid gap-4 lg:grid-cols-3">
          {[
            {
              code: '01 · SANDBOX SAFE',
              accent: '#00e676',
              title: isVi ? 'Chuẩn AccessRights.None' : 'Zero Full-Access Warnings',
              desc: isVi
                ? 'Toàn bộ cBot/Indicator biên dịch bằng cAlgo.API Http chuẩn .NET 6 — không yêu cầu FullAccess, chạy mượt trên cTrader Desktop & Cloud Execution.'
                : 'Built natively with cAlgo.API .NET 6 Http — zero scary Full Access permissions and 100% compatible with cTrader Cloud Execution.',
            },
            {
              code: '02 · CRYPTOGRAPHIC GUARD',
              accent: '#00e5ff',
              title: isVi ? 'Xác thực ECDSA P-256 Hai Lớp' : 'Dual-Layer ECDSA P-256 Licensing',
              desc: isVi
                ? 'Kiểm tra chữ ký số cục bộ + Cloudflare Edge Heartbeat bất đồng bộ. Tuyệt đối không bao giờ đóng cưỡng bức các lệnh đang mở khi hết hạn.'
                : 'Local cryptographic signature verification + non-blocking Cloudflare Edge heartbeat. Never force-closes existing open positions on expiry.',
            },
            {
              code: '03 · VERIFIED PDF DOCS',
              accent: '#a78bfa',
              title: isVi ? 'Xem Backtest & Hướng Dẫn PDF Trực Tiếp' : 'Inline Google Drive PDF Reports',
              desc: isVi
                ? 'Mỗi sản phẩm đều có trang chi tiết riêng nhúng trực tiếp file PDF Backtest, Setfile và Hướng dẫn cài đặt từ Google Drive ngay trên trình duyệt.'
                : 'Every model features a dedicated product page with embedded Google Drive Backtest PDFs, setfile guides, and 1-click trial downloads.',
            },
          ].map((pillar) => (
            <div
              key={pillar.code}
              className="rounded-3xl border border-white/[0.08] bg-[#0a0f1d]/80 p-6 backdrop-blur"
            >
              <span
                className="font-mono text-[10.5px] font-bold tracking-widest uppercase"
                style={{ color: pillar.accent }}
              >
                {pillar.code}
              </span>
              <h3 className="mt-2 font-display text-lg font-bold text-white">{pillar.title}</h3>
              <p className="mt-2 text-xs leading-relaxed text-slate-400 sm:text-[0.84rem]">
                {pillar.desc}
              </p>
            </div>
          ))}
        </div>

        {/* 4. COMMUNITY & VIP IB ACCESS DOCK */}
        <div className="mt-8 rounded-3xl border border-[#00e5ff]/25 bg-gradient-to-r from-[#0a1226] via-[#0e1530] to-[#081a1c] p-6 sm:p-8">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <span className="font-mono text-[11px] font-bold tracking-wider text-[#00e676] uppercase">
                ● VIP LICENSE &amp; SETFILE ACCESS
              </span>
              <h2 className="mt-1.5 font-display text-xl font-extrabold text-white sm:text-2xl">
                {isVi
                  ? 'Nhận bản quyền VIP miễn phí & cập nhật thuật toán mới nhất'
                  : 'Unlock Complimentary VIP Licenses & Latest Algo Releases'}
              </h2>
              <p className="mt-2 text-xs leading-relaxed text-slate-300 sm:text-sm">
                {isVi
                  ? 'Khách hàng mở tài khoản IC Markets / FxPro qua IB TAKEPROFIT được cấp License VIP miễn phí và nhận bộ setfile tối ưu trực tiếp trong Telegram & Facebook Group.'
                  : 'Traders registered under TAKEPROFIT IB at IC Markets or FxPro receive complimentary VIP licenses, optimized setfiles, and live release alerts.'}
              </p>
            </div>

            <div className="flex flex-wrap gap-2.5 lg:justify-end">
              <a
                href={SITE_TG_GROUP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#26A5E4] px-4 py-2.5 font-display text-xs font-bold text-white transition hover:bg-[#1f96d1]"
              >
                Telegram Group ↗
              </a>
              <a
                href={SITE_TG_CHANNEL_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#00e676]/45 bg-[#00e676]/15 px-4 py-2.5 font-display text-xs font-bold text-[#00e676] transition hover:bg-[#00e676]/25"
              >
                Telegram Channel ↗
              </a>
              <a
                href={SITE_FB_GROUP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#1877F2] px-4 py-2.5 font-display text-xs font-bold text-white transition hover:bg-[#166fe5]"
              >
                Facebook Group ↗
              </a>
              <Link
                to={lp('/ib-partners')}
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/20 bg-white/[0.06] px-4 py-2.5 font-display text-xs font-bold text-white transition hover:bg-white/[0.12]"
              >
                🤝 IB Hub →
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
