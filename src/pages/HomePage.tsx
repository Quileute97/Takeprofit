import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArticleVisual, BookCoverArt, BrokerBadge } from '../components/Visuals';
import { BOOKS } from '../data/books';
import { MARQUEE_BROKERS } from '../data/brokers';
import { useCmsAlgoBots, useCmsArticles, useCmsBrokers } from '../data/cmsStore';
import { useI18n } from '../i18n/I18nContext';

const TWELVEDATA_KEY = '5049b6a29a4d492b8517a4c8f3d13a5c';

export const HomePage: React.FC = () => {
  const { locale, t, lp } = useI18n();
  const isVi = locale === 'vi';
  const [macroQuotes, setMacroQuotes] = useState({
    gbp: '1.2935',
    eur: '1.07855',
    xau: '$3,720.5',
    asOf: 'Last close',
  });

  useEffect(() => {
    let active = true;
    fetch(
      `https://api.twelvedata.com/price?symbol=GBP/USD,EUR/USD,XAU/USD&apikey=${TWELVEDATA_KEY}`
    )
      .then((r) => (r.ok ? r.json() : null))
      .then((data: Record<string, { price?: string }> | null) => {
        if (!active || !data) return;
        const gbp = parseFloat(data['GBP/USD']?.price || '');
        const eur = parseFloat(data['EUR/USD']?.price || '');
        const xau = parseFloat(data['XAU/USD']?.price || '');
        if (!Number.isNaN(gbp) && !Number.isNaN(eur) && !Number.isNaN(xau)) {
          const ts = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
          setMacroQuotes({
            gbp: gbp.toFixed(4),
            eur: eur.toFixed(5),
            xau: `$${xau.toLocaleString('en-US', { minimumFractionDigits: 1, maximumFractionDigits: 1 })}`,
            asOf: `As of ${ts}`,
          });
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);
  const allArticles = useCmsArticles();
  const allBrokers = useCmsBrokers();
  const algoBots = useCmsAlgoBots().filter((b) => b.active !== false);
  const icPartner = allBrokers.find((b) => b.id === 'icmarkets') ?? allBrokers[0];
  const fxproPartner = allBrokers.find((b) => b.id === 'fxpro') ?? allBrokers[1];
  const heroArticle = allArticles.find((a) => a.slug === 'backtest-la-gi') ?? allArticles[0];
  const sponsorArticle = allArticles.find((a) => a.slug === 'xm-nen-tang-giao-dich-da-tai-san') ?? allArticles[1];
  const smcArticle = allArticles.find((a) => a.slug === 'bos-choch-la-gi') ?? allArticles[2];

  const latestSlugs = [
    'breakout-la-gi',
    'ea-forex-la-gi',
    'gio-giao-dich-vang',
    'ke-hoach-giao-dich',
    'nhat-ky-giao-dich',
    'phan-ky-la-gi',
  ];
  const latestArticles = [
    ...allArticles.filter((a) => !latestSlugs.includes(a.slug) && a.slug !== heroArticle.slug && a.slug !== sponsorArticle.slug && a.slug !== smcArticle.slug).slice(0, 2),
    ...latestSlugs.map((s) => allArticles.find((a) => a.slug === s)!).filter(Boolean),
  ].slice(0, 6);

  const quadrantBlocks = [
    {
      tag: isVi ? 'Nền tảng' : 'Core Strategy',
      title: isVi ? 'Kiến thức Forex' : 'Forex Academy',
      to: lp('/chuyen-muc/kien-thuc-forex'),
      items: allArticles.filter((a) =>
        ['quan-ly-von-khi-thi-quy', 'quet-thanh-khoan-la-gi', 'tai-khoan-demo-la-gi', 'vung-cung-cau-la-gi'].includes(
          a.slug
        )
      ),
    },
    {
      tag: isVi ? 'Góc nhìn' : 'Mindset & Risk',
      title: isVi ? 'Chuyện Trading' : 'Trading Insights',
      to: lp('/chuyen-muc/bai-viet'),
      items: allArticles.filter((a) => a.categorySlug === 'bai-viet').slice(0, 4),
    },
    {
      tag: isVi ? 'Chọn sàn' : 'Due Diligence',
      title: isVi ? 'Đánh giá sàn Forex' : 'Verified Broker Reviews',
      to: lp('/chuyen-muc/danh-gia-chi-tiet-cac-san-forex'),
      items: allArticles.filter((a) => a.categorySlug === 'danh-gia-chi-tiet-cac-san-forex').slice(0, 4),
    },
    {
      tag: isVi ? 'Cho người mới' : 'Structured Path',
      title: isVi ? 'Khóa học Forex cho người mới' : 'Forex 101 Beginner Course',
      to: lp('/course'),
      items: allArticles.filter((a) =>
        ['lich-kinh-te-la-gi', 'webtrader-la-gi', 'cap-tien-te-trong-forex-la-gi', 'cpi-la-gi'].includes(a.slug)
      ),
    },
  ];

  const topBrokers = allBrokers.filter((b) => b.status === 'active').slice(0, 6);

  return (
    <>
      {/* 1. HERO + BENTO GRID */}
      <section className="relative overflow-hidden">
        <div
          className="pointer-events-none absolute inset-0 [mask-image:linear-gradient(to_bottom,#000_55%,transparent)]"
          aria-hidden="true"
        >
          <div className="aurora" />
          <div className="grid-bg" />
        </div>

        <div className="relative mx-auto max-w-[1240px] px-5 pt-36 text-center sm:px-8 sm:pt-44">
          <Link
            to={lp('/macro-terminal')}
            className="group inline-flex max-w-full items-center gap-2.5 rounded-full border border-tint/[0.12] bg-tint/[0.03] py-1.5 pl-1.5 pr-4 text-[0.84rem] text-soft backdrop-blur transition-colors hover:border-tint/25"
            data-hero=""
          >
            <b className="shrink-0 rounded-full bg-brand/15 px-2.5 py-0.5 text-[0.75rem] font-semibold text-accent">
              {t.home.heroPillBadge}
            </b>
            <span className="truncate">{t.home.heroPillText}</span>
            <svg
              className="h-3 w-3 shrink-0 transition-transform group-hover:translate-x-0.5"
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
            >
              <path d="M3 8h10m-4-4 4 4-4 4" />
            </svg>
          </Link>

          <h1
            className="text-grad tight mx-auto mt-8 max-w-[980px] text-[min(2.35rem,7.9vw)] font-bold leading-[1.06] sm:text-[min(4.3rem,8vw)] lg:text-[4.9rem]"
            data-hero=""
            style={{ '--d': '80ms' } as React.CSSProperties}
          >
            {t.home.heroTitle1}
            <br />
            <span className="text-aurora accent-line">{t.home.heroTitle2}</span>
          </h1>

          <p
            className="mx-auto mt-7 max-w-[680px] text-[1.05rem] leading-relaxed text-muted sm:text-[1.16rem]"
            data-hero=""
            style={{ '--d': '160ms' } as React.CSSProperties}
          >
            {t.home.heroDesc}
          </p>

          <div
            className="mt-10 flex flex-wrap justify-center gap-3"
            data-hero=""
            style={{ '--d': '240ms' } as React.CSSProperties}
          >
            <Link to={lp('/course')} className="btn btn-primary">
              {t.home.ctaStartCourse}
              <svg className="h-4 w-4" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.7">
                <path d="M3 8h10m-4-4 4 4-4 4" />
              </svg>
            </Link>
            <Link to={lp('/ib-partners')} className="btn btn-ghost !border-[#00e676]/40 !text-[#00e676]">
              <span className="h-2 w-2 rounded-full bg-[#00e676] shadow-[0_0_8px_#00e676]" />
              {t.home.ctaIbPartner}
            </Link>
            <Link to={lp('/brokers')} className="btn btn-ghost">
              {t.home.ctaBrokerRank}
            </Link>
            <Link to={lp('/algo-bots')} className="btn btn-ghost !border-[#00e5ff]/40 !text-[#00e5ff]">
              🤖 Algo &amp; Bots ({algoBots.length})
            </Link>
            <Link to={lp('/macro-terminal')} className="btn btn-ghost !border-accent/35 !text-accent">
              Macro Terminal (2020–2026)
            </Link>
          </div>
        </div>

        {/* Bento Showcase */}
        <div className="relative mx-auto mt-20 max-w-[1240px] px-5 sm:px-8">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 lg:grid-rows-[auto_auto]">
            {/* Lead 2x2 Card */}
            <div className="md:col-span-2 lg:row-span-2" data-reveal="">
              <Link
                to={`/${heroArticle.slug}`}
                className="glass glass-hover spot group flex h-full flex-col overflow-hidden"
              >
                <div className="thumb relative aspect-[16/9] overflow-hidden border-b border-tint/[0.07] bg-card-2">
                  <ArticleVisual type={heroArticle.visualType} />
                </div>
                <div className="flex flex-1 flex-col p-6 sm:p-8">
                  <p className="tag flex flex-wrap items-center gap-2">
                    <span>{heroArticle.categoryName}</span>
                  </p>
                  <h3 className="mt-3 text-[1.6rem] font-semibold leading-[1.16] text-strong sm:text-[1.95rem]">
                    {heroArticle.title}
                  </h3>
                  <p className="mt-3 line-clamp-2 text-[0.95rem] leading-relaxed text-muted">
                    {heroArticle.excerpt}
                  </p>
                  <p className="num mt-auto pt-5 text-[0.8rem] text-faint">
                    {heroArticle.date} · {heroArticle.readMinutes} {isVi ? 'phút đọc' : 'min read'}
                  </p>
                </div>
              </Link>
            </div>

            {/* Verified Articles Stat Card */}
            <div
              className="glass spot relative overflow-hidden p-6"
              data-reveal=""
              style={{ '--d': '80ms' } as React.CSSProperties}
            >
              <p className="text-sm text-muted">{t.home.articlesStatLabel}</p>
              <p className="text-num font-display mt-2 text-6xl font-bold">{allArticles.length}</p>
              <svg
                className="absolute bottom-0 right-0 h-20 w-[75%]"
                viewBox="0 0 200 60"
                preserveAspectRatio="none"
                fill="none"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id="sl" x1="0" x2="1">
                    <stop stopColor="#2f86f0" />
                    <stop offset="1" stopColor="#8ba6ff" />
                  </linearGradient>
                  <linearGradient id="sf" x1="0" x2="0" y1="0" y2="1">
                    <stop stopColor="#2f86f0" stopOpacity=".25" />
                    <stop offset="1" stopColor="#2f86f0" stopOpacity="0" />
                  </linearGradient>
                </defs>
                <path
                  d="M0.0 57.9 L25.0 48.2 L50.0 44.6 L75.0 36.5 L100.0 30.7 L125.0 10.4 L150.0 9.5 L175.0 9.1 L200.0 6.0 L200 60 L0 60 Z"
                  fill="url(#sf)"
                />
                <path
                  d="M0.0 57.9 L25.0 48.2 L50.0 44.6 L75.0 36.5 L100.0 30.7 L125.0 10.4 L150.0 9.5 L175.0 9.1 L200.0 6.0"
                  stroke="url(#sl)"
                  strokeWidth="2"
                  vectorEffect="non-scaling-stroke"
                />
              </svg>
              <p className="relative mt-10 text-xs text-faint">
                {isVi
                  ? `${allArticles.length} bài nghiên cứu · +39 bài Forex 101`
                  : `${allArticles.length} research guides · +39 Forex 101 lessons`}
              </p>
            </div>

            {/* Verified Brokers Stat Card */}
            <Link
              to={lp('/brokers')}
              className="glass glass-hover spot group relative overflow-hidden p-6"
              data-reveal=""
              style={{ '--d': '140ms' } as React.CSSProperties}
            >
              <p className="text-sm text-muted">{t.home.brokersStatLabel}</p>
              <p className="text-num font-display mt-2 text-6xl font-bold">{allBrokers.length}</p>
              <div className="mt-6 flex -space-x-2.5">
                {topBrokers.slice(0, 5).map((b) => (
                  <span
                    key={b.id}
                    className="grid h-10 w-10 place-items-center overflow-hidden rounded-full border-[3px] border-card"
                  >
                    <BrokerBadge
                      name={b.name}
                      shortCode={b.shortCode}
                      bg={b.brandBg}
                      fg={b.brandFg}
                      size={36}
                      radius={999}
                    />
                  </span>
                ))}
                <span className="grid h-10 w-10 place-items-center rounded-full border-[3px] border-card bg-card-2 text-[0.72rem] font-semibold text-soft">
                  +{Math.max(0, allBrokers.length - 5)}
                </span>
              </div>
            </Link>

            {/* Sponsored Partner Card */}
            <Link
              to={`/${sponsorArticle.slug}`}
              className="glass glass-hover spot group flex flex-col p-6"
              data-reveal=""
              style={{ '--d': '200ms' } as React.CSSProperties}
            >
              <p className="tag flex flex-wrap items-center gap-2">
                <span>{sponsorArticle.categoryName}</span>
                <span className="inline-flex shrink-0 items-center rounded-full border border-tint/20 bg-tint/[0.08] px-2 py-px font-sans text-[0.68rem] font-semibold text-strong">
                  Sponsored
                </span>
              </p>
              <h3 className="mt-2.5 line-clamp-3 text-[1.08rem] font-semibold leading-snug text-strong">
                {sponsorArticle.title}
              </h3>
              <p className="num mt-auto pt-4 text-[0.78rem] text-faint">{sponsorArticle.date}</p>
            </Link>

            {/* SMC BOS/CHoCH Card */}
            <Link
              to={`/${smcArticle.slug}`}
              className="glass glass-hover spot group flex flex-col p-6"
              data-reveal=""
              style={{ '--d': '260ms' } as React.CSSProperties}
            >
              <p className="tag flex flex-wrap items-center gap-2">
                <span>{smcArticle.categoryName}</span>
              </p>
              <h3 className="mt-2.5 line-clamp-3 text-[1.08rem] font-semibold leading-snug text-strong">
                {smcArticle.title}
              </h3>
              <p className="num mt-auto pt-4 text-[0.78rem] text-faint">{smcArticle.date}</p>
            </Link>
          </div>
        </div>
      </section>

      {/* 2. BROKER MARQUEE WITH OFFICIAL BROKER LOGOS */}
      <section
        className="mx-auto mt-20 max-w-[1240px] px-5 sm:mt-24 sm:px-8"
        aria-label="Official Forex Broker Logos"
      >
        <p className="text-center text-sm text-muted" data-reveal="">
          {t.home.marqueeCaption}
        </p>
        <div className="relative mt-8 overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_12%,#000_88%,transparent)]">
          <div className="marquee flex w-max gap-3">
            {[...MARQUEE_BROKERS, ...MARQUEE_BROKERS].map((item, idx) => (
              <Link
                key={`${item.name}-${idx}`}
                to={lp(`/${item.slug}`)}
                className="flex shrink-0 items-center gap-3 rounded-2xl border border-tint/[0.08] bg-tint/[0.025] py-2 pl-2 pr-5 transition-colors hover:border-tint/20 hover:bg-tint/[0.05]"
              >
                <BrokerBadge
                  name={item.name}
                  shortCode={item.code}
                  bg={item.bg}
                  fg={item.fg}
                  logoUrl={item.logoUrl}
                  size={36}
                  radius={9}
                />
                <span className="font-display text-sm font-semibold text-soft">{item.name}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 2B. OFFICIAL TRADER & IB SPOTLIGHT (IC MARKETS & FXPRO) */}
      <section className="mx-auto mt-16 max-w-[1240px] px-5 sm:mt-20 sm:px-8">
        <div className="glass relative overflow-hidden p-6 sm:p-9" style={{ borderRadius: 28 }}>
          <div className="flex flex-col justify-between gap-4 border-b border-line pb-5 lg:flex-row lg:items-end">
            <div>
              <span className="inline-flex items-center gap-2 font-mono text-xs font-bold tracking-wider text-[#00e676] uppercase">
                <span className="h-2 w-2 rounded-full bg-[#00e676] shadow-[0_0_8px_#00e676]" />
                {t.home.partnerSectionTag}
              </span>
              <h2 className="text-grad tight mt-2 text-2xl font-bold sm:text-3xl">
                {t.home.partnerSectionTitle}
              </h2>
              <p className="mt-1.5 max-w-2xl text-sm text-muted">{t.home.partnerSectionDesc}</p>
            </div>
            <Link to={lp('/ib-partners')} className="btn btn-ghost shrink-0 self-start !py-2.5 !text-sm lg:self-auto">
              {t.home.viewIbHubBtn} →
            </Link>
          </div>

          <div className="mt-6 grid gap-5 lg:grid-cols-2">
            {[icPartner, fxproPartner].map((partner) => (
              <div
                key={partner.id}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-tint/10 bg-tint/[0.025] p-5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3.5">
                    <BrokerBadge
                      name={partner.name}
                      shortCode={partner.shortCode}
                      bg={partner.brandBg}
                      fg={partner.brandFg}
                      logoUrl={partner.logoUrl}
                      size={54}
                      radius={13}
                    />
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <Link
                          to={lp(`/${partner.slug}`)}
                          className="font-display text-xl font-bold text-strong hover:text-accent"
                        >
                          {partner.name}
                        </Link>
                        <span className="rounded-full border border-[#00e676]/30 bg-[#00e676]/15 px-2 py-0.5 font-mono text-[11px] font-bold text-[#00e676]">
                          IB
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs text-muted">
                        ★ {partner.tpScore?.toFixed(1)} Trustpilot · Spread {partner.spreadFrom} · {partner.licenses.slice(0, 2).join(', ')}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="grid gap-2.5 sm:grid-cols-2">
                  <a
                    href={partner.traderRefUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-primary flex items-center justify-center gap-1.5 !py-2.5 !text-xs"
                  >
                    <span>🔹 {t.home.openTraderBtn}</span>
                    <span>↗</span>
                  </a>
                  <a
                    href={partner.ibRefUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-1.5 rounded-full border border-[#00e676]/45 bg-[#00e676]/15 px-4 py-2.5 font-display text-xs font-bold text-[#00e676] transition hover:bg-[#00e676]/25"
                  >
                    <span>🤝 {t.home.registerIbBtn}</span>
                    <span>↗</span>
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 2.5 FEATURED TOOL: MULTI-ASSET MACRO & RATE SPREAD TERMINAL */}
      <section className="mx-auto mt-20 max-w-[1240px] px-5 sm:mt-24 sm:px-8">
        <Link
          to={lp('/macro-terminal')}
          className="glass glass-hover spot group relative block overflow-hidden p-6 sm:p-8"
          data-reveal=""
        >
          <div className="grid items-center gap-6 lg:grid-cols-[1.35fr_1fr]">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-accent/30 bg-brand/15 px-3 py-0.5 font-mono text-xs font-semibold text-accent">
                  <span className="h-1.5 w-1.5 rounded-full bg-success" />
                  LIVE MACRO TERMINAL
                </span>
                <span className="rounded-full border border-tint/10 bg-tint/[0.04] px-2.5 py-0.5 font-mono text-[0.72rem] text-muted">
                  7-YEAR CYCLE (2020–2026) • SWING H4–Q1
                </span>
              </div>
              <h2 className="text-grad tight mt-3.5 text-2xl font-bold sm:text-3xl">
                Multi-Asset Macro &amp; Rate Spread Terminal
              </h2>
              <p className="mt-2.5 max-w-xl text-[0.96rem] leading-relaxed text-muted">
                {isVi ? (
                  <>
                    Mô phỏng định giá Fair Value cho <strong className="text-strong">GBP/USD</strong>,{' '}
                    <strong className="text-strong">EUR/USD</strong> và{' '}
                    <strong className="text-strong">XAU/USD</strong> theo chênh lệch lợi suất trái phiếu 2Y, hợp đồng tương lai SONIA/SOFR/Euribor, US 10Y TIPS &amp; DXY, tích hợp Twelve Data Realtime và xuất CSV cho cTrader.
                  </>
                ) : (
                  <>
                    Model institutional Fair Value &amp; Mispricing Z-Scores across{' '}
                    <strong className="text-strong">GBP/USD</strong>,{' '}
                    <strong className="text-strong">EUR/USD</strong>, and{' '}
                    <strong className="text-strong">XAU/USD</strong> driven by 2Y sovereign yield differentials, SONIA/SOFR/Euribor futures, US 10Y TIPS &amp; DXY — with live Twelve Data OHLC sync and cTrader CSV export.
                  </>
                )}
              </p>
              <span className="mt-5 inline-flex items-center gap-2 font-display text-sm font-semibold text-accent group-hover:underline">
                {isVi ? 'Mở Macro Terminal ngay →' : 'Launch Macro Terminal →'}
              </span>
            </div>

            <div className="space-y-2 rounded-2xl border border-tint/10 bg-bg/60 p-3.5 font-mono text-xs">
              <div className="grid grid-cols-3 gap-2.5">
                <div className="rounded-xl border border-tint/10 bg-card p-3">
                  <span className="block text-[10px] text-[#00e5ff]">GBP/USD</span>
                  <span className="num mt-1 block text-base font-bold text-strong">{macroQuotes.gbp}</span>
                  <span className="num mt-0.5 block text-[10px] text-amber-300">-1 bp · WAIT</span>
                </div>
                <div className="rounded-xl border border-tint/10 bg-card p-3">
                  <span className="block text-[10px] text-[#b388ff]">EUR/USD</span>
                  <span className="num mt-1 block text-base font-bold text-strong">{macroQuotes.eur}</span>
                  <span className="num mt-0.5 block text-[10px] text-rose-300">-172 bps · SHORT</span>
                </div>
                <div className="rounded-xl border border-tint/10 bg-card p-3">
                  <span className="block text-[10px] text-[#f5b82e]">XAU/USD</span>
                  <span className="num mt-1 block text-base font-bold text-strong">{macroQuotes.xau}</span>
                  <span className="num mt-0.5 block text-[10px] text-emerald-400">TIPS +2.30%</span>
                </div>
              </div>
              <p className="text-right text-[10px] text-faint">
                Twelve Data · {macroQuotes.asOf}
              </p>
            </div>
          </div>
        </Link>
      </section>

      {/* 3. LATEST ARTICLES */}
      <section className="mx-auto mt-24 max-w-[1240px] px-5 sm:mt-32 sm:px-8">
        <div
          className="mb-10 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between"
          data-reveal=""
        >
          <div>
            <p className="inline-flex items-center gap-2 text-[0.8rem] font-medium text-soft">
              <span className="h-1.5 w-1.5 rounded-full bg-gradient-to-r from-accent to-cobalt shadow-[0_0_10px_rgb(124_200_255/0.8)]" />
              {isVi ? 'Blog' : 'Research'}
            </p>
            <h2 className="text-grad tight mt-3 text-[min(2.1rem,8vw)] font-bold leading-[1.08] sm:text-[min(2.8rem,6.5vw)]">
              {isVi ? 'Bài viết mới nhất' : 'Latest Research & Guides'}
            </h2>
          </div>
          <Link to={lp('/blog')} className="btn btn-ghost shrink-0 self-start !py-2.5 !text-sm sm:self-auto">
            {isVi ? 'Xem tất cả' : 'View all articles'}
            <svg className="h-3.5 w-3.5" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6">
              <path d="M3 8h10m-4-4 4 4-4 4" />
            </svg>
          </Link>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {latestArticles.map((art, idx) => (
            <div
              key={art.slug}
              data-reveal=""
              style={{ '--d': `${(idx % 3) * 70}ms` } as React.CSSProperties}
            >
              <Link
                to={`/${art.slug}`}
                className="glass glass-hover spot group flex h-full flex-col overflow-hidden"
              >
                <div className="thumb relative aspect-[16/10] overflow-hidden border-b border-tint/[0.07] bg-card-2">
                  <ArticleVisual type={art.visualType} />
                </div>
                <div className="flex flex-1 flex-col p-5 sm:p-6">
                  <p className="tag flex flex-wrap items-center gap-2">
                    <span>{art.categoryName}</span>
                  </p>
                  <h3 className="mt-2.5 line-clamp-3 text-[1.15rem] font-semibold leading-[1.4] text-strong">
                    {art.title}
                  </h3>
                  <p className="num mt-auto pt-5 text-[0.8rem] text-faint">
                    {art.date} · {art.readMinutes} {isVi ? 'phút đọc' : 'min read'}
                  </p>
                </div>
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* 4. LEARN BY TOPIC (5+1 Cards with Aurora Backdrop) */}
      <section className="relative mt-24 sm:mt-36">
        <div className="aurora aurora-soft" />
        <div className="relative mx-auto max-w-[1240px] px-5 sm:px-8">
          <div className="mb-10 flex flex-col items-center gap-6 text-center" data-reveal="">
            <div className="flex flex-col items-center">
              <p className="inline-flex items-center gap-2 text-[0.8rem] font-medium text-soft">
                <span className="h-1.5 w-1.5 rounded-full bg-gradient-to-r from-accent to-cobalt shadow-[0_0_10px_rgb(124_200_255/0.8)]" />
                {isVi ? 'Chuyên mục' : 'Curriculum'}
              </p>
              <h2 className="text-grad tight mt-3 text-[min(2.1rem,8vw)] font-bold leading-[1.08] sm:text-[min(2.8rem,6.5vw)]">
                {isVi ? 'Học theo chủ đề' : 'Explore by Topic'}
              </h2>
              <p className="mx-auto mt-4 max-w-xl leading-relaxed text-muted">
                {isVi
                  ? 'Mỗi chủ đề một chuyên mục, bạn chọn đúng phần mình cần học.'
                  : 'Structured modules covering technical execution, macro valuation, equities, and regulated broker due diligence.'}
              </p>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[
              {
                to: lp('/chuyen-muc/kien-thuc-forex'),
                count: isVi ? '117 bài' : '117 guides',
                title: isVi ? 'Kiến thức Forex' : 'Forex Trading Academy',
                desc: isVi
                  ? 'Phân tích kỹ thuật, mô hình nến, chỉ báo và quản lý vốn.'
                  : 'Technical structure, candlesticks, Smart Money Concepts & risk sizing.',
                icon: 'M12 6.04A8.97 8.97 0 0 0 6 3.75c-1.05 0-2.06.18-3 .51v14.25A8.99 8.99 0 0 1 6 18c2.3 0 4.4.87 6 2.29m0-14.25a8.97 8.97 0 0 1 6-2.29c1.05 0 2.06.18 3 .51v14.25A8.99 8.99 0 0 0 18 18a8.97 8.97 0 0 0-6 2.29m0-14.25v14.25',
              },
              {
                to: lp('/course'),
                count: isVi ? '43 bài · 9 chương' : '39 lessons · 9 chapters',
                title: isVi ? 'Khóa học Forex cho người mới' : 'Forex 101 Beginner Course',
                desc: isVi
                  ? 'Lộ trình bài bản cho người mới, từ con số 0 có lưu tiến độ.'
                  : 'Step-by-step curriculum from zero with interactive quiz & progress tracking.',
                icon: 'M4.26 10.15A50.6 50.6 0 0 0 2.66 15.6 60.4 60.4 0 0 1 12 20.9a60.4 60.4 0 0 1 9.34-5.3 50.6 50.6 0 0 0-1.6-5.45m-15.48 0A50.7 50.7 0 0 1 12 6.1a50.7 50.7 0 0 1 7.74 4.05M6.75 15a.75.75 0 1 0 0-1.5.75.75 0 0 0 0 1.5Zm0 0v-3.68A55.4 55.4 0 0 1 12 8.44',
              },
              {
                to: lp('/chuyen-muc/kien-thuc-chung-khoan'),
                count: isVi ? '101 bài' : '101 guides',
                title: isVi ? 'Kiến thức chứng khoán' : 'Equities & Stock Valuation',
                desc: isVi
                  ? 'Cổ phiếu, chỉ số P/E, ROE, Beta, đọc bảng giá và báo cáo tài chính.'
                  : 'Equity fundamentals, P/E, ROE, Beta, financial statements & macro cycles.',
                icon: 'M2.25 18 9 11.25l4.3 4.3a11.95 11.95 0 0 1 5.81-5.52l2.74-1.22m0 0-5.94-2.28m5.94 2.28-2.28 5.94',
              },
              {
                to: lp('/chuyen-muc/danh-gia-chi-tiet-cac-san-forex'),
                count: isVi ? '58 bài' : '58 reviews',
                title: isVi ? 'Đánh giá sàn Forex' : 'In-Depth Broker Reviews',
                desc: isVi
                  ? 'Giấy phép FCA, ASIC, CySEC, phí giao dịch, nạp rút của từng sàn.'
                  : 'FCA, ASIC & CySEC regulation checks, raw ECN spreads, fees & withdrawals.',
                icon: 'M9 12.75 11.25 15 15 9.75m-3-7.04A11.96 11.96 0 0 1 3.6 6 12 12 0 0 0 3 9.75c0 5.6 3.82 10.3 9 11.62 5.18-1.33 9-6.03 9-11.62 0-1.31-.21-2.57-.6-3.75h-.15c-3.2 0-6.1-1.25-8.25-3.29Z',
              },
              {
                to: lp('/ctrader-license'),
                count: 'ECDSA P-256',
                title: isVi ? 'Quản lý License cTrader Algo' : 'cTrader Algo License Manager',
                desc: isVi
                  ? 'Cấp phát khóa bản quyền ECDSA P-256, kiểm tra Heartbeat & mã C# cho cBot/Tool.'
                  : 'Cryptographic ECDSA P-256 license issuance, live heartbeat API & C# SDK for cBots.',
                icon: 'M15.75 5.25a3 3 0 0 1 3 3m3 0a6 6 0 0 1-7.029 5.912c-.563-.097-1.159.026-1.563.43L10.5 17.25H8.25v2.25H6v2.25H2.25v-2.818c0-.597.237-1.17.659-1.591l6.499-6.499c.404-.404.527-1 .43-1.563A6 6 0 1 1 21.75 8.25Z',
              },
              {
                to: lp('/books'),
                count: isVi ? '20 cuốn' : '20 classics',
                title: isVi ? 'Review sách tài chính, trading' : 'Trading & Investing Books',
                desc: isVi
                  ? 'Review sách trading, đầu tư: tóm tắt, bài học và nơi mua sách bản quyền.'
                  : 'Key takeaways from classic books on trading psychology, risk & Wall Street.',
                icon: 'M12 6.04A8.97 8.97 0 0 0 6 3.75c-1.05 0-2.06.18-3 .51v14.25A8.99 8.99 0 0 1 6 18c2.3 0 4.4.87 6 2.29m0-14.25v14.25M15.75 3.75h4.5v16.5h-4.5z',
              },
            ].map((topic, idx) => (
              <Link
                key={topic.to}
                to={topic.to}
                className="glass glass-hover spot group flex flex-col p-7"
                data-reveal=""
                style={{ '--d': `${(idx % 3) * 70}ms` } as React.CSSProperties}
              >
                <div className="flex items-start justify-between">
                  <span className="grid h-12 w-12 place-items-center rounded-2xl border border-tint/10 bg-gradient-to-br from-brand/20 to-royal/20 text-accent">
                    <svg className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d={topic.icon} />
                    </svg>
                  </span>
                  <span className="num rounded-full border border-tint/10 px-2.5 py-1 text-xs text-muted">
                    {topic.count}
                  </span>
                </div>
                <h3 className="tight mt-8 text-[1.4rem] font-semibold leading-[1.2] text-strong">
                  {topic.title}
                </h3>
                <p className="mt-2 text-[0.92rem] leading-relaxed text-muted">{topic.desc}</p>
                <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-medium text-accent opacity-80 transition-all group-hover:gap-2.5 group-hover:opacity-100">
                  {isVi ? 'Xem chuyên mục' : 'Explore module'}
                  <svg className="h-3.5 w-3.5" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.7">
                    <path d="M3 8h10m-4-4 4 4-4 4" />
                  </svg>
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 5. 4-QUADRANT CATEGORY SHOWCASE */}
      <section className="mx-auto mt-24 max-w-[1240px] px-5 sm:mt-36 sm:px-8">
        <div className="grid gap-5 lg:grid-cols-2">
          {quadrantBlocks.map((block, bIdx) => (
            <div
              key={block.title}
              className="glass p-5 sm:p-7"
              data-reveal=""
              style={{ '--d': `${(bIdx % 2) * 80}ms` } as React.CSSProperties}
            >
              <div className="mb-4 flex items-end justify-between gap-4 px-1">
                <div>
                  <p className="tag">{block.tag}</p>
                  <h2 className="mt-1.5 text-[1.375rem] font-bold text-strong sm:text-2xl">
                    {block.title}
                  </h2>
                </div>
                <Link
                  to={block.to}
                  className="shrink-0 text-sm text-muted transition-colors hover:text-strong"
                >
                  {isVi ? 'Xem tất cả →' : 'View all →'}
                </Link>
              </div>

              <div className="space-y-2.5">
                {block.items.map((art) => (
                  <Link
                    key={art.slug}
                    to={`/${art.slug}`}
                    className="glass glass-hover spot group flex items-center gap-4 overflow-hidden !rounded-[18px] p-3 pr-5"
                  >
                    <div className="thumb relative aspect-square w-[76px] shrink-0 overflow-hidden rounded-[14px] bg-card-2 sm:w-[88px]">
                      <ArticleVisual type={art.visualType} />
                    </div>
                    <div className="min-w-0">
                      <h3 className="mt-0.5 line-clamp-2 text-[0.98rem] font-semibold leading-snug text-strong group-hover:text-accent transition-colors">
                        {art.title}
                      </h3>
                      <p className="num mt-1.5 text-[0.75rem] text-faint">{art.date}</p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 6. DATA-DRIVEN BROKER RANKING PREVIEW */}
      <section className="mx-auto mt-24 max-w-[1240px] px-5 sm:mt-36 sm:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-[1fr_1.25fr] lg:gap-16">
          <div data-reveal="">
            <p className="inline-flex items-center gap-2 text-[0.8rem] font-medium text-soft">
              <span className="h-1.5 w-1.5 rounded-full bg-gradient-to-r from-accent to-cobalt shadow-[0_0_10px_rgb(124_200_255/0.8)]" />
              {t.home.rankingSectionTag}
            </p>
            <h2 className="text-grad tight mt-3 text-[min(2.1rem,8vw)] font-bold leading-[1.08] sm:text-[min(2.8rem,6.5vw)]">
              {t.home.rankingSectionTitle1}{' '}
              <span className="text-aurora">{t.home.rankingSectionTitle2}</span>
            </h2>
            <p className="mt-5 max-w-md leading-relaxed text-muted">
              {t.home.rankingSectionDesc}
            </p>
            <Link to={lp('/brokers')} className="btn btn-primary mt-8">
              {t.nav.viewFullRanking}
            </Link>
          </div>

          <div
            className="glass overflow-hidden p-2"
            data-reveal=""
            style={{ '--d': '100ms' } as React.CSSProperties}
          >
            {topBrokers.map((b, i) => (
              <Link
                key={b.id}
                to={`/${b.slug}`}
                className="group grid grid-cols-[2rem_2.75rem_1fr_auto] items-center gap-4 rounded-2xl px-4 py-3.5 transition-colors hover:bg-tint/[0.04] sm:grid-cols-[2rem_2.75rem_1fr_8rem_auto]"
              >
                <span className="num text-sm font-semibold text-faint">{i + 1}</span>
                <BrokerBadge
                  name={b.name}
                  shortCode={b.shortCode}
                  bg={b.brandBg}
                  fg={b.brandFg}
                  size={44}
                  radius={11}
                />
                <span className="truncate font-display font-semibold text-strong group-hover:text-accent transition-colors">
                  {b.name}
                </span>
                <span
                  className="hidden h-1.5 overflow-hidden rounded-full bg-tint/[0.06] sm:block"
                  aria-hidden="true"
                >
                  <span
                    className="block h-full rounded-full bg-gradient-to-r from-brand to-cobalt"
                    style={{ width: `${Math.round((b.overallScore / 5) * 100)}%` }}
                  />
                </span>
                <span className="text-num font-display text-xl font-bold">
                  {b.overallScore.toFixed(1)}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 7. BOOKSHELF WITH 3D PERSPECTIVE TILT */}
      <section className="mx-auto mt-24 max-w-[1240px] px-5 sm:mt-36 sm:px-8">
        <div
          className="mb-10 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between"
          data-reveal=""
        >
          <div>
            <p className="inline-flex items-center gap-2 text-[0.8rem] font-medium text-soft">
              <span className="h-1.5 w-1.5 rounded-full bg-gradient-to-r from-accent to-cobalt shadow-[0_0_10px_rgb(124_200_255/0.8)]" />
              {t.nav.books}
            </p>
            <h2 className="text-grad tight mt-3 text-[min(2.1rem,8vw)] font-bold leading-[1.08] sm:text-[min(2.8rem,6.5vw)]">
              {isVi ? 'Tủ sách nên đọc' : 'Essential Trading Library'}
            </h2>
          </div>
          <Link
            to={lp('/books')}
            className="btn btn-ghost shrink-0 self-start !py-2.5 !text-sm sm:self-auto"
          >
            {isVi ? 'Xem tủ sách' : 'Browse book reviews'}
            <svg className="h-3.5 w-3.5" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6">
              <path d="M3 8h10m-4-4 4 4-4 4" />
            </svg>
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-6 lg:grid-cols-6">
          {BOOKS.map((book, idx) => (
            <Link
              key={book.id}
              to={`/chuyen-muc/review-sach#${book.id}`}
              className="group"
              data-reveal=""
              style={{ '--d': `${idx * 60}ms` } as React.CSSProperties}
            >
              <div className="relative transition-transform duration-500 [transform:perspective(900px)_rotateY(0deg)] group-hover:-translate-y-2 group-hover:[transform:perspective(900px)_rotateY(-8deg)]">
                <div className="relative aspect-[2/3] overflow-hidden rounded-xl border border-tint/10 bg-card-2 shadow-[0_24px_50px_-18px_rgb(0_0_0/0.85)]">
                  <BookCoverArt book={book} />
                </div>
                <div className="pointer-events-none absolute -inset-4 -z-10 rounded-3xl bg-gradient-to-br from-brand/0 to-royal/0 opacity-0 blur-2xl transition-opacity duration-500 group-hover:from-brand/25 group-hover:to-royal/25 group-hover:opacity-100" />
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 8. COMMUNITY CTA BANNER */}
      <section className="mx-auto mt-24 max-w-[1240px] px-5 sm:mt-36 sm:px-8">
        <div
          className="glass relative overflow-hidden px-6 py-16 text-center sm:px-16 sm:py-28"
          style={{ borderRadius: 32 }}
          data-reveal=""
        >
          <div className="aurora !inset-0 !h-full" />
          <div className="grid-bg" />
          <div className="relative">
            <h2 className="text-grad tight mx-auto max-w-3xl text-[min(2.3rem,8.2vw)] font-bold leading-[1.05] sm:text-6xl">
              {isVi ? (
                <>
                  Trên thị trường,
                  <br />
                  <span className="text-aurora accent-line">bạn không đơn độc.</span>
                </>
              ) : (
                <>
                  In the global markets,
                  <br />
                  <span className="text-aurora accent-line">you never trade alone.</span>
                </>
              )}
            </h2>
            <p className="mx-auto mt-6 max-w-xl leading-relaxed text-muted sm:text-lg">
              {isVi
                ? 'Nơi cộng đồng trader chia sẻ góc nhìn vĩ mô lãi suất, công cụ cTrader Algo và kinh nghiệm thực chiến mỗi ngày.'
                : 'Join traders worldwide sharing sovereign rate-spread setups, automated cTrader Algo strategies, and verified broker insights.'}
            </p>
            <div className="mt-10 flex flex-wrap justify-center gap-3">
              <a
                href="https://www.facebook.com/groups/1728973975626329"
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-primary"
              >
                {isVi ? 'Tham gia Group Facebook TAKEPROFIT ↗' : 'Join Official TAKEPROFIT Facebook Group ↗'}
              </a>
              <Link to={lp('/about')} className="btn btn-ghost">
                {isVi ? 'Về TAKEPROFIT' : 'About TAKEPROFIT'}
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};
