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

export const AlgoBotsPage: React.FC = () => {
  const { locale, lp } = useI18n();
  const isVi = locale === 'vi';
  const allAlgoBots = useCmsAlgoBots();
  const algoBots = useMemo(() => allAlgoBots.filter((b) => b.active !== false), [allAlgoBots]);

  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('all');
  const [platformFilter, setPlatformFilter] = useState<PlatformFilter>('all');
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = algoBots.filter((item) => {
      if (categoryFilter !== 'all' && item.category !== categoryFilter) return false;
      if (platformFilter !== 'all' && item.platform !== platformFilter) return false;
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
      return Number(Boolean(b.featured)) - Number(Boolean(a.featured)) || (b.downloads ?? 0) - (a.downloads ?? 0);
    });
  }, [algoBots, categoryFilter, platformFilter, sortBy, search]);

  const categoryTabs: { id: CategoryFilter; label: string; icon: string }[] = [
    { id: 'all', label: isVi ? `Tất cả (${algoBots.length})` : `All Products (${algoBots.length})`, icon: '✦' },
    { id: 'cBot', label: 'cBots', icon: '⚡' },
    { id: 'Indicator', label: 'Indicators', icon: '📈' },
    { id: 'Tool', label: 'Plugins & Risk Tools', icon: '🛡️' },
    { id: 'EA', label: 'MT4 / MT5 EA', icon: '🤖' },
  ];

  const platforms: { id: PlatformFilter; label: string }[] = [
    { id: 'all', label: isVi ? 'Mọi nền tảng' : 'All Platforms' },
    { id: 'cTrader (.NET 6)', label: 'cTrader (.NET 6)' },
    { id: 'MT5', label: 'MT5' },
    { id: 'MT4', label: 'MT4' },
    { id: 'TradingView', label: 'TradingView' },
  ];

  return (
    <div className="relative overflow-hidden pb-20">
      {/* cTrader Store Hero Banner */}
      <section className="relative overflow-hidden border-b border-line">
        <div
          className="pointer-events-none absolute inset-0 [mask-image:linear-gradient(to_bottom,#000_60%,transparent)]"
          aria-hidden="true"
        >
          <div className="aurora" />
          <div className="grid-bg" />
        </div>

        <div className="relative mx-auto max-w-[1280px] px-5 pb-10 pt-28 sm:px-8 sm:pb-12 sm:pt-36">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-[#00e676]/30 bg-[#00e676]/10 px-3 py-1 font-mono text-[11px] font-bold tracking-wide text-[#00e676]">
                <span className="h-2 w-2 animate-pulse rounded-full bg-[#00e676] shadow-[0_0_8px_#00e676]" />
                <span>TAKEPROFIT ALGO STORE · CTRADER AUTOMATE (.NET 6)</span>
              </div>

              <h1 className="text-grad tight mt-4 font-display text-3xl font-extrabold leading-[1.1] sm:text-5xl">
                {isVi ? (
                  <>
                    Cửa hàng <span className="text-aurora">cBot, Indicator &amp; Algo</span>
                  </>
                ) : (
                  <>
                    Institutional <span className="text-aurora">cTrader Algo Store</span>
                  </>
                )}
              </h1>

              <p className="mt-3 text-sm leading-relaxed text-muted sm:text-base">
                {isVi
                  ? 'Khám phá kho cBot, Indicator vĩ mô & công cụ quản trị rủi ro chuẩn AccessRights.None — xem trực tiếp báo cáo Backtest PDF & Hướng dẫn sử dụng nhúng từ Google Drive, tải dùng thử miễn phí.'
                  : 'Browse verified cBots, sovereign macro indicators, and prop-firm risk plugins built with AccessRights.None & ECDSA P-256 security. Read embedded Google Drive Backtest & User Guide PDFs directly on each product page.'}
              </p>

              {/* Trust Badges */}
              <div className="mt-4 flex flex-wrap items-center gap-2 font-mono text-[11px]">
                <span className="rounded-lg border border-tint/12 bg-tint/[0.04] px-2.5 py-1 text-soft">
                  ✓ AccessRights.None Safe
                </span>
                <span className="rounded-lg border border-tint/12 bg-tint/[0.04] px-2.5 py-1 text-soft">
                  📄 Embedded Backtest &amp; Guide PDFs
                </span>
                <span className="rounded-lg border border-tint/12 bg-tint/[0.04] px-2.5 py-1 text-soft">
                  🔑 ECDSA P-256 Verified
                </span>
              </div>
            </div>

            {/* Store Search + Quick Actions */}
            <div className="flex w-full flex-col gap-3 lg:w-[400px]">
              <div className="flex items-center gap-2.5 rounded-2xl border border-tint/15 bg-card/90 px-4 py-3 shadow-lg backdrop-blur">
                <svg className="h-4 w-4 shrink-0 text-accent" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" d="m20 20-4.2-4.2M10.8 17.6a6.8 6.8 0 1 0 0-13.6 6.8 6.8 0 0 0 0 13.6Z" />
                </svg>
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={isVi ? 'Tìm cBot, XAU/USD, Indicator, Risk Tool...' : 'Search cBots, XAU/USD, indicators, plugins...'}
                  className="w-full bg-transparent text-sm text-strong outline-none placeholder:text-faint"
                />
              </div>

              <div className="flex flex-wrap gap-2">
                <Link
                  to={lp('/ib-partners')}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-[#00e676]/40 bg-[#00e676]/12 px-3 py-2 font-display text-xs font-bold text-[#00e676] transition hover:bg-[#00e676]/20"
                >
                  🤝 {isVi ? 'Nhận VIP miễn phí qua IB' : 'Free VIP via IB'}
                </Link>
                <Link
                  to={lp('/ctrader-license')}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-tint/15 bg-tint/[0.04] px-3.5 py-2 font-display text-xs font-semibold text-soft transition hover:text-strong"
                >
                  🔑 License Portal
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Store Filter & Sort Toolbar + Marketplace Product Grid */}
      <section className="mx-auto max-w-[1280px] px-5 pt-8 sm:px-8">
        <div className="mb-7 flex flex-col gap-3 rounded-2xl border border-line bg-card/60 p-3 backdrop-blur lg:flex-row lg:items-center lg:justify-between">
          {/* Category Chips */}
          <div className="flex flex-wrap items-center gap-1.5">
            {categoryTabs.map((tab) => {
              const active = categoryFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setCategoryFilter(tab.id)}
                  className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3.5 py-2 font-display text-xs font-semibold transition sm:text-[0.82rem] ${
                    active
                      ? 'bg-inverse text-on-inverse shadow-sm'
                      : 'text-soft hover:bg-tint/[0.06] hover:text-strong'
                  }`}
                >
                  <span>{tab.icon}</span>
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Platform Filter + Sort */}
          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Filter by platform"
              value={platformFilter}
              onChange={(e) => setPlatformFilter(e.target.value as PlatformFilter)}
              className="cursor-pointer rounded-xl border border-line bg-bg/80 px-3 py-2 font-mono text-xs text-strong outline-none focus:border-accent"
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
              className="cursor-pointer rounded-xl border border-line bg-bg/80 px-3 py-2 font-mono text-xs text-strong outline-none focus:border-accent"
            >
              <option value="featured">{isVi ? 'Sắp xếp: Nổi bật' : 'Sort: Featured'}</option>
              <option value="rating">{isVi ? 'Đánh giá cao nhất' : 'Sort: Top Rated'}</option>
              <option value="downloads">{isVi ? 'Tải nhiều nhất' : 'Sort: Most Downloaded'}</option>
              <option value="name">{isVi ? 'Tên A → Z' : 'Sort: Name A–Z'}</option>
            </select>
          </div>
        </div>

        {/* Store Product Grid */}
        {filtered.length === 0 ? (
          <div className="glass p-12 text-center" style={{ borderRadius: 24 }}>
            <p className="font-display text-lg font-semibold text-strong">
              {isVi ? 'Không tìm thấy sản phẩm Algo / Bot phù hợp' : 'No matching Algo Store products found'}
            </p>
            <p className="mt-1.5 text-sm text-muted">
              {isVi ? 'Thử đổi bộ lọc danh mục hoặc từ khóa tìm kiếm.' : 'Try adjusting your category filter or search keyword.'}
            </p>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {filtered.map((bot) => {
              const pdfCount = (bot.documents || []).length;
              const hasLivePdf = (bot.documents || []).some((d) => d.googleDriveUrl.trim().length > 0);
              return (
                <article
                  key={bot.id}
                  className="glass glass-hover spot group relative flex flex-col justify-between overflow-hidden p-5 transition-all duration-300 hover:-translate-y-1"
                  style={{ borderRadius: 24 }}
                >
                  {/* Top Row: 4x6 Portrait Cover + Key Store Info */}
                  <div>
                    <div className="flex gap-4">
                      {/* Clickable 4x6 Portrait Poster */}
                      <Link
                        to={lp(`/algo-bots/${bot.slug}`)}
                        className="relative shrink-0"
                        aria-label={`Open ${bot.name}`}
                      >
                        <AlgoBotLogo
                          name={bot.name}
                          category={bot.category}
                          logoUrl={bot.logoUrl}
                          portrait
                          size={124}
                          className="ring-1 ring-white/10 transition-transform duration-300 group-hover:scale-[1.03]"
                        />
                        <span
                          className={`absolute left-2 top-2 rounded-md px-1.5 py-0.5 font-mono text-[9.5px] font-bold uppercase backdrop-blur-md ${
                            bot.category === 'cBot'
                              ? 'bg-[#00e676]/25 text-[#00e676] ring-1 ring-[#00e676]/40'
                              : bot.category === 'Indicator'
                              ? 'bg-[#00e5ff]/25 text-[#00e5ff] ring-1 ring-[#00e5ff]/40'
                              : 'bg-brand/30 text-accent ring-1 ring-accent/40'
                          }`}
                        >
                          {bot.category}
                        </span>
                      </Link>

                      {/* Right Info Column */}
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-1.5 font-mono text-[10.5px] text-muted">
                          <span className="truncate">{bot.platform}</span>
                          <span className="shrink-0 rounded bg-tint/[0.06] px-1.5 py-0.5 text-[10px]">
                            {bot.version}
                          </span>
                        </div>

                        <Link to={lp(`/algo-bots/${bot.slug}`)} className="mt-1.5 block">
                          <h2 className="line-clamp-2 font-display text-[1.08rem] font-extrabold leading-snug text-strong transition-colors group-hover:text-accent">
                            {bot.name}
                          </h2>
                        </Link>

                        <p className="mt-1 font-mono text-[10.5px] text-faint">
                          by <span className="font-semibold text-soft">{bot.author || 'NGUYEN DAT'}</span>
                        </p>

                        {/* Rating & Downloads (cTrader Store Style) */}
                        <div className="mt-2.5 flex flex-wrap items-center gap-2.5 text-xs">
                          <span className="inline-flex items-center gap-1 font-mono font-bold text-star">
                            ★ {(bot.rating ?? 4.9).toFixed(1)}
                          </span>
                          <span className="font-mono text-[11px] text-muted">
                            ⬇ {formatDownloads(bot.downloads)}
                          </span>
                          {pdfCount > 0 && (
                            <span
                              className={`inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 font-mono text-[10px] font-semibold ${
                                hasLivePdf
                                  ? 'bg-[#00e5ff]/15 text-[#00e5ff]'
                                  : 'bg-tint/[0.06] text-soft'
                              }`}
                            >
                              📄 {pdfCount} PDF
                            </span>
                          )}
                        </div>

                        {/* Compact 2-Metric Strip */}
                        <div className="mt-3 grid grid-cols-2 gap-1.5">
                          <div className="rounded-xl border border-line bg-bg/65 px-2.5 py-1.5">
                            <span className="block text-[9.5px] text-muted">Win Rate</span>
                            <strong className="font-mono text-xs font-bold text-[#00e676]">
                              {bot.metrics.winRate}
                            </strong>
                          </div>
                          <div className="rounded-xl border border-line bg-bg/65 px-2.5 py-1.5">
                            <span className="block text-[9.5px] text-muted">Profit Factor</span>
                            <strong className="font-mono text-xs font-bold text-[#00e5ff]">
                              {bot.metrics.profitFactor}
                            </strong>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Tagline */}
                    <p className="mt-4 line-clamp-2 text-xs leading-relaxed text-muted sm:text-[0.83rem]">
                      {bot.tagline}
                    </p>

                    {/* Markets & Timeframe Chips */}
                    <div className="mt-3 flex flex-wrap gap-1.5 font-mono text-[10.5px]">
                      <span className="rounded-lg border border-line bg-bg/60 px-2 py-0.5 text-soft">
                        {bot.markets}
                      </span>
                      <span className="rounded-lg border border-line bg-bg/60 px-2 py-0.5 text-muted">
                        TF: {bot.timeframe}
                      </span>
                    </div>
                  </div>

                  {/* Store Card Footer: Price/Trial Pill + Action */}
                  <div className="mt-5 flex items-center justify-between gap-2 border-t border-line pt-3.5">
                    <div>
                      <span className="block font-mono text-[11px] font-bold text-[#00e676]">
                        {bot.trialDays}D FREE TRIAL
                      </span>
                      <span className="block text-[10.5px] text-muted">
                        {bot.priceLabel || 'VIP Free via IB'}
                      </span>
                    </div>

                    <Link
                      to={lp(`/algo-bots/${bot.slug}`)}
                      className="btn btn-primary !px-4 !py-2 !text-xs"
                    >
                      {isVi ? 'Xem sản phẩm →' : 'View Product →'}
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* Bottom Store Community & VIP IB Strip */}
        <div className="glass mt-14 p-6 sm:p-8" style={{ borderRadius: 26 }}>
          <div className="grid gap-6 lg:grid-cols-[1.3fr_1fr] lg:items-center">
            <div>
              <p className="tag">cTrader Store · Quick Start</p>
              <h2 className="mt-1 font-display text-xl font-bold text-strong sm:text-2xl">
                {isVi
                  ? 'Cài đặt .algo an toàn với AccessRights.None & Xem Backtest PDF trực tiếp'
                  : 'Safe AccessRights.None .algo Builds + Embedded Backtest & Manual PDFs'}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                {isVi
                  ? 'Mọi sản phẩm trên TAKEPROFIT Algo Store đều hỗ trợ dùng thử miễn phí qua Google Drive, đính kèm tài liệu Backtest/Hướng dẫn PDF xem trực tiếp trên web và bảo vệ bằng ECDSA P-256 (không bao giờ đóng lệnh cưỡng bức khi hết hạn).'
                  : 'Every product includes Google Drive free trial packages, inline Google Drive PDF documentation (Backtest reports & setup manuals), and ECDSA P-256 protection that never force-closes open trades.'}
              </p>
            </div>

            <div className="flex flex-wrap gap-2.5 lg:justify-end">
              <a
                href={SITE_TG_GROUP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full bg-[#26A5E4] px-4 py-2.5 font-display text-xs font-bold text-white transition hover:bg-[#1f96d1]"
              >
                Telegram Group ↗
              </a>
              <a
                href={SITE_TG_CHANNEL_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full border border-[#00e676]/45 bg-[#00e676]/15 px-4 py-2.5 font-display text-xs font-bold text-[#00e676] transition hover:bg-[#00e676]/25"
              >
                Telegram Channel ↗
              </a>
              <a
                href={SITE_FB_GROUP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-[#1877F2] px-4 py-2.5 font-display text-xs font-bold text-white transition hover:bg-[#166fe5]"
              >
                Facebook Group ↗
              </a>
              <Link to={lp('/ib-partners')} className="btn btn-ghost !py-2.5 !text-xs">
                🤝 IC Markets / FxPro IB →
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
