import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArticleVisual, BookCoverArt, BrokerBadge } from '../components/Visuals';
import { SITE_FB_GROUP_URL, SITE_TG_CHANNEL_URL } from '../config/site';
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
  const [liveNews, setLiveNews] = useState<
    Array<{
      title: string;
      news_url: string;
      source_name: string;
      sentiment: string;
      currency: string[];
      date: string;
    }>
  >([]);

  useEffect(() => {
    let active = true;
    const loadNews = async () => {
      try {
        const direct = await fetch('https://fxtrusts.com/api/v1/market-news?limit=6', {
          headers: { Accept: 'application/json' },
        });
        if (direct.ok) {
          const json = (await direct.json()) as {
            ok?: boolean;
            articles?: Array<{
              title?: string;
              url?: string;
              publisher?: string;
              sentiment?: string;
              tickers?: string[];
              publishedAt?: string;
            }>;
          };
          if (active && json?.ok && Array.isArray(json.articles)) {
            setLiveNews(
              json.articles.slice(0, 4).map((a) => ({
                title: String(a.title || ''),
                news_url: String(a.url || ''),
                source_name: String(a.publisher || 'Market Wire'),
                sentiment: String(a.sentiment || 'Neutral'),
                currency: Array.isArray(a.tickers) ? a.tickers.map(String) : [],
                date: String(a.publishedAt || ''),
              }))
            );
            return;
          }
        }
      } catch {}
      try {
        const res = await fetch('/api/v1/forex-news?limit=6');
        const json = (await res.json()) as { data?: typeof liveNews };
        if (active && Array.isArray(json?.data)) {
          setLiveNews(json.data.slice(0, 4));
        }
      } catch {}
    };
    void loadNews();
    return () => {
      active = false;
    };
  }, []);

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
  const heroArticle = allArticles.find((a) => a.slug === 'what-is-backtesting') ?? allArticles[0];
  const sponsorArticle = allArticles.find((a) => a.slug === 'xm-multi-asset-trading-platform') ?? allArticles[1];
  const smcArticle = allArticles.find((a) => a.slug === 'what-is-bos-and-choch') ?? allArticles[2];

  const latestSlugs = [
    'what-is-breakout-trading',
    'what-is-forex-ea',
    'gold-xauusd-trading-hours',
    'trading-plan-guide',
    'trading-journal-guide',
    'what-is-divergence-trading',
  ];
  const latestArticles = [
    ...allArticles
      .filter(
        (a) =>
          !latestSlugs.includes(a.slug) &&
          a.slug !== heroArticle.slug &&
          a.slug !== sponsorArticle.slug &&
          a.slug !== smcArticle.slug
      )
      .slice(0, 2),
    ...latestSlugs.map((s) => allArticles.find((a) => a.slug === s)!).filter(Boolean),
  ].slice(0, 6);

  const quadrantBlocks = [
    {
      tag: isVi ? 'Nền tảng' : 'Core Strategy',
      title: isVi ? 'Kiến thức Forex' : 'Forex Academy',
      to: lp('/category/forex-academy'),
      items: allArticles.filter((a) =>
        ['prop-firm-risk-management', 'what-is-liquidity-sweep', 'what-is-demo-trading-account', 'supply-and-demand-zones-guide'].includes(
          a.slug
        )
      ),
    },
    {
      tag: isVi ? 'Góc nhìn' : 'Mindset & Risk',
      title: isVi ? 'Chuyện Trading' : 'Trading Insights',
      to: lp('/category/trading-insights'),
      items: allArticles.filter((a) => a.categorySlug === 'trading-insights').slice(0, 4),
    },
    {
      tag: isVi ? 'Chọn sàn' : 'Due Diligence',
      title: isVi ? 'Đánh giá sàn Forex' : 'Verified Broker Reviews',
      to: lp('/category/broker-reviews'),
      items: allArticles.filter((a) => a.categorySlug === 'broker-reviews').slice(0, 4),
    },
    {
      tag: isVi ? 'Cho người mới' : 'Structured Path',
      title: isVi ? 'Khóa học Forex cho người mới' : 'Forex 101 Beginner Course',
      to: lp('/course'),
      items: allArticles.filter((a) =>
        ['economic-calendar-trading-guide', 'what-is-webtrader', 'forex-currency-pairs-explained', 'what-is-cpi-inflation-trading'].includes(a.slug)
      ),
    },
  ];

  const topBrokers = allBrokers.filter((b) => b.status === 'active').slice(0, 6);

  const steps = isVi
    ? [
        {
          num: '01',
          tag: 'Bước 1 · Chọn Hạ Tầng',
          title: 'Mở tài khoản Raw ECN chuẩn',
          desc: 'Đăng ký qua cổng IB chính thức IC Markets hoặc FxPro với spread từ 0.0 pip, không tăng phí ẩn và được mở khóa quyền lợi VIP.',
          cta: 'Xem cổng IB chính thức →',
          to: lp('/ib-partners'),
        },
        {
          num: '02',
          tag: 'Bước 2 · Lợi Thế Dữ Liệu',
          title: 'Kết hợp Macro Terminal & Algo Bot',
          desc: 'Đọc định giá Fair Value theo lợi suất trái phiếu 2Y (GBP/USD, EUR/USD, XAU/USD) và dùng thử 14 ngày miễn phí bot MT5/cTrader.',
          cta: 'Khám phá Kho Algo →',
          to: lp('/algo-bots'),
        },
        {
          num: '03',
          tag: 'Bước 3 · Kỷ Luật Thực Chiến',
          title: 'Chuẩn hóa quy trình & quản lý vốn',
          desc: 'Học trọn bộ 39 bài Forex 101, nhật ký giao dịch, quy tắc quản lý vốn thi quỹ và kết nối cộng đồng trader thực chiến.',
          cta: 'Bắt đầu Forex 101 →',
          to: lp('/course'),
        },
      ]
    : [
        {
          num: '01',
          tag: 'Step 1 · Execution Edge',
          title: 'Select a Verified ECN Broker',
          desc: 'Open via our official IC Markets or FxPro IB desks for institutional 0.0 pip raw spreads, zero hidden markup, and Free VIP access.',
          cta: 'Open Official IB Hub →',
          to: lp('/ib-partners'),
        },
        {
          num: '02',
          tag: 'Step 2 · Quantitative Edge',
          title: 'Deploy Macro Signals & Algo Bots',
          desc: 'Combine live 2Y sovereign yield-spread Fair Value models with verified MT5 & cTrader bots, setup parameter packs, and 14-day trials.',
          cta: 'Explore Algo Store →',
          to: lp('/algo-bots'),
        },
        {
          num: '03',
          tag: 'Step 3 · Scale with Discipline',
          title: 'Master Risk & Prop-Firm Playbooks',
          desc: 'Complete 39 structured Forex 101 lessons, institutional risk sizing frameworks, and daily research inside our trader community.',
          cta: 'Start Forex 101 →',
          to: lp('/course'),
        },
      ];

  return (
    <>
      {/* 1. FORTRADERS-STYLE COSMIC HERO + LIVE PLATFORM PREVIEW */}
      <section className="relative overflow-hidden">
        <div
          className="pointer-events-none absolute inset-0 [mask-image:linear-gradient(to_bottom,#000_62%,transparent)]"
          aria-hidden="true"
        >
          <div className="ft-hero-dome absolute inset-0" />
          <div className="aurora" />
          <div className="grid-bg" />
        </div>

        <div className="relative mx-auto max-w-[1240px] px-5 pt-32 text-center sm:px-8 sm:pt-40">
          {/* Announcement Pill */}
          <Link
            to={lp('/macro-terminal')}
            className="group inline-flex max-w-full items-center gap-2.5 rounded-full border border-accent/30 bg-brand/10 py-1.5 pl-2 pr-4 text-[0.82rem] text-soft shadow-[0_0_24px_-6px_rgba(124,58,237,0.45)] backdrop-blur-xl transition-colors hover:border-accent/60"
            data-hero=""
          >
            <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-brand px-2.5 py-0.5 text-[0.72rem] font-bold text-white">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#4ade80]" />
              {t.home.heroPillBadge}
            </span>
            <span className="truncate font-medium text-strong">{t.home.heroPillText}</span>
            <svg
              className="h-3.5 w-3.5 shrink-0 text-accent transition-transform group-hover:translate-x-0.5"
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
            >
              <path d="M3 8h10m-4-4 4 4-4 4" />
            </svg>
          </Link>

          {/* Bold Tight-Tracked Headline */}
          <h1
            className="text-grad tight mx-auto mt-7 max-w-[960px] text-[min(2.45rem,8.2vw)] font-extrabold leading-[1.04] sm:text-[min(4.4rem,8vw)] lg:text-[5rem]"
            data-hero=""
            style={{ '--d': '80ms' } as React.CSSProperties}
          >
            {t.home.heroTitle1}
            <br />
            <span className="text-aurora accent-line">{t.home.heroTitle2}</span>
          </h1>

          <p
            className="mx-auto mt-6 max-w-[680px] text-[1.02rem] leading-relaxed text-muted sm:text-[1.15rem]"
            data-hero=""
            style={{ '--d': '160ms' } as React.CSSProperties}
          >
            {t.home.heroDesc}
          </p>

          {/* High-Conversion Primary & Secondary CTAs */}
          <div
            className="mt-9 flex flex-wrap items-center justify-center gap-3"
            data-hero=""
            style={{ '--d': '220ms' } as React.CSSProperties}
          >
            <Link to={lp('/algo-bots')} className="btn btn-primary !px-7 !py-3.5 !text-[0.98rem]">
              <span>{isVi ? `Khám phá Algo & Bots (${algoBots.length})` : `Explore Algo & Bots (${algoBots.length})`}</span>
              <svg className="h-4 w-4" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8">
                <path d="M3 8h10m-4-4 4 4-4 4" />
              </svg>
            </Link>
            <Link
              to={lp('/ib-partners')}
              className="btn btn-ghost !border-[#22c55e]/45 !bg-[#22c55e]/10 !px-6 !py-3.5 !text-[#4ade80] hover:!bg-[#22c55e]/20"
            >
              <span className="h-2 w-2 rounded-full bg-[#22c55e] shadow-[0_0_10px_#22c55e]" />
              {t.home.ctaIbPartner}
            </Link>
            <Link to={lp('/macro-terminal')} className="btn btn-ghost !px-6 !py-3.5">
              Macro Terminal
            </Link>
            <Link to={lp('/course')} className="btn btn-ghost !px-6 !py-3.5">
              {t.home.ctaStartCourse}
            </Link>
          </div>

          {/* ForTraders Trustpilot & KPI Proof Band */}
          <div
            className="mx-auto mt-10 grid max-w-[960px] grid-cols-2 gap-3 sm:grid-cols-4"
            data-hero=""
            style={{ '--d': '280ms' } as React.CSSProperties}
          >
            {[
              {
                val: `${allBrokers.length}+`,
                label: isVi ? 'Sàn kiểm định Trustpilot & FPA' : 'Verified Brokers Ranked',
                accent: 'text-white',
              },
              {
                val: `${allArticles.length + 39}`,
                label: isVi ? 'Bài nghiên cứu & Forex 101' : 'Research & 101 Lessons',
                accent: 'text-accent',
              },
              {
                val: '14 Days',
                label: isVi ? 'Dùng thử miễn phí Algo Bot' : 'Free MT5 / cTrader Trial',
                accent: 'text-[#4ade80]',
              },
              {
                val: 'ECDSA',
                label: isVi ? 'Bảo mật bản quyền P-256' : 'P-256 License Security',
                accent: 'text-cobalt',
              },
            ].map((kpi) => (
              <div
                key={kpi.label}
                className="rounded-2xl border border-accent/15 bg-card/75 px-4 py-3.5 text-center backdrop-blur-xl"
              >
                <p className={`font-display text-2xl font-extrabold tracking-tight sm:text-3xl ${kpi.accent}`}>
                  {kpi.val}
                </p>
                <p className="mt-1 text-[0.76rem] font-medium text-muted">{kpi.label}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Interactive Platform Preview Frame (ForTraders Hero Showcase Style) */}
        <div className="relative mx-auto mt-12 max-w-[1240px] px-5 sm:px-8" data-reveal="">
          <div className="ft-card-featured relative overflow-hidden p-5 sm:p-7">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-accent/15 pb-4">
              <div className="flex items-center gap-3">
                <div className="flex gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-rose-400/80" />
                  <span className="h-2.5 w-2.5 rounded-full bg-amber-300/80" />
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/80" />
                </div>
                <span className="font-mono text-xs font-semibold text-soft">
                  TAKEPROFIT · LIVE MACRO &amp; ALGO WORKSPACE
                </span>
              </div>
              <div className="flex items-center gap-2 font-mono text-[11px]">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-400/10 px-2.5 py-0.5 font-semibold text-emerald-400">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
                  Twelve Data · {macroQuotes.asOf}
                </span>
                <Link
                  to={lp('/macro-terminal')}
                  className="rounded-full border border-accent/35 bg-brand/20 px-3 py-0.5 font-semibold text-accent transition hover:bg-brand/35 hover:text-white"
                >
                  {isVi ? 'Mở Terminal →' : 'Launch Terminal →'}
                </Link>
              </div>
            </div>

            <div className="mt-5 grid gap-4 lg:grid-cols-[1.3fr_1fr]">
              {/* Live 3-Asset Fair Value Matrix */}
              <div className="grid gap-3 sm:grid-cols-3">
                <Link
                  to={lp('/macro-terminal')}
                  className="group rounded-2xl border border-accent/15 bg-bg/75 p-4 transition hover:border-accent/50"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-bold text-[#38bdf8]">GBP/USD</span>
                    <span className="rounded bg-amber-400/15 px-1.5 py-0.5 font-mono text-[10px] font-bold text-amber-300">
                      WAIT
                    </span>
                  </div>
                  <p className="num mt-2 font-mono text-2xl font-bold text-strong">{macroQuotes.gbp}</p>
                  <p className="mt-1 font-mono text-[11px] text-muted">2Y Spread: -1 bp (&lt;5 bps)</p>
                </Link>

                <Link
                  to={lp('/macro-terminal')}
                  className="group rounded-2xl border border-accent/15 bg-bg/75 p-4 transition hover:border-accent/50"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-bold text-[#c4b5fd]">EUR/USD</span>
                    <span className="rounded bg-rose-400/15 px-1.5 py-0.5 font-mono text-[10px] font-bold text-rose-300">
                      SHORT BIAS
                    </span>
                  </div>
                  <p className="num mt-2 font-mono text-2xl font-bold text-strong">{macroQuotes.eur}</p>
                  <p className="mt-1 font-mono text-[11px] text-muted">2Y Spread: -172 bps</p>
                </Link>

                <Link
                  to={lp('/macro-terminal')}
                  className="group rounded-2xl border border-accent/15 bg-bg/75 p-4 transition hover:border-accent/50"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-bold text-[#f5b82e]">XAU/USD</span>
                    <span className="rounded bg-emerald-400/15 px-1.5 py-0.5 font-mono text-[10px] font-bold text-emerald-400">
                      TIPS REGIME
                    </span>
                  </div>
                  <p className="num mt-2 font-mono text-2xl font-bold text-strong">{macroQuotes.xau}</p>
                  <p className="mt-1 font-mono text-[11px] text-muted">US 10Y TIPS: +2.30%</p>
                </Link>
              </div>

              {/* Right Quick-Action Ecosystem Dock */}
              <div className="flex flex-col justify-between gap-3 rounded-2xl border border-accent/15 bg-bg/75 p-4">
                <div>
                  <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-accent">
                    {isVi ? 'Hệ sinh thái định lượng' : 'Quantitative Execution Stack'}
                  </p>
                  <p className="mt-1.5 text-sm leading-relaxed text-soft">
                    {isVi
                      ? 'Đồng bộ dữ liệu lãi suất vĩ mô với MT5 EA, cTrader cBot (ECDSA P-256) và sàn ECN minh bạch.'
                      : 'Pair real-time sovereign yield differentials with verified MT5 EAs, cTrader cBots, and regulated ECN execution.'}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Link
                    to={lp('/algo-bots')}
                    className="inline-flex items-center gap-1.5 rounded-full bg-brand/20 px-3 py-1.5 font-display text-xs font-semibold text-accent transition hover:bg-brand hover:text-white"
                  >
                    🤖 {isVi ? 'Kho Algo & Bot' : 'Algo Store'}
                  </Link>
                  <Link
                    to={lp('/brokers')}
                    className="inline-flex items-center gap-1.5 rounded-full border border-accent/20 bg-card px-3 py-1.5 font-display text-xs font-semibold text-soft transition hover:border-accent/50 hover:text-white"
                  >
                    🏆 {isVi ? 'Bảng xếp hạng sàn' : '20 Broker Rankings'}
                  </Link>
                  <Link
                    to={lp('/ctrader-license')}
                    className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/25 bg-emerald-400/10 px-3 py-1.5 font-display text-xs font-semibold text-emerald-400 transition hover:bg-emerald-400/20"
                  >
                    🔑 {isVi ? 'Cổng License' : 'License Portal'}
                  </Link>
                  <Link
                    to={lp('/news')}
                    className="inline-flex items-center gap-1.5 rounded-full border border-sky-400/25 bg-sky-400/10 px-3 py-1.5 font-display text-xs font-semibold text-sky-300 transition hover:bg-sky-400/20"
                  >
                    📰 {isVi ? 'Tin Forex Live' : 'Forex News'}
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 1B. LIVE FOREX NEWS WIRE (FOREXNEWSAPI.COM) */}
      {liveNews.length > 0 && (
        <section className="mx-auto mt-14 max-w-[1240px] px-5 sm:px-8" data-reveal="">
          <div className="glass p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
              <div className="flex items-center gap-2.5">
                <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400 shadow-[0_0_8px_#4ade80]" />
                <h2 className="font-display text-base font-bold text-strong sm:text-lg">
                  {isVi ? 'Tin Tức Forex Trực Tiếp' : 'Live Forex News Wire'}
                </h2>
                <span className="hidden rounded-full border border-accent/25 bg-brand/15 px-2.5 py-0.5 font-mono text-[10px] font-bold text-accent sm:inline">
                  LIVE · FXTRUSTS API
                </span>
              </div>
              <Link
                to={lp('/news')}
                className="font-display text-xs font-semibold text-accent transition hover:text-white"
              >
                {isVi ? 'Xem tất cả tin tức →' : 'Open full news wire →'}
              </Link>
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {liveNews.map((item, idx) => {
                const external = item.news_url.startsWith('http') && !item.news_url.includes('takeprofit.cloud');
                const sentLower = (item.sentiment || '').toLowerCase();
                const sentColor =
                  sentLower === 'positive'
                    ? 'text-emerald-400'
                    : sentLower === 'negative'
                    ? 'text-rose-400'
                    : 'text-muted';
                return (
                  <a
                    key={`${item.news_url}-${idx}`}
                    href={item.news_url || lp('/news')}
                    target={external ? '_blank' : undefined}
                    rel={external ? 'noopener noreferrer' : undefined}
                    className="group flex flex-col justify-between rounded-2xl border border-line bg-bg/65 p-4 transition hover:border-accent/45 hover:bg-card-2"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 font-mono text-[10px]">
                        <span className="truncate font-bold text-accent">{item.source_name}</span>
                        <span className={`shrink-0 font-bold uppercase ${sentColor}`}>
                          {item.sentiment || 'Neutral'}
                        </span>
                      </div>
                      <h3 className="mt-2 line-clamp-2 font-display text-sm font-semibold leading-snug text-strong transition-colors group-hover:text-accent">
                        {item.title}
                      </h3>
                    </div>
                    <div className="mt-3 flex items-center justify-between gap-2 font-mono text-[10px] text-faint">
                      <span className="truncate">
                        {item.currency?.length ? item.currency.slice(0, 2).join(' · ').replace(/-/g, '/') : 'FX Macro'}
                      </span>
                      <span className="shrink-0 text-accent">↗</span>
                    </div>
                  </a>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* 2. BROKER MARQUEE WITH OFFICIAL LOGOS */}
      <section
        className="mx-auto mt-16 max-w-[1240px] px-5 sm:mt-20 sm:px-8"
        aria-label="Official Forex Broker Logos"
      >
        <p className="text-center text-xs font-semibold uppercase tracking-[0.18em] text-muted" data-reveal="">
          {t.home.marqueeCaption}
        </p>
        <div className="relative mt-6 overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_12%,#000_88%,transparent)]">
          <div className="marquee flex w-max gap-3">
            {[...MARQUEE_BROKERS, ...MARQUEE_BROKERS].map((item, idx) => (
              <Link
                key={`${item.name}-${idx}`}
                to={lp(`/${item.slug}`)}
                className="flex shrink-0 items-center gap-3 rounded-2xl border border-accent/15 bg-card/70 py-2 pl-2 pr-5 transition-colors hover:border-accent/45 hover:bg-card-2"
              >
                <BrokerBadge
                  name={item.name}
                  shortCode={item.code}
                  bg={item.bg}
                  fg={item.fg}
                  logoUrl={item.logoUrl}
                  size={34}
                  radius={9}
                />
                <span className="font-display text-sm font-semibold text-soft">{item.name}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 3. FORTRADERS-STYLE "HOW IT WORKS" 3-STEP FLOW */}
      <section className="mx-auto mt-24 max-w-[1240px] px-5 sm:mt-28 sm:px-8">
        <div className="mx-auto max-w-2xl text-center" data-reveal="">
          <span className="inline-flex items-center gap-2 rounded-full border border-accent/25 bg-brand/10 px-3.5 py-1 font-mono text-xs font-bold uppercase tracking-wider text-accent">
            {isVi ? 'Quy trình 3 bước' : 'How TAKEPROFIT Works'}
          </span>
          <h2 className="text-grad tight mt-4 text-[min(2.2rem,8vw)] font-extrabold leading-[1.08] sm:text-5xl">
            {isVi ? 'Xây dựng lợi thế giao dịch bài bản' : 'Trade on Institutional Rules'}
          </h2>
          <p className="mt-3 text-base text-muted">
            {isVi
              ? 'Từ hạ tầng sàn ECN chuẩn đến công cụ định giá vĩ mô và hệ thống Algo tự động.'
              : 'A clear 3-step blueprint connecting regulated ECN infrastructure, quantitative macro models, and disciplined execution.'}
          </p>
        </div>

        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {steps.map((step, idx) => (
            <div
              key={step.num}
              className="glass glass-hover spot flex flex-col justify-between p-7"
              data-reveal=""
              style={{ '--d': `${idx * 80}ms` } as React.CSSProperties}
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold uppercase tracking-wider text-accent">
                    {step.tag}
                  </span>
                  <span className="grid h-10 w-10 place-items-center rounded-xl border border-accent/30 bg-brand/15 font-mono text-sm font-extrabold text-white">
                    {step.num}
                  </span>
                </div>
                <h3 className="mt-6 font-display text-xl font-bold text-strong">{step.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-muted">{step.desc}</p>
              </div>
              <Link
                to={step.to}
                className="mt-7 inline-flex items-center gap-1.5 font-display text-sm font-semibold text-accent transition hover:text-white"
              >
                {step.cta}
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* 4. FORTRADERS-STYLE ECOSYSTEM TIERS MATRIX (WITH "MOST POPULAR" FEATURED CARD) */}
      <section className="mx-auto mt-24 max-w-[1240px] px-5 sm:mt-32 sm:px-8">
        <div className="mx-auto max-w-2xl text-center" data-reveal="">
          <span className="inline-flex items-center gap-2 rounded-full border border-accent/25 bg-brand/10 px-3.5 py-1 font-mono text-xs font-bold uppercase tracking-wider text-accent">
            {isVi ? 'Chọn lộ trình phù hợp' : 'Choose Your Trading Track'}
          </span>
          <h2 className="text-grad tight mt-4 text-[min(2.2rem,8vw)] font-extrabold leading-[1.08] sm:text-5xl">
            {isVi ? 'Hệ sinh thái TAKEPROFIT' : 'Built for Every Trader Tier'}
          </h2>
        </div>

        <div className="mt-12 grid gap-6 lg:grid-cols-3 lg:items-stretch">
          {/* Tier 1: Academy */}
          <div className="glass glass-hover flex flex-col justify-between p-7" data-reveal="">
            <div>
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-bold uppercase tracking-wider text-muted">
                  {isVi ? 'Nền tảng' : 'Foundation'}
                </span>
                <span className="rounded-full border border-accent/25 bg-brand/10 px-3 py-0.5 font-mono text-xs font-bold text-accent">
                  FREE
                </span>
              </div>
              <h3 className="mt-4 font-display text-2xl font-extrabold text-strong">
                {isVi ? 'Học viện Forex 101' : 'Forex Academy & 101'}
              </h3>
              <p className="mt-2 text-sm text-muted">
                {isVi
                  ? 'Lộ trình từ con số 0 với 9 chương, bài kiểm tra và thư viện nghiên cứu chuyên sâu.'
                  : 'Complete 9-chapter curriculum from zero with progress tracking and institutional guides.'}
              </p>
              <ul className="mt-6 space-y-3 border-t border-line pt-6 text-sm text-soft">
                <li className="flex items-center gap-2.5">
                  <span className="text-emerald-400">✓</span>
                  {isVi ? '39 bài học Forex 101 lưu tiến độ' : '39 structured Forex 101 lessons'}
                </li>
                <li className="flex items-center gap-2.5">
                  <span className="text-emerald-400">✓</span>
                  {isVi ? `${allArticles.length} bài phân tích SMC, Price Action, Vĩ mô` : `${allArticles.length} SMC, Price Action & Macro guides`}
                </li>
                <li className="flex items-center gap-2.5">
                  <span className="text-emerald-400">✓</span>
                  {isVi ? '20 bài review sách tài chính kinh điển' : '20 classic trading book reviews'}
                </li>
              </ul>
            </div>
            <Link to={lp('/course')} className="btn btn-ghost mt-8 w-full">
              {isVi ? 'Học miễn phí ngay' : 'Start Learning Free'}
            </Link>
          </div>

          {/* Tier 2: MOST POPULAR — VIP Algo & IB */}
          <div
            className="ft-card-featured relative flex flex-col justify-between p-7"
            data-reveal=""
            style={{ '--d': '90ms' } as React.CSSProperties}
          >
            <div className="absolute -top-3.5 left-1/2 -translate-x-1/2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#7c3aed] via-[#9333ea] to-[#6366f1] px-4 py-1 font-mono text-[11px] font-extrabold uppercase tracking-wider text-white shadow-[0_6px_24px_rgba(124,58,237,0.65)]">
                ★ {isVi ? 'Phổ biến nhất' : 'Most Popular'}
              </span>
            </div>

            <div className="pt-2">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-bold uppercase tracking-wider text-accent">
                  {isVi ? 'Tự động hóa & IB' : 'Algo & VIP Execution'}
                </span>
                <span className="rounded-full border border-emerald-400/40 bg-emerald-400/15 px-3 py-0.5 font-mono text-xs font-bold text-emerald-400">
                  VIP VIA IB
                </span>
              </div>
              <h3 className="mt-4 font-display text-2xl font-extrabold text-white">
                {isVi ? 'Kho Algo Bot & License VIP' : 'VIP Algo Store & IB Desk'}
              </h3>
              <p className="mt-2 text-sm text-soft">
                {isVi
                  ? 'Trọn bộ MT5 EA, cTrader cBot, bộ Setup Parameter, video hướng dẫn và báo cáo Backtest PDF.'
                  : 'Full access to MT5 EAs, cTrader cBots, Setup Parameter Packs, video walkthroughs & PDF backtests.'}
              </p>
              <ul className="mt-6 space-y-3 border-t border-accent/20 pt-6 text-sm text-strong">
                <li className="flex items-center gap-2.5">
                  <span className="text-emerald-400">✓</span>
                  {isVi ? 'Dùng thử 14 ngày miễn phí mọi Bot' : 'Free 14-day trial on all Algo Bots'}
                </li>
                <li className="flex items-center gap-2.5">
                  <span className="text-emerald-400">✓</span>
                  {isVi ? 'Miễn phí VIP trọn đời khi giao dịch qua IB' : 'Free VIP license via IC Markets / FxPro IB'}
                </li>
                <li className="flex items-center gap-2.5">
                  <span className="text-emerald-400">✓</span>
                  {isVi ? 'Bộ Setup Parameter & Video cài đặt MT5' : 'Setup Parameter Packs & MT5 Video Guides'}
                </li>
                <li className="flex items-center gap-2.5">
                  <span className="text-emerald-400">✓</span>
                  {isVi ? 'Bảo mật bản quyền ECDSA P-256 (Sandbox-safe)' : 'ECDSA P-256 License Guard (Sandbox-safe)'}
                </li>
              </ul>
            </div>

            <div className="mt-8 grid gap-2.5">
              <Link to={lp('/algo-bots')} className="btn btn-primary w-full">
                {isVi ? 'Mở Kho Algo & Bots →' : 'Explore Algo Store →'}
              </Link>
              <Link
                to={lp('/ib-partners')}
                className="text-center font-mono text-xs font-semibold text-emerald-400 hover:underline"
              >
                {isVi ? 'Nhận VIP miễn phí qua cổng IB ↗' : 'Unlock Free VIP via IB Hub ↗'}
              </Link>
            </div>
          </div>

          {/* Tier 3: Macro Terminal */}
          <div
            className="glass glass-hover flex flex-col justify-between p-7"
            data-reveal=""
            style={{ '--d': '160ms' } as React.CSSProperties}
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-bold uppercase tracking-wider text-muted">
                  {isVi ? 'Vĩ mô định lượng' : 'Macro Intelligence'}
                </span>
                <span className="rounded-full border border-sky-400/35 bg-sky-400/10 px-3 py-0.5 font-mono text-xs font-bold text-sky-300">
                  LIVE 2026
                </span>
              </div>
              <h3 className="mt-4 font-display text-2xl font-extrabold text-strong">
                Macro Rate Spread Terminal
              </h3>
              <p className="mt-2 text-sm text-muted">
                {isVi
                  ? 'Mô phỏng Fair Value & Z-Score theo lợi suất trái phiếu 2Y, TIPS và DXY theo thời gian thực.'
                  : 'Real-time Fair Value & Mispricing Z-Score engine powered by 2Y sovereign yields, TIPS & DXY.'}
              </p>
              <ul className="mt-6 space-y-3 border-t border-line pt-6 text-sm text-soft">
                <li className="flex items-center gap-2.5">
                  <span className="text-emerald-400">✓</span>
                  {isVi ? 'Dữ liệu live Twelve Data (GBP, EUR, XAU)' : 'Live Twelve Data feed (GBP, EUR, XAU)'}
                </li>
                <li className="flex items-center gap-2.5">
                  <span className="text-emerald-400">✓</span>
                  {isVi ? 'Quy tắc lọc nhiễu <5 bps = WAIT rõ ràng' : 'Strict <5 bps = WAIT no-noise discipline'}
                </li>
                <li className="flex items-center gap-2.5">
                  <span className="text-emerald-400">✓</span>
                  {isVi ? 'Xuất dữ liệu CSV tích hợp trực tiếp cTrader' : 'One-click CSV export for cTrader bots'}
                </li>
              </ul>
            </div>
            <Link to={lp('/macro-terminal')} className="btn btn-ghost mt-8 w-full">
              {isVi ? 'Mở Macro Terminal' : 'Launch Macro Terminal'}
            </Link>
          </div>
        </div>
      </section>

      {/* 5. OFFICIAL TRADER & IB SPOTLIGHT (IC MARKETS & FXPRO) */}
      <section className="mx-auto mt-24 max-w-[1240px] px-5 sm:mt-28 sm:px-8">
        <div className="glass relative overflow-hidden p-6 sm:p-9" style={{ borderRadius: 28 }} data-reveal="">
          <div className="flex flex-col justify-between gap-4 border-b border-line pb-5 lg:flex-row lg:items-end">
            <div>
              <span className="inline-flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-wider text-[#4ade80]">
                <span className="h-2 w-2 rounded-full bg-[#22c55e] shadow-[0_0_8px_#22c55e]" />
                {t.home.partnerSectionTag}
              </span>
              <h2 className="text-grad tight mt-2 text-2xl font-extrabold sm:text-3xl">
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
                className="flex flex-col justify-between gap-4 rounded-2xl border border-accent/15 bg-bg/65 p-5 transition hover:border-accent/40"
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
                        <span className="rounded-full border border-emerald-400/30 bg-emerald-400/15 px-2 py-0.5 font-mono text-[11px] font-bold text-emerald-400">
                          IB
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs text-muted">
                        ★ {partner.tpScore?.toFixed(1)} Trustpilot · Spread {partner.spreadFrom} ·{' '}
                        {partner.licenses.slice(0, 2).join(', ')}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="grid gap-2.5 sm:grid-cols-2">
                  <a
                    href={partner.traderRefUrl}
                    target="_blank"
                    rel="sponsored nofollow noopener noreferrer"
                    className="btn btn-primary flex items-center justify-center gap-1.5 !py-2.5 !text-xs"
                  >
                    <span>🔹 {t.home.openTraderBtn}</span>
                    <span>↗</span>
                  </a>
                  <a
                    href={partner.ibRefUrl}
                    target="_blank"
                    rel="sponsored nofollow noopener noreferrer"
                    className="inline-flex items-center justify-center gap-1.5 rounded-full border border-emerald-400/45 bg-emerald-400/12 px-4 py-2.5 font-display text-xs font-bold text-emerald-400 transition hover:bg-emerald-400/22"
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

      {/* 6. DATA-DRIVEN BROKER RANKING PREVIEW */}
      <section className="mx-auto mt-24 max-w-[1240px] px-5 sm:mt-32 sm:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-[1fr_1.25fr] lg:gap-16">
          <div data-reveal="">
            <p className="inline-flex items-center gap-2 text-[0.8rem] font-semibold text-accent">
              <span className="h-1.5 w-1.5 rounded-full bg-accent shadow-[0_0_10px_#a78bfa]" />
              {t.home.rankingSectionTag}
            </p>
            <h2 className="text-grad tight mt-3 text-[min(2.1rem,8vw)] font-extrabold leading-[1.08] sm:text-[min(2.8rem,6.5vw)]">
              {t.home.rankingSectionTitle1}{' '}
              <span className="text-aurora">{t.home.rankingSectionTitle2}</span>
            </h2>
            <p className="mt-5 max-w-md leading-relaxed text-muted">{t.home.rankingSectionDesc}</p>
            <Link to={lp('/brokers')} className="btn btn-primary mt-8">
              {t.nav.viewFullRanking}
            </Link>
          </div>

          <div
            className="glass overflow-hidden p-2.5"
            data-reveal=""
            style={{ '--d': '100ms' } as React.CSSProperties}
          >
            {topBrokers.map((b, i) => (
              <Link
                key={b.id}
                to={`/${b.slug}`}
                className="group grid grid-cols-[2rem_2.75rem_1fr_auto] items-center gap-4 rounded-2xl px-4 py-3.5 transition-colors hover:bg-brand/10 sm:grid-cols-[2rem_2.75rem_1fr_8rem_auto]"
              >
                <span className="num font-mono text-sm font-bold text-faint">0{i + 1}</span>
                <BrokerBadge
                  name={b.name}
                  shortCode={b.shortCode}
                  bg={b.brandBg}
                  fg={b.brandFg}
                  size={44}
                  radius={11}
                />
                <span className="truncate font-display font-semibold text-strong transition-colors group-hover:text-accent">
                  {b.name}
                </span>
                <span
                  className="hidden h-1.5 overflow-hidden rounded-full bg-tint/[0.08] sm:block"
                  aria-hidden="true"
                >
                  <span
                    className="block h-full rounded-full bg-gradient-to-r from-[#7c3aed] to-[#a78bfa]"
                    style={{ width: `${Math.round((b.overallScore / 5) * 100)}%` }}
                  />
                </span>
                <span className="text-num font-display text-xl font-bold">{b.overallScore.toFixed(1)}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 7. LATEST RESEARCH & GUIDES */}
      <section className="mx-auto mt-24 max-w-[1240px] px-5 sm:mt-32 sm:px-8">
        <div
          className="mb-10 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between"
          data-reveal=""
        >
          <div>
            <p className="inline-flex items-center gap-2 text-[0.8rem] font-semibold text-accent">
              <span className="h-1.5 w-1.5 rounded-full bg-accent shadow-[0_0_10px_#a78bfa]" />
              {isVi ? 'Blog' : 'Research'}
            </p>
            <h2 className="text-grad tight mt-3 text-[min(2.1rem,8vw)] font-extrabold leading-[1.08] sm:text-[min(2.8rem,6.5vw)]">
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
                  <h3 className="mt-2.5 line-clamp-3 text-[1.12rem] font-semibold leading-[1.4] text-strong transition-colors group-hover:text-accent">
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

      {/* 8. 4-QUADRANT CATEGORY SHOWCASE */}
      <section className="mx-auto mt-24 max-w-[1240px] px-5 sm:mt-32 sm:px-8">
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
                  className="shrink-0 text-sm text-muted transition-colors hover:text-accent"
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
                      <h3 className="mt-0.5 line-clamp-2 text-[0.98rem] font-semibold leading-snug text-strong transition-colors group-hover:text-accent">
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

      {/* 9. ESSENTIAL TRADING LIBRARY */}
      <section className="mx-auto mt-24 max-w-[1240px] px-5 sm:mt-32 sm:px-8">
        <div
          className="mb-10 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between"
          data-reveal=""
        >
          <div>
            <p className="inline-flex items-center gap-2 text-[0.8rem] font-semibold text-accent">
              <span className="h-1.5 w-1.5 rounded-full bg-accent shadow-[0_0_10px_#a78bfa]" />
              {t.nav.books}
            </p>
            <h2 className="text-grad tight mt-3 text-[min(2.1rem,8vw)] font-extrabold leading-[1.08] sm:text-[min(2.8rem,6.5vw)]">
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
              to={`/books#${book.id}`}
              className="group"
              data-reveal=""
              style={{ '--d': `${idx * 60}ms` } as React.CSSProperties}
            >
              <div className="relative transition-transform duration-500 [transform:perspective(900px)_rotateY(0deg)] group-hover:-translate-y-2 group-hover:[transform:perspective(900px)_rotateY(-8deg)]">
                <div className="relative aspect-[2/3] overflow-hidden rounded-xl border border-accent/20 bg-card-2 shadow-[0_24px_50px_-18px_rgb(0_0_0/0.85)]">
                  <BookCoverArt book={book} />
                </div>
                <div className="pointer-events-none absolute -inset-4 -z-10 rounded-3xl bg-gradient-to-br from-brand/0 to-royal/0 opacity-0 blur-2xl transition-opacity duration-500 group-hover:from-brand/35 group-hover:to-royal/30 group-hover:opacity-100" />
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 10. FORTRADERS-STYLE COSMIC VIOLET CTA BANNER */}
      <section className="mx-auto mt-24 max-w-[1240px] px-5 sm:mt-32 sm:px-8">
        <div
          className="ft-card-featured relative overflow-hidden px-6 py-16 text-center sm:px-16 sm:py-24"
          style={{ borderRadius: 32 }}
          data-reveal=""
        >
          <div className="ft-hero-dome absolute inset-0" />
          <div className="grid-bg" />
          <div className="relative">
            <span className="inline-flex items-center gap-2 rounded-full border border-accent/35 bg-brand/20 px-4 py-1 font-mono text-xs font-bold uppercase tracking-wider text-accent">
              TAKEPROFIT GLOBAL COMMUNITY
            </span>
            <h2 className="text-grad tight mx-auto mt-5 max-w-3xl text-[min(2.3rem,8.2vw)] font-extrabold leading-[1.05] sm:text-6xl">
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
            <p className="mx-auto mt-5 max-w-xl leading-relaxed text-soft sm:text-lg">
              {isVi
                ? 'Nơi cộng đồng trader chia sẻ góc nhìn vĩ mô lãi suất, công cụ MT5/cTrader Algo và kinh nghiệm thực chiến mỗi ngày.'
                : 'Join traders worldwide sharing sovereign rate-spread setups, automated MT5 & cTrader strategies, and verified broker insights.'}
            </p>
            <div className="mt-9 flex flex-wrap justify-center gap-3">
              <a
                href={SITE_FB_GROUP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-primary !px-7 !py-3.5"
              >
                {isVi ? 'Tham gia Group Facebook ↗' : 'Join Facebook Group ↗'}
              </a>
              <a
                href={SITE_TG_CHANNEL_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-ghost !border-sky-400/40 !bg-sky-400/10 !px-6 !py-3.5 !text-sky-300 hover:!bg-sky-400/20"
              >
                {isVi ? 'Kênh Telegram TAKEPROFIT ↗' : 'Join Telegram Channel ↗'}
              </a>
              <Link to={lp('/about')} className="btn btn-ghost !px-6 !py-3.5">
                {isVi ? 'Về TAKEPROFIT' : 'About TAKEPROFIT'}
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};
