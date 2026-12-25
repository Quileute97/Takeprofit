import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlgoBotLogo } from '../components/Visuals';
import { SITE_FB_GROUP_URL } from '../config/site';
import { useCmsAlgoBots, type AlgoBotItem } from '../data/cmsStore';
import { useI18n } from '../i18n/I18nContext';

type CategoryFilter = 'all' | AlgoBotItem['category'];

export const AlgoBotsPage: React.FC = () => {
  const { locale, lp } = useI18n();
  const isVi = locale === 'vi';
  const algoBots = useCmsAlgoBots();

  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('all');
  const [search, setSearch] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return algoBots.filter((item) => {
      if (categoryFilter !== 'all' && item.category !== categoryFilter) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.markets.toLowerCase().includes(q) ||
        item.platform.toLowerCase().includes(q) ||
        item.tagline.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q)
      );
    });
  }, [algoBots, categoryFilter, search]);

  const handleCopyDrive = async (bot: AlgoBotItem) => {
    try {
      await navigator.clipboard.writeText(bot.googleDriveUrl);
      setCopiedId(bot.id);
      window.setTimeout(() => setCopiedId(null), 2000);
    } catch {}
  };

  const tabs: { id: CategoryFilter; label: string }[] = [
    { id: 'all', label: isVi ? `Tất cả (${algoBots.length})` : `All Systems (${algoBots.length})` },
    { id: 'cBot', label: 'cBot (Auto Trade)' },
    { id: 'Indicator', label: 'Indicators' },
    { id: 'Tool', label: 'Risk Tools' },
    { id: 'EA', label: 'MT4 / MT5 EA' },
  ];

  return (
    <div className="relative overflow-hidden pb-16">
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div
          className="pointer-events-none absolute inset-0 [mask-image:linear-gradient(to_bottom,#000_55%,transparent)]"
          aria-hidden="true"
        >
          <div className="aurora" />
          <div className="grid-bg" />
        </div>

        <div className="relative mx-auto max-w-[1240px] px-5 pb-12 pt-32 text-center sm:px-8 sm:pb-16 sm:pt-40">
          <span
            className="inline-flex items-center gap-2.5 rounded-full border border-tint/[0.14] bg-tint/[0.04] py-1.5 pl-2 pr-4 text-[0.78rem] font-semibold tracking-wide text-accent backdrop-blur"
            data-hero=""
          >
            <span className="h-2 w-2 animate-pulse rounded-full bg-[#00e676] shadow-[0_0_8px_#00e676]" />
            ALGO TRADE &amp; BOT TRADE · FREE TRIAL DOWNLOADS (GOOGLE DRIVE)
          </span>

          <h1
            className="text-grad tight mx-auto mt-6 max-w-4xl text-[min(2.5rem,8.5vw)] font-bold leading-[1.1] sm:text-5xl lg:text-[4.1rem]"
            data-hero=""
            style={{ '--d': '80ms' } as React.CSSProperties}
          >
            {isVi ? (
              <>
                Hệ sinh thái Algo Trade &amp; <br />
                <span className="text-aurora accent-line">Bot Trade tự động chuẩn quỹ.</span>
              </>
            ) : (
              <>
                Institutional Algo Trade &amp; <br />
                <span className="text-aurora accent-line">Automated Trading Bots.</span>
              </>
            )}
          </h1>

          <p
            className="mx-auto mt-5 max-w-3xl text-[1.02rem] leading-relaxed text-muted sm:text-lg"
            data-hero=""
            style={{ '--d': '150ms' } as React.CSSProperties}
          >
            {isVi
              ? 'Khám phá bộ cBot, Indicator vĩ mô lãi suất và công cụ quản trị rủi ro trên cTrader / MT5 — tải ngay bản dùng thử miễn phí trực tiếp từ Google Drive và kích hoạt bản quyền ECDSA P-256.'
              : 'Explore battle-tested cTrader cBots, sovereign rate-spread indicators, and prop-firm risk shields. Download free trial builds directly via Google Drive and activate with ECDSA P-256 licensing.'}
          </p>

          <div
            className="mt-8 flex flex-wrap items-center justify-center gap-3"
            data-hero=""
            style={{ '--d': '210ms' } as React.CSSProperties}
          >
            <Link to={lp('/ctrader-license')} className="btn btn-primary !py-2.5 !text-sm">
              🔑 {isVi ? 'Quản lý License Key cTrader' : 'cTrader License Manager'}
            </Link>
            <Link to={lp('/ib-partners')} className="btn btn-ghost !border-[#00e676]/40 !py-2.5 !text-sm !text-[#00e676]">
              🤝 {isVi ? 'Nhận License VIP miễn phí qua IB' : 'Free VIP License for IB Clients'}
            </Link>
            <Link to={lp('/macro-terminal')} className="btn btn-ghost !py-2.5 !text-sm">
              Macro Rate Spread Terminal →
            </Link>
          </div>
        </div>
      </section>

      {/* Filter Tabs + Search Bar */}
      <section className="mx-auto max-w-[1240px] px-5 sm:px-8">
        <div className="mb-8 flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div className="inline-flex flex-wrap gap-1.5 rounded-2xl border border-tint/12 bg-tint/[0.04] p-1.5">
            {tabs.map((tab) => {
              const active = categoryFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setCategoryFilter(tab.id)}
                  className={`cursor-pointer rounded-xl px-3.5 py-2 font-display text-xs font-semibold transition sm:text-sm ${
                    active
                      ? 'bg-inverse text-on-inverse shadow-sm'
                      : 'text-soft hover:text-strong'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2 rounded-2xl border border-tint/12 bg-card px-4 py-2.5 lg:w-80">
            <svg className="h-4 w-4 shrink-0 text-muted" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
              <path strokeLinecap="round" d="m20 20-4.2-4.2M10.8 17.6a6.8 6.8 0 1 0 0-13.6 6.8 6.8 0 0 0 0 13.6Z" />
            </svg>
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={isVi ? 'Tìm cBot, XAU/USD, cTrader...' : 'Search cBot, XAU/USD, indicator...'}
              className="w-full bg-transparent text-sm text-strong outline-none placeholder:text-faint"
            />
          </div>
        </div>

        {/* Algo / Bot Grid */}
        {filtered.length === 0 ? (
          <div className="glass p-12 text-center">
            <p className="font-display text-lg font-semibold text-strong">
              {isVi ? 'Không tìm thấy Algo / Bot phù hợp' : 'No matching Algo or Bot systems found'}
            </p>
            <p className="mt-1.5 text-sm text-muted">
              {isVi ? 'Thử từ khóa khác hoặc chọn tab Tất cả.' : 'Try another keyword or switch back to All Systems.'}
            </p>
          </div>
        ) : (
          <div className="grid gap-6 lg:grid-cols-2">
            {filtered.map((bot) => (
              <article
                key={bot.id}
                className="glass spot relative flex flex-col justify-between overflow-hidden p-6 sm:p-8"
                style={{ borderRadius: 28 }}
              >
                <div
                  className="pointer-events-none absolute inset-0 opacity-75"
                  style={{
                    background:
                      bot.category === 'cBot'
                        ? 'radial-gradient(50% 85% at 100% 0%, rgba(0, 230, 118, 0.12), transparent 70%)'
                        : bot.category === 'Indicator'
                        ? 'radial-gradient(50% 85% at 100% 0%, rgba(0, 229, 255, 0.13), transparent 70%)'
                        : 'radial-gradient(50% 85% at 100% 0%, rgba(139, 166, 255, 0.13), transparent 70%)',
                  }}
                />

                <div className="relative space-y-5">
                  {/* Top Badges */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded-full px-2.5 py-0.5 font-mono text-[11px] font-bold uppercase ${
                          bot.category === 'cBot'
                            ? 'border border-[#00e676]/40 bg-[#00e676]/15 text-[#00e676]'
                            : bot.category === 'Indicator'
                            ? 'border border-[#00e5ff]/40 bg-[#00e5ff]/15 text-[#00e5ff]'
                            : 'border border-accent/40 bg-brand/15 text-accent'
                        }`}
                      >
                        {bot.category}
                      </span>
                      <span className="rounded-full border border-tint/12 bg-tint/[0.04] px-2.5 py-0.5 font-mono text-[11px] text-soft">
                        {bot.platform}
                      </span>
                      <span className="rounded-full border border-tint/12 bg-tint/[0.04] px-2.5 py-0.5 font-mono text-[11px] text-muted">
                        {bot.version}
                      </span>
                    </div>
                    <span className="rounded-full border border-amber-400/35 bg-amber-400/10 px-2.5 py-0.5 font-mono text-[11px] font-bold text-amber-300">
                      {bot.trialDays}D FREE TRIAL
                    </span>
                  </div>

                  {/* Large 4x6 Portrait Logo + Title & Tagline (Clickable to Product Page) */}
                  <div className="flex flex-col items-center gap-5 sm:flex-row sm:items-start">
                    <Link
                      to={lp(`/algo-bots/${bot.slug}`)}
                      className="group/logo shrink-0"
                      aria-label={`View ${bot.name} product page`}
                    >
                      <AlgoBotLogo
                        name={bot.name}
                        category={bot.category}
                        logoUrl={bot.logoUrl}
                        portrait
                        size={140}
                        className="ring-1 ring-white/10 transition-transform duration-300 group-hover/logo:scale-[1.03]"
                      />
                    </Link>
                    <div className="min-w-0 flex-1 text-center sm:text-left">
                      <Link
                        to={lp(`/algo-bots/${bot.slug}`)}
                        className="group/title inline-block"
                      >
                        <h2 className="font-display text-xl font-extrabold leading-snug text-strong transition-colors group-hover/title:text-accent sm:text-2xl">
                          {bot.name}
                        </h2>
                      </Link>
                      <p className="mt-2 text-sm font-medium leading-relaxed text-ink">{bot.tagline}</p>
                      <p className="mt-2.5 line-clamp-3 text-sm leading-relaxed text-muted">{bot.description}</p>
                      <Link
                        to={lp(`/algo-bots/${bot.slug}`)}
                        className="mt-3 inline-flex items-center gap-1.5 font-mono text-xs font-bold text-accent transition hover:underline"
                      >
                        <span>{isVi ? 'Xem trang sản phẩm chi tiết →' : 'View Full Product Page →'}</span>
                      </Link>
                    </div>
                  </div>

                  {/* Market & TF Metadata */}
                  <div className="flex flex-wrap gap-2 text-xs">
                    <span className="rounded-xl border border-line bg-bg/60 px-3 py-1.5 text-soft">
                      Markets: <strong className="text-strong">{bot.markets}</strong>
                    </span>
                    <span className="rounded-xl border border-line bg-bg/60 px-3 py-1.5 text-soft">
                      Timeframe: <strong className="text-strong">{bot.timeframe}</strong>
                    </span>
                    <span className="rounded-xl border border-line bg-bg/60 px-3 py-1.5 text-soft">
                      File: <strong className="font-mono text-accent">{bot.fileName}</strong> ({bot.fileSize})
                    </span>
                  </div>

                  {/* 4 Key Metrics Grid */}
                  <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                    {[
                      { label: 'Win Rate', value: bot.metrics.winRate, color: 'text-[#00e676]' },
                      { label: 'Profit Factor', value: bot.metrics.profitFactor, color: 'text-[#00e5ff]' },
                      { label: 'Max Drawdown', value: bot.metrics.maxDrawdown, color: 'text-amber-300' },
                      { label: 'Avg R:R', value: bot.metrics.avgRR, color: 'text-strong' },
                    ].map((m) => (
                      <div
                        key={m.label}
                        className="rounded-2xl border border-line bg-bg/65 px-3 py-2.5 text-center"
                      >
                        <span className="block text-[10.5px] font-medium text-muted">{m.label}</span>
                        <strong className={`num mt-0.5 block font-mono text-sm font-bold ${m.color}`}>
                          {m.value}
                        </strong>
                      </div>
                    ))}
                  </div>

                  {/* Features List */}
                  <ul className="space-y-2 border-t border-line pt-4 text-sm text-soft">
                    {bot.features.map((feat) => (
                      <li key={feat} className="flex items-start gap-2.5">
                        <span className="mt-0.5 text-[#00e676]">✓</span>
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Google Drive Trial Download Action Box */}
                <div className="relative mt-6 space-y-2.5 rounded-2xl border border-[#00e5ff]/30 bg-[#00e5ff]/[0.05] p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold tracking-wider text-[#00e5ff] uppercase">
                      <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                        <path d="M7.71 3.5 1.15 15l3.43 5.95L11.14 9.5 7.71 3.5Zm1.14 11L5.43 20.5h13.14l3.43-6H8.85Zm13.43-1L15.71 2.5H8.85l6.57 11.45 6.86-.45Z" />
                      </svg>
                      Google Drive Trial Package ({bot.trialDays} Days)
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopyDrive(bot)}
                      className="cursor-pointer rounded-lg border border-tint/15 bg-tint/[0.06] px-2.5 py-1 font-mono text-[11px] font-semibold text-soft transition hover:text-strong"
                    >
                      {copiedId === bot.id ? '✓ Copied!' : 'Copy Drive Link'}
                    </button>
                  </div>

                  <div className="grid gap-2.5 sm:grid-cols-[1.35fr_1fr]">
                    <a
                      href={bot.googleDriveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-primary flex w-full items-center justify-center gap-2 !py-3 !text-xs sm:!text-sm"
                    >
                      <span>⬇ {isVi ? 'Tải Dùng Thử (Google Drive)' : 'Download Free Trial (Google Drive)'}</span>
                      <span>↗</span>
                    </a>
                    <Link
                      to={lp(`/algo-bots/${bot.slug}`)}
                      className="inline-flex w-full items-center justify-center gap-1.5 rounded-full border border-[#00e676]/45 bg-[#00e676]/15 px-4 py-3 font-display text-xs font-bold text-[#00e676] transition hover:bg-[#00e676]/25"
                    >
                      <span>{isVi ? 'Xem Chi Tiết Sản Phẩm →' : 'View Product Details →'}</span>
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}

        {/* Quick Installation Guide & Community Support */}
        <div className="glass mt-14 p-6 sm:p-9" style={{ borderRadius: 28 }}>
          <div className="grid gap-8 lg:grid-cols-[1.2fr_1fr] lg:items-center">
            <div>
              <p className="tag">Quick Installation</p>
              <h2 className="mt-1.5 font-display text-2xl font-bold text-strong">
                {isVi
                  ? '3 bước cài đặt & dùng thử Bot trên cTrader Desktop'
                  : '3 Steps to Install & Test Any Bot on cTrader Desktop'}
              </h2>
              <ol className="mt-4 space-y-2.5 text-sm text-soft">
                <li>
                  <strong className="text-accent">01.</strong> Download the <code className="font-mono text-strong">.algo</code> trial package directly from the Google Drive link above.
                </li>
                <li>
                  <strong className="text-accent">02.</strong> Double-click the downloaded file to import it automatically into <strong>cTrader Automate (4.x / 5.x)</strong> and attach to a Demo or Live chart.
                </li>
                <li>
                  <strong className="text-accent">03.</strong> Use sandbox key <code className="rounded bg-tint/10 px-1.5 py-0.5 font-mono text-xs text-[#00e676]">ALG-DEMO-TRIAL14</code> for instant 14-day testing, or request a full VIP license inside our Facebook Group.
                </li>
              </ol>
            </div>

            <div className="rounded-2xl border border-[#1877F2]/35 bg-[#1877F2]/10 p-6">
              <strong className="block font-display text-lg text-strong">
                {isVi ? 'Nhận Hỗ Trợ Cài Đặt & Key VIP Miễn Phí' : 'Need Setup Support or a Free VIP License?'}
              </strong>
              <p className="mt-2 text-sm leading-relaxed text-soft">
                {isVi
                  ? 'Tham gia Group Facebook chính thức TAKEPROFIT để nhận hướng dẫn cấu hình tối ưu bộ tham số & cấp bản quyền VIP miễn phí cho khách hàng IB IC Markets / FxPro.'
                  : 'Join the official TAKEPROFIT Facebook Group for setfiles, macro optimization guides, and complimentary VIP licenses for IC Markets & FxPro IB accounts.'}
              </p>
              <div className="mt-5 flex flex-wrap gap-2.5">
                <a
                  href={SITE_FB_GROUP_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-[#1877F2] px-5 py-2.5 font-display text-xs font-bold text-white transition hover:bg-[#166fe5]"
                >
                  Join Official Facebook Group ↗
                </a>
                <Link to={lp('/ib-partners')} className="btn btn-ghost !py-2.5 !text-xs">
                  IB Registration Hub →
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
