import React, { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { type Article } from '../data/articles';
import { type Broker } from '../data/brokers';
import { useCmsArticles, useCmsBrokers } from '../data/cmsStore';
import { FOREX_101_CHAPTERS } from '../data/course';
import { ArticleVisual, BrokerBadge, DaoTraderCard } from '../components/Visuals';
import { buildCanonicalUrl } from '../config/site';
import { useI18n } from '../i18n/I18nContext';

const COURSE_STORAGE_KEY = 'sinvest-forex101-done';

export const DetailPage: React.FC<{ brokerAliasId?: string }> = ({ brokerAliasId }) => {
  const { t, lp } = useI18n();
  const allArticles = useCmsArticles();
  const allBrokers = useCmsBrokers();
  const { slug = '' } = useParams<{ slug: string }>();
  const cleanSlug = slug.replace(/\/+$/, '');

  const [progress, setProgress] = useState(0);
  const [activeToc, setActiveToc] = useState<string>('');
  const [shareOpen, setShareOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [doneSlugs, setDoneSlugs] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(COURSE_STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  // Check if route matches a Broker
  const broker: Broker | undefined = useMemo(() => {
    if (brokerAliasId) {
      return allBrokers.find((b) => b.id === brokerAliasId);
    }
    return allBrokers.find(
      (b) => b.slug === cleanSlug || `danh-gia-san-${b.id}` === cleanSlug || b.id === cleanSlug
    );
  }, [allBrokers, brokerAliasId, cleanSlug]);

  // Check if route belongs to Forex 101 Course
  const courseLessonInfo = useMemo(() => {
    const flat = FOREX_101_CHAPTERS.flatMap((ch) =>
      ch.lessons.map((l) => ({ chapter: ch, lesson: l }))
    );
    const idx = flat.findIndex((item) => item.lesson.slug === cleanSlug);
    if (idx === -1) return null;
    return {
      current: flat[idx],
      prev: idx > 0 ? flat[idx - 1].lesson : null,
      next: idx < flat.length - 1 && !flat[idx + 1].lesson.comingSoon ? flat[idx + 1].lesson : null,
    };
  }, [cleanSlug]);

  // Resolve Article (or synthesize rich course lesson article if slug is a course lesson)
  const article: Article | undefined = useMemo(() => {
    if (broker) return undefined;
    const found = allArticles.find((a) => a.slug === cleanSlug);
    if (found) return found;

    if (courseLessonInfo) {
      const { chapter, lesson } = courseLessonInfo.current;
      return {
        slug: lesson.slug,
        title: `${lesson.title} — Lesson ${lesson.number} (Forex 101)`,
        excerpt: `Lesson ${lesson.number} of Chapter ${chapter.number}: "${chapter.title}" in the free Forex 101 foundational curriculum on TAKEPROFIT (takeprofit.cloud).`,
        categorySlug: 'forex-101-course',
        categoryName: 'Forex 101 Course',
        date: 'Dec 7, 2026',
        readMinutes: lesson.readMinutes,
        author: 'TAKEPROFIT',
        authorRole: 'Forex 101 Curriculum',
        sourcesCount: 4,
        visualType: 'backtest',
        sections: [
          {
            id: '1-khai-niem-cot-loi',
            number: '01',
            heading: `1. What "${lesson.title}" Really Means in Live Trading`,
            paragraphs: [
              `In Chapter ${chapter.number} (${chapter.title}), the goal is not memorizing textbook definitions — it is being able to calculate and control the direct impact of this concept on your account equity before you ever click Buy or Sell.`,
              'Many beginners skip these foundations and jump straight to hunting indicator signals, which leads to oversized lots, misunderstood margin requirements, and Stop Losses triggered by spread widening.',
            ],
          },
          {
            id: '2-vi-du-con-so-cu-the',
            number: '02',
            heading: '2. Worked Example on a $1,000 Account',
            paragraphs: [
              'Assume you are practicing on a Demo or Standard account with a $1,000 balance and strictly cap risk at 1% (= $10) per trade idea:',
            ],
            bullets: [
              'Always define your structural Stop Loss on the chart first and measure the distance in pips.',
              'Divide your fixed dollar risk ($10) by the Stop Loss distance in pips to derive the correct lot size.',
              'Calculate the all-in cost of the trade = Spread + Commission + Swap (if held through the daily rollover).',
            ],
          },
          {
            id: '3-bai-tap-thuc-hanh',
            number: '03',
            heading: '3. Practice Checklist Before the Next Lesson',
            paragraphs: [
              'Open MT5, cTrader, or WebTrader on a Demo account, execute the concept yourself, and log the result in your trading journal. Once finished, click "Mark as completed" below to save your Forex 101 progress.',
            ],
            callout: {
              title: 'TAKEPROFIT Capital Preservation Rule',
              text: 'Never increase position size because a trade "feels like a sure win". Every trade carries the same probability of loss, so your percentage risk must stay fixed.',
            },
          },
        ],
      };
    }

    return undefined;
  }, [allArticles, broker, cleanSlug, courseLessonInfo]);

  // Reading scroll progress & TOC scroll-spy
  useEffect(() => {
    const onScroll = () => {
      const el = document.getElementById('article-body');
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const total = Math.max(1, rect.height - window.innerHeight * 0.55);
      const pct = Math.min(1, Math.max(0, -rect.top / total));
      setProgress(pct);

      const headings = Array.from(el.querySelectorAll('h2[id]')) as HTMLElement[];
      let current = headings[0]?.id ?? '';
      for (const h of headings) {
        if (h.getBoundingClientRect().top <= 135) {
          current = h.id;
        }
      }
      if (current) setActiveToc(current);
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [cleanSlug]);

  const toggleCourseDone = (lessonSlug: string) => {
    setDoneSlugs((prev) => {
      const next = prev.includes(lessonSlug)
        ? prev.filter((s) => s !== lessonSlug)
        : [...prev, lessonSlug];
      try {
        localStorage.setItem(COURSE_STORAGE_KEY, JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  const canonicalShareUrl =
    typeof window !== 'undefined'
      ? buildCanonicalUrl(window.location.pathname)
      : buildCanonicalUrl(`/${cleanSlug}`);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(canonicalShareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  };

  // ==================== CASE A: BROKER REVIEW DETAIL ====================
  if (broker) {
    const brokerRank =
      allBrokers
        .filter((b) => b.status === 'active')
        .sort((a, b) => b.overallScore - a.overallScore)
        .findIndex((b) => b.id === broker.id) + 1;

    const tocItems = [
      { id: '1-tong-quan', num: '01', label: `${broker.name} Overview` },
      { id: '2-giay-phep', num: '02', label: `Is ${broker.name} Safe? Regulation` },
      { id: '3-uu-nhuoc-diem', num: '03', label: 'Real-World Pros & Cons' },
      { id: '4-loai-tai-khoan', num: '04', label: 'Account Types & Costs' },
    ];

    return (
      <div className="relative isolate">
        <div
          className="fixed inset-x-0 top-0 z-[60] h-[2px] origin-left bg-accent transition-transform duration-75"
          style={{ transform: `scaleX(${progress})` }}
        />
        <div className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[48rem] overflow-hidden [mask-image:linear-gradient(to_bottom,#000_45%,transparent)]">
          <div className="aurora aurora-soft" />
        </div>

        <div className="mx-auto max-w-[1240px] px-5 pt-24 sm:px-8 sm:pt-28">
          <div className="grid gap-10 lg:grid-cols-[minmax(0,46rem)_minmax(18rem,1fr)] lg:items-start">
            <div>
              {/* Breadcrumb */}
              <nav aria-label="Breadcrumb" className="text-[0.84rem] text-muted">
                <ol className="flex flex-wrap items-center gap-1.5">
                  <li>
                    <Link to="/" className="hover:text-strong hover:underline">
                      Home
                    </Link>
                  </li>
                  <li className="opacity-60">›</li>
                  <li>
                    <Link to="/san" className="hover:text-strong hover:underline">
                      Broker Rankings
                    </Link>
                  </li>
                  <li className="opacity-60">›</li>
                  <li className="text-soft">{broker.name} Review</li>
                </ol>
              </nav>

              {/* Header */}
              <div className="mt-5 flex items-center gap-4">
                <BrokerBadge
                  name={broker.name}
                  shortCode={broker.shortCode}
                  bg={broker.brandBg}
                  fg={broker.brandFg}
                  size={60}
                  radius={15}
                />
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    {brokerRank > 0 && (
                      <span className="num rounded-full bg-brand/20 px-2.5 py-0.5 text-xs font-bold text-accent">
                        Ranked #{brokerRank} on TAKEPROFIT
                      </span>
                    )}
                    {broker.status === 'warning' && (
                      <span className="rounded-full bg-star/20 px-2.5 py-0.5 text-xs font-semibold text-star">
                        Review Integrity Warning
                      </span>
                    )}
                    {broker.status === 'inactive' && (
                      <span className="rounded-full bg-rose/20 px-2.5 py-0.5 text-xs font-semibold text-rose">
                        No Longer Operating
                      </span>
                    )}
                  </div>
                  <h1 className="mt-1.5 font-display text-2xl font-bold text-strong sm:text-4xl">
                    {broker.name} Review 2026: Regulation, Spreads, Accounts & Verified Trader Ratings
                  </h1>
                </div>
              </div>

              {/* Score Summary Glass Box */}
              <div className="glass mt-7 grid gap-4 p-5 sm:grid-cols-3">
                <div className="rounded-2xl border border-line bg-tint/[0.02] p-4">
                  <p className="text-xs text-muted">TAKEPROFIT Overall Score</p>
                  <p className="num mt-1 font-display text-3xl font-bold text-accent">
                    {broker.overallScore.toFixed(1)}
                    <span className="text-sm font-normal text-faint"> / 5.0</span>
                  </p>
                  <p className="mt-1 text-xs text-faint">Average of 2 independent sources</p>
                </div>

                <a
                  href={broker.tpUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-2xl border border-line bg-tint/[0.02] p-4 transition-colors hover:border-tint/25"
                >
                  <p className="text-xs text-muted">★ Trustpilot ↗</p>
                  <p className="num mt-1 font-display text-3xl font-bold text-strong">
                    {broker.tpScore?.toFixed(1) ?? '—'}
                  </p>
                  <p className="num mt-1 text-xs text-faint">
                    {broker.tpReviews.toLocaleString('en-US')} reviews
                  </p>
                </a>

                <a
                  href={broker.fpaUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-2xl border border-line bg-tint/[0.02] p-4 transition-colors hover:border-tint/25"
                >
                  <p className="text-xs text-muted">🛡 Forex Peace Army ↗</p>
                  <p className="num mt-1 font-display text-3xl font-bold text-strong">
                    {broker.fpaScore?.toFixed(1) ?? '—'}
                  </p>
                  <p className="num mt-1 text-xs text-faint">
                    {broker.fpaReviews.toLocaleString('en-US')} reviews
                  </p>
                </a>
              </div>

              {/* Official Trader & IB Registration Box (IC Markets & FxPro) */}
              {(broker.traderRefUrl || broker.ibRefUrl) && (
                <div className="glass mt-6 space-y-4 border border-[#00e676]/35 bg-[#00e676]/[0.04] p-5 sm:p-6">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="font-mono text-xs font-bold tracking-wider text-[#00e676] uppercase">
                        ★ {t.ib.badge} ({broker.name})
                      </span>
                      <p className="mt-0.5 text-xs text-soft">
                        {t.nav.ibMenuDesc}
                      </p>
                    </div>
                    <Link
                      to={lp('/ib-partners')}
                      className="text-xs font-semibold text-accent hover:underline"
                    >
                      {t.home.viewIbHubBtn} →
                    </Link>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    {broker.traderRefUrl && (
                      <a
                        href={broker.traderRefUrl}
                        target="_blank"
                        rel="sponsored nofollow noopener noreferrer"
                        className="btn btn-primary flex items-center justify-center gap-2 !py-3 !text-sm"
                      >
                        <span>🔹 {t.ib.openTraderCta}</span>
                        <span>↗</span>
                      </a>
                    )}
                    {broker.ibRefUrl && (
                      <a
                        href={broker.ibRefUrl}
                        target="_blank"
                        rel="sponsored nofollow noopener noreferrer"
                        className="inline-flex items-center justify-center gap-2 rounded-full border border-[#00e676]/50 bg-[#00e676]/20 px-5 py-3 font-display text-sm font-bold text-[#00e676] transition hover:bg-[#00e676]/30"
                      >
                        <span>🤝 {t.ib.registerIbCta}</span>
                        <span>↗</span>
                      </a>
                    )}
                  </div>
                </div>
              )}

              {/* Prose Body */}
              <div id="article-body" className="rp-prose mt-8">
                <p>{broker.summary}</p>

                <h2 id="1-tong-quan">1. {broker.name} Key Specifications</h2>
                <table>
                  <thead>
                    <tr>
                      <th>Criteria</th>
                      <th>Details</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td>Founded</td>
                      <td>{broker.founded}</td>
                    </tr>
                    <tr>
                      <td>Headquarters</td>
                      <td>{broker.headquarters}</td>
                    </tr>
                    <tr>
                      <td>Regulation</td>
                      <td>{broker.licenses.join(' · ')}</td>
                    </tr>
                    <tr>
                      <td>Minimum Deposit</td>
                      <td>{broker.minDeposit}</td>
                    </tr>
                    <tr>
                      <td>Maximum Leverage</td>
                      <td>{broker.maxLeverage}</td>
                    </tr>
                    <tr>
                      <td>Spreads From</td>
                      <td>{broker.spreadFrom}</td>
                    </tr>
                    <tr>
                      <td>Platforms</td>
                      <td>{broker.platforms.join(', ')}</td>
                    </tr>
                  </tbody>
                </table>

                <h2 id="2-giay-phep">2. Is {broker.name} Safe? Regulatory Licenses</h2>
                <p>
                  When auditing any brokerage, TAKEPROFIT verifies Tier-1 regulatory authorization and segregated client fund custody first. Founded in <strong>{broker.founded}</strong>, <strong>{broker.name}</strong> currently operates under: <strong>{broker.licenses.join(', ')}</strong>.
                </p>
                {broker.warningNote && (
                  <blockquote>
                    <strong>Important Notice:</strong> {broker.warningNote}
                  </blockquote>
                )}

                <h2 id="3-uu-nhuoc-diem">3. Real-World Pros & Cons</h2>
                <div className="not-prose my-6 grid gap-4 sm:grid-cols-2">
                  <div className="rounded-2xl border border-success/25 bg-success/[0.04] p-5">
                    <p className="font-display font-semibold text-success">✓ Key Strengths</p>
                    <ul className="mt-3 space-y-2 text-sm text-soft">
                      {broker.pros.map((p) => (
                        <li key={p} className="flex gap-2">
                          <span className="text-success">•</span>
                          <span>{p}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="rounded-2xl border border-rose/25 bg-rose/[0.04] p-5">
                    <p className="font-display font-semibold text-rose">✕ Limitations to Consider</p>
                    <ul className="mt-3 space-y-2 text-sm text-soft">
                      {broker.cons.map((c) => (
                        <li key={c} className="flex gap-2">
                          <span className="text-rose">•</span>
                          <span>{c}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {broker.accountTypes.length > 0 && (
                  <>
                    <h2 id="4-loai-tai-khoan">4. {broker.name} Trading Account Types</h2>
                    <table>
                      <thead>
                        <tr>
                          <th>Account</th>
                          <th>Min. Deposit</th>
                          <th>Spread</th>
                          <th>Commission</th>
                          <th>Best For</th>
                        </tr>
                      </thead>
                      <tbody>
                        {broker.accountTypes.map((acc) => (
                          <tr key={acc.name}>
                            <td>
                              <strong>{acc.name}</strong>
                            </td>
                            <td>{acc.minDeposit}</td>
                            <td>{acc.spread}</td>
                            <td>{acc.commission}</td>
                            <td>{acc.bestFor}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </>
                )}
              </div>

              <div className="mt-10 flex flex-wrap gap-3 border-t border-line pt-7">
                <Link to="/san" className="btn btn-ghost !py-2.5 !text-sm">
                  ← Back to Broker Rankings
                </Link>
              </div>
            </div>

            {/* Right Sticky Sidebar */}
            <aside className="sticky top-24 hidden space-y-5 lg:block">
              <nav className="glass p-5" aria-label="Contents">
                <div className="flex items-baseline justify-between">
                  <p className="font-display text-sm font-semibold text-strong">Contents</p>
                  <span className="num text-xs text-muted">{Math.round(progress * 100)}%</span>
                </div>
                <div className="mt-2.5 h-[3px] overflow-hidden rounded-full bg-line">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-brand to-accent"
                    style={{ width: `${Math.round(progress * 100)}%` }}
                  />
                </div>
                <ol className="mt-3 space-y-1 text-sm">
                  {tocItems.map((t) => (
                    <li key={t.id}>
                      <a
                        href={`#${t.id}`}
                        className={`flex gap-2.5 rounded-xl px-3 py-2 leading-snug transition-colors ${
                          activeToc === t.id
                            ? 'bg-brand/15 font-medium text-strong'
                            : 'text-muted hover:bg-hover hover:text-strong'
                        }`}
                      >
                        <span className="num text-xs text-accent">{t.num}</span>
                        <span>{t.label}</span>
                      </a>
                    </li>
                  ))}
                </ol>
              </nav>

              {(broker.traderRefUrl || broker.ibRefUrl) && (
                <div className="glass space-y-2.5 border border-[#00e676]/30 p-4">
                  <p className="font-mono text-[11px] font-bold text-[#00e676] uppercase">
                    {broker.name} · Official IB
                  </p>
                  {broker.traderRefUrl && (
                    <a
                      href={broker.traderRefUrl}
                      target="_blank"
                      rel="sponsored nofollow noopener noreferrer"
                      className="btn btn-primary flex w-full items-center justify-center gap-1.5 !py-2.5 !text-xs"
                    >
                      <span>🔹 {t.home.openTraderBtn}</span>
                      <span>↗</span>
                    </a>
                  )}
                  {broker.ibRefUrl && (
                    <a
                      href={broker.ibRefUrl}
                      target="_blank"
                      rel="sponsored nofollow noopener noreferrer"
                      className="inline-flex w-full items-center justify-center gap-1.5 rounded-full border border-[#00e676]/45 bg-[#00e676]/15 px-4 py-2.5 font-display text-xs font-bold text-[#00e676] transition hover:bg-[#00e676]/25"
                    >
                      <span>🤝 {t.home.registerIbBtn}</span>
                      <span>↗</span>
                    </a>
                  )}
                </div>
              )}

              <DaoTraderCard compact />
            </aside>
          </div>
        </div>
      </div>
    );
  }

  // ==================== CASE B: 404 FALLBACK ====================
  if (!article) {
    return (
      <div className="mx-auto max-w-xl px-5 pb-20 pt-40 text-center">
        <p className="text-num font-display text-7xl font-bold">404</p>
        <h1 className="mt-4 font-display text-2xl font-bold text-strong">
          Page Not Found
        </h1>
        <p className="mt-2 text-muted">
          This article may have moved to a new category or the URL is incorrect.
        </p>
        <div className="mt-8 flex justify-center gap-3">
          <Link to="/" className="btn btn-primary">
            Back to Home
          </Link>
          <Link to="/tim-kiem" className="btn btn-ghost">
            Search Articles
          </Link>
        </div>
      </div>
    );
  }

  // ==================== CASE C: ARTICLE / COURSE LESSON DETAIL ====================
  const isLessonDone = doneSlugs.includes(article.slug);
  const relatedArticles = allArticles.filter(
    (a) => a.slug !== article.slug && (a.categorySlug === article.categorySlug || a.visualType === article.visualType)
  ).slice(0, 3);

  return (
    <div className="relative isolate">
      {/* Top Reading Progress Bar */}
      <div
        id="rp-progress"
        className="fixed inset-x-0 top-0 z-[60] h-[2px] origin-left bg-accent transition-transform duration-75"
        style={{ transform: `scaleX(${progress})` }}
        aria-hidden="true"
      />

      <div
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[56rem] overflow-hidden [mask-image:linear-gradient(to_bottom,#000_45%,transparent)]"
        aria-hidden="true"
      >
        <div className="aurora aurora-soft" />
      </div>

      <article className="mx-auto max-w-[1240px] px-5 pt-24 sm:px-8 sm:pt-28">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,45rem)_minmax(18rem,1fr)] lg:items-start">
          {/* Main Column */}
          <div className="min-w-0">
            {/* Breadcrumb */}
            <nav aria-label="Breadcrumb" className="text-[0.84rem] text-muted">
              <ol className="flex flex-wrap items-center gap-1.5">
                <li>
                  <Link to="/" className="transition-colors hover:text-strong hover:underline">
                    Home
                  </Link>
                </li>
                <li className="opacity-60">›</li>
                <li>
                  <Link
                    to={
                      courseLessonInfo
                        ? '/course'
                        : `/category/${article.categorySlug}`
                    }
                    className="transition-colors hover:text-strong hover:underline"
                  >
                    {courseLessonInfo ? 'Forex 101 Course' : article.categoryName}
                  </Link>
                </li>
                <li className="opacity-60">›</li>
                <li className="truncate max-w-[18rem] text-soft">{article.title}</li>
              </ol>
            </nav>

            {/* Course Context Pill if part of Forex 101 */}
            {courseLessonInfo && (
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-accent/25 bg-brand/10 px-4 py-2.5 text-xs">
                <span className="text-soft">
                  <b className="text-accent">
                    Forex 101 · Chapter {courseLessonInfo.current.chapter.number}
                  </b>{' '}
                  — Lesson {courseLessonInfo.current.lesson.number}/39
                </span>
                <Link to="/khoa-hoc/forex-101" className="font-semibold text-accent hover:underline">
                  View full syllabus →
                </Link>
              </div>
            )}

            <h1 className="mt-5 font-display text-[1.875rem] font-bold leading-[1.18] text-strong sm:text-[2.3rem] lg:text-[2.5rem]">
              {article.title}
            </h1>

            {/* Author, Date, Sources & Share Button */}
            <div className="mt-6 flex items-center justify-between gap-3 text-[0.875rem]">
              <div className="flex min-w-0 items-center gap-3">
                <Link
                  to={lp('/about')}
                  className="h-10 w-10 shrink-0 overflow-hidden rounded-full bg-white ring-1 ring-accent/40"
                >
                  <img
                    src="/founder-avatar.jpg"
                    alt={article.author}
                    width={40}
                    height={40}
                    className="h-full w-full object-cover object-top"
                  />
                </Link>
                <div className="min-w-0 leading-snug">
                  <Link
                    to={lp('/about')}
                    className="block font-medium text-strong transition-colors hover:text-accent"
                  >
                    {article.author}
                  </Link>
                  <p className="num mt-0.5 flex flex-wrap items-center gap-1.5 text-[0.8125rem] text-muted">
                    <span>{article.date}</span>
                    <span>·</span>
                    <span>{article.readMinutes} min read</span>
                    <span>·</span>
                    <span className="inline-flex items-center gap-1 text-soft">
                      <span className="text-success">✓</span> {article.sourcesCount} sources
                    </span>
                  </p>
                </div>
              </div>

              {/* Share Menu */}
              <div className="relative shrink-0">
                <button
                  type="button"
                  onClick={() => setShareOpen((v) => !v)}
                  className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-full bg-brand/15 px-4 font-display text-sm font-semibold text-accent transition-colors hover:bg-brand/25"
                >
                  <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M12 15V3m0 0L7.5 7.5M12 3l4.5 4.5M5.25 12v6.75A2.25 2.25 0 0 0 7.5 21h9a2.25 2.25 0 0 0 2.25-2.25V12"
                    />
                  </svg>
                  <span className="max-sm:hidden">Share</span>
                </button>

                {shareOpen && (
                  <div className="menu-panel absolute right-0 top-full z-40 mt-2 w-56 p-1.5">
                    <button
                      type="button"
                      onClick={handleCopyLink}
                      className="flex w-full cursor-pointer items-center justify-between rounded-xl px-3 py-2.5 text-left font-display text-sm font-medium text-strong hover:bg-hover"
                    >
                      <span>{copied ? '✓ Link copied!' : '🔗 Copy link'}</span>
                    </button>
                    <a
                      href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(
                        canonicalShareUrl
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => setShareOpen(false)}
                      className="flex items-center rounded-xl px-3 py-2.5 font-display text-sm font-medium text-strong hover:bg-hover"
                    >
                      📘 Share on Facebook
                    </a>
                    <a
                      href={`https://t.me/share/url?url=${encodeURIComponent(
                        canonicalShareUrl
                      )}&text=${encodeURIComponent(article.title)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => setShareOpen(false)}
                      className="flex items-center rounded-xl px-3 py-2.5 font-display text-sm font-medium text-strong hover:bg-hover"
                    >
                      ✈️ Share on Telegram
                    </a>
                  </div>
                )}
              </div>
            </div>

            {/* Mobile Inline TOC */}
            <details className="glass my-6 p-4 lg:hidden">
              <summary className="flex cursor-pointer list-none items-center justify-between font-display font-semibold text-strong">
                <span>☰ Contents ({article.sections.length} sections)</span>
                <span className="text-muted">⌄</span>
              </summary>
              <ol className="mt-3 space-y-1 border-t border-line pt-3 text-sm">
                {article.sections.map((sec, i) => (
                  <li key={sec.id}>
                    <a
                      href={`#${sec.id}`}
                      className="flex gap-2.5 rounded-xl px-2.5 py-2 text-soft hover:bg-hover hover:text-strong"
                    >
                      <span className="num text-muted">0{i + 1}</span>
                      <span>{sec.heading}</span>
                    </a>
                  </li>
                ))}
              </ol>
            </details>

            {/* Hero Visual Banner */}
            <div className="my-8 aspect-[16/10] overflow-hidden rounded-[20px] border border-line bg-card-2">
              <ArticleVisual type={article.visualType} />
            </div>

            {/* Optional Featured Partner / Platform CTA Card */}
            {article.ctaCard && (
              <div className="ft-card-featured my-7 p-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-wider text-accent">
                    <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400 shadow-[0_0_8px_#4ade80]" />
                    {article.ctaCard.badge}
                  </span>
                  {article.ctaCard.sponsored && (
                    <span className="rounded-full border border-white/15 bg-white/[0.06] px-2.5 py-0.5 font-mono text-[10px] font-semibold text-soft">
                      Partner Link
                    </span>
                  )}
                </div>
                <h2 className="mt-3 font-display text-xl font-extrabold text-white sm:text-2xl">
                  {article.ctaCard.title}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-soft">{article.ctaCard.description}</p>
                <div className="mt-5 flex flex-wrap gap-3">
                  <a
                    href={article.ctaCard.primaryUrl}
                    target="_blank"
                    rel="sponsored nofollow noopener noreferrer"
                    className="btn btn-primary !py-3 !text-sm"
                  >
                    {article.ctaCard.primaryLabel}
                  </a>
                  {article.ctaCard.secondaryLabel && article.ctaCard.secondaryExternalUrl && (
                    <a
                      href={article.ctaCard.secondaryExternalUrl}
                      target="_blank"
                      rel="sponsored nofollow noopener noreferrer"
                      className="inline-flex items-center justify-center gap-2 rounded-full border border-emerald-400/45 bg-emerald-400/15 px-5 py-3 font-display text-sm font-bold text-emerald-300 transition hover:bg-emerald-400/25"
                    >
                      {article.ctaCard.secondaryLabel}
                    </a>
                  )}
                  {article.ctaCard.secondaryLabel && article.ctaCard.secondaryTo && (
                    <Link to={lp(article.ctaCard.secondaryTo)} className="btn btn-ghost !py-3 !text-sm">
                      {article.ctaCard.secondaryLabel}
                    </Link>
                  )}
                </div>
              </div>
            )}

            {/* Lead Summary */}
            <div id="article-body" className="rp-prose">
              <p className="text-[1.1rem] text-ink">
                <strong>Key Summary:</strong> {article.excerpt}
              </p>

              {article.sections.map((sec) => (
                <section key={sec.id}>
                  <h2 id={sec.id}>{sec.heading}</h2>
                  {sec.paragraphs.map((p, idx) => (
                    <p key={idx}>{p}</p>
                  ))}
                  {sec.bullets && (
                    <ul>
                      {sec.bullets.map((b) => (
                        <li key={b}>{b}</li>
                      ))}
                    </ul>
                  )}
                  {sec.table && (
                    <div className="my-6 overflow-x-auto">
                      <table>
                        <thead>
                          <tr>
                            {sec.table.headers.map((h) => (
                              <th key={h}>{h}</th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {sec.table.rows.map((row, rIdx) => (
                            <tr key={rIdx}>
                              {row.map((cell, cIdx) => (
                                <td key={cIdx}>{cell}</td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                  {sec.callout && (
                    <blockquote>
                      <strong>{sec.callout.title}:</strong> {sec.callout.text}
                    </blockquote>
                  )}
                </section>
              ))}

              {/* Article FAQs */}
              {article.faqs && article.faqs.length > 0 && (
                <section>
                  <h2 id="cau-hoi-thuong-gap">Frequently Asked Questions</h2>
                  <div className="not-prose mt-4 divide-y divide-line rounded-2xl border border-line bg-card px-5">
                    {article.faqs.map((faq) => (
                      <details key={faq.q} className="group py-4">
                        <summary className="flex cursor-pointer list-none items-center justify-between gap-3 font-display font-semibold text-strong">
                          <span>{faq.q}</span>
                          <span className="text-muted transition-transform group-open:rotate-180">⌄</span>
                        </summary>
                        <p className="mt-2.5 text-[0.95rem] leading-relaxed text-soft">{faq.a}</p>
                      </details>
                    ))}
                  </div>
                </section>
              )}

              {/* Verified Sources */}
              {article.sources && article.sources.length > 0 && (
                <section id="nguon">
                  <h2>References ({article.sources.length})</h2>
                  <ul>
                    {article.sources.map((src) => (
                      <li key={src.title}>
                        <a href={src.url} target="_blank" rel="noopener noreferrer">
                          {src.title}
                        </a>{' '}
                        — <span className="text-sm text-muted">{src.org}</span>
                      </li>
                    ))}
                  </ul>
                </section>
              )}
            </div>

            {/* Course Completion Bar if lesson */}
            {courseLessonInfo && (
              <div className="glass mt-10 flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="font-display text-lg font-bold text-strong">
                    {isLessonDone ? '✓ You have completed this lesson' : 'Finished this lesson?'}
                  </p>
                  <p className="text-sm text-muted">
                    Mark it complete to update your Forex 101 progress bar in this browser.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    onClick={() => toggleCourseDone(article.slug)}
                    className={isLessonDone ? 'btn btn-ghost !py-2.5 !text-sm' : 'btn btn-primary !py-2.5 !text-sm'}
                  >
                    {isLessonDone ? 'Unmark' : '✓ Mark as completed'}
                  </button>
                  {courseLessonInfo.next && (
                    <Link
                      to={`/${courseLessonInfo.next.slug}`}
                      className="btn btn-ghost !py-2.5 !text-sm"
                    >
                      Next: Lesson {courseLessonInfo.next.number} →
                    </Link>
                  )}
                </div>
              </div>
            )}

            {/* Related Articles */}
            {relatedArticles.length > 0 && (
              <section className="mt-16 border-t border-line pt-10">
                <h2 className="font-display text-2xl font-bold text-strong">Related Articles</h2>
                <div className="mt-6 grid gap-5 sm:grid-cols-3">
                  {relatedArticles.map((rel) => (
                    <Link
                      key={rel.slug}
                      to={`/${rel.slug}`}
                      className="glass glass-hover group flex flex-col overflow-hidden"
                    >
                      <div className="thumb relative aspect-[16/10] overflow-hidden border-b border-tint/[0.07] bg-card-2">
                        <ArticleVisual type={rel.visualType} />
                      </div>
                      <div className="flex flex-1 flex-col p-4">
                        <p className="tag">{rel.categoryName}</p>
                        <h3 className="mt-1.5 line-clamp-2 font-display text-[0.98rem] font-semibold leading-snug text-strong group-hover:text-accent">
                          {rel.title}
                        </h3>
                        <p className="num mt-auto pt-3 text-xs text-faint">
                          {rel.readMinutes} min read
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              </section>
            )}
          </div>

          {/* Desktop Right Sticky TOC Rail */}
          <aside className="sticky top-24 hidden space-y-5 lg:block">
            <nav className="glass p-5" aria-label="Contents">
              <div className="flex items-baseline justify-between gap-3">
                <p className="font-display text-sm font-semibold text-strong">Contents</p>
                <span className="num text-xs text-muted">
                  {progress > 0.02
                    ? `${Math.round(progress * 100)}%`
                    : `${article.sections.length} sections`}
                </span>
              </div>
              <div className="mt-2.5 h-[3px] overflow-hidden rounded-full bg-line">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-brand to-accent transition-all duration-100"
                  style={{ width: `${Math.round(progress * 100)}%` }}
                />
              </div>

              <ol className="mt-3 space-y-1 text-[0.86rem]">
                {article.sections.map((sec, idx) => (
                  <li key={sec.id}>
                    <a
                      href={`#${sec.id}`}
                      className={`flex gap-2.5 rounded-xl px-3 py-2 leading-snug transition-colors ${
                        activeToc === sec.id
                          ? 'bg-brand/15 font-medium text-strong'
                          : 'text-muted hover:bg-hover hover:text-strong'
                      }`}
                    >
                      <span className="num shrink-0 text-xs text-accent">
                        {sec.number ?? `0${idx + 1}`}
                      </span>
                      <span className="line-clamp-2">{sec.heading.replace(/^\d+\.\s*/, '')}</span>
                    </a>
                  </li>
                ))}
              </ol>
            </nav>

            <DaoTraderCard compact />
          </aside>
        </div>
      </article>
    </div>
  );
};
