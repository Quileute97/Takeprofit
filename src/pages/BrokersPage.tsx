import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { type Broker } from '../data/brokers';
import { useCmsBrokers } from '../data/cmsStore';
import { BrokerBadge } from '../components/Visuals';
import { useI18n } from '../i18n/I18nContext';

export const BrokersPage: React.FC = () => {
  const { locale, t, lp } = useI18n();
  const isVi = locale === 'vi';
  const allBrokers = useCmsBrokers();
  const [sortBy, setSortBy] = useState<'all' | 'tp' | 'fpa'>('all');
  const [query, setQuery] = useState('');
  const [scoreInfoOpen, setScoreInfoOpen] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const icPartner = allBrokers.find((b) => b.id === 'icmarkets') ?? allBrokers[0];
  const fxproPartner = allBrokers.find((b) => b.id === 'fxpro') ?? allBrokers[1];

  const normalize = (str: string) =>
    str
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');

  const activeBrokers = useMemo(() => {
    const q = normalize(query.trim());
    return allBrokers
      .filter((b) => b.status === 'active')
      .filter((b) => {
        if (!q) return true;
        return (
          normalize(b.name).includes(q) ||
          normalize(b.licenses.join(' ')).includes(q) ||
          normalize(b.platforms.join(' ')).includes(q)
        );
      })
      .sort((a, b) => {
        if (sortBy === 'tp') return (b.tpScore ?? 0) - (a.tpScore ?? 0);
        if (sortBy === 'fpa') return (b.fpaScore ?? 0) - (a.fpaScore ?? 0);
        return b.overallScore - a.overallScore;
      });
  }, [allBrokers, query, sortBy]);

  const warningBrokers = allBrokers.filter((b) => b.status === 'warning');
  const inactiveBrokers = allBrokers.filter((b) => b.status === 'inactive');

  const getDisplayScore = (b: Broker) => {
    if (sortBy === 'tp') return b.tpScore ?? 0;
    if (sortBy === 'fpa') return b.fpaScore ?? 0;
    return b.overallScore;
  };

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div
          className="pointer-events-none absolute inset-0 [mask-image:linear-gradient(to_bottom,#000_55%,transparent)]"
          aria-hidden="true"
        >
          <div className="aurora" />
          <div className="grid-bg" />
        </div>

        <div className="relative mx-auto max-w-[1240px] px-5 pb-14 pt-36 text-center sm:px-8 sm:pb-20 sm:pt-44">
          <span
            className="inline-flex items-center gap-2.5 rounded-full border border-tint/[0.12] bg-tint/[0.03] py-1.5 pl-1.5 pr-4 text-[0.82rem] text-soft backdrop-blur"
            data-hero=""
          >
            <b className="rounded-full bg-brand/15 px-2.5 py-0.5 text-[0.75rem] font-semibold text-accent">
              {t.brokersPage.heroBadge}
            </b>
            {t.brokersPage.heroUpdated}
          </span>

          <h1
            className="text-grad tight mx-auto mt-7 max-w-4xl text-[min(2.6rem,9vw)] font-bold leading-[1.1] sm:text-6xl lg:text-[4.4rem]"
            data-hero=""
            style={{ '--d': '80ms' } as React.CSSProperties}
          >
            {t.brokersPage.heroTitle1} <br />
            <span className="text-aurora accent-line">{t.brokersPage.heroTitle2}</span>
          </h1>

          <p
            className="mx-auto mt-6 max-w-2xl text-[1.08rem] leading-relaxed text-muted sm:text-lg"
            data-hero=""
            style={{ '--d': '160ms' } as React.CSSProperties}
          >
            {t.brokersPage.heroDesc}
          </p>
        </div>
      </section>

      {/* Official Showcase: IC Markets & FxPro (Trader + IB) */}
      <section className="mx-auto mb-14 max-w-[1240px] px-5 sm:px-8" aria-label="Official Partners" data-reveal="">
        <aside className="sp-card relative overflow-hidden p-5 sm:p-7">
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(45% 110% at 0% 0%, rgba(0,230,118,0.13), transparent 70%), radial-gradient(45% 105% at 100% 100%, rgba(235,36,39,0.14), transparent 70%)',
            }}
          />
          <div className="relative space-y-5">
            <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
              <div>
                <span className="inline-flex items-center gap-2 font-mono text-xs font-bold text-[#00e676]">
                  <span className="h-2 w-2 rounded-full bg-[#00e676] shadow-[0_0_8px_#00e676]" />
                  {t.brokersPage.partnerSpotlightBadge}
                </span>
                <h2 className="mt-1 font-display text-xl font-bold text-strong sm:text-2xl">
                  {t.brokersPage.partnerSpotlightTitle}
                </h2>
              </div>
              <Link to={lp('/ib-partners')} className="text-sm font-semibold text-accent hover:underline">
                {t.home.viewIbHubBtn} →
              </Link>
            </div>

            <div className="grid gap-4 lg:grid-cols-2">
              {[icPartner, fxproPartner].map((p) => (
                <div
                  key={p.id}
                  className="flex flex-col justify-between gap-4 rounded-2xl border border-tint/12 bg-bg/60 p-4 backdrop-blur sm:p-5"
                >
                  <div className="flex items-center gap-3.5">
                    <BrokerBadge
                      name={p.name}
                      shortCode={p.shortCode}
                      bg={p.brandBg}
                      fg={p.brandFg}
                      logoUrl={p.logoUrl}
                      size={56}
                      radius={14}
                    />
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <Link
                          to={lp(`/${p.slug}`)}
                          className="font-display text-lg font-bold text-strong hover:text-accent"
                        >
                          {p.name}
                        </Link>
                        <span className="rounded-full border border-[#00e676]/35 bg-[#00e676]/15 px-2 py-0.5 font-mono text-[11px] font-bold text-[#00e676]">
                          IB
                        </span>
                      </div>
                      <p className="mt-0.5 truncate text-xs text-muted">
                        ★ {p.tpScore?.toFixed(1)} Trustpilot · Spread {p.spreadFrom} · {p.platforms.join(', ')}
                      </p>
                    </div>
                  </div>

                  <div className="grid gap-2 sm:grid-cols-2">
                    <a
                      href={p.traderRefUrl}
                      target="_blank"
                      rel="sponsored nofollow noopener noreferrer"
                      className="btn btn-primary flex items-center justify-center gap-1.5 !py-2.5 !text-xs"
                    >
                      <span>🔹 {t.home.openTraderBtn}</span>
                      <span>↗</span>
                    </a>
                    <a
                      href={p.ibRefUrl}
                      target="_blank"
                      rel="sponsored nofollow noopener noreferrer"
                      className="inline-flex items-center justify-center gap-1.5 rounded-full border border-[#00e676]/45 bg-[#00e676]/15 px-4 py-2.5 font-display text-xs font-bold text-[#00e676] transition hover:bg-[#00e676]/25"
                    >
                      <span>🤝 {t.home.registerIbBtn}</span>
                      <span>↗</span>
                    </a>
                  </div>
                  <p className="mt-2 text-center text-[11px] text-faint">
                    {isVi ? 'Liên kết Affiliate / IB — ' : 'Affiliate / IB link — '}
                    <Link to={lp('/affiliate-disclosure')} className="underline hover:text-accent">
                      {isVi ? 'Xem công bố minh bạch' : 'see disclosure'}
                    </Link>
                  </p>
                </div>
              ))}
            </div>
          </div>
        </aside>
      </section>

      {/* Main Ranking Table */}
      <section className="mx-auto max-w-[1240px] px-5 sm:px-8">
        <div className="relative z-20 mb-6 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h2 className="text-grad tight text-3xl font-bold sm:text-[2.6rem]">
              {isVi ? 'Bảng xếp hạng' : 'Broker Rankings'}
            </h2>
            <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-2.5">
              <p className="text-sm text-muted">
                {isVi
                  ? `${activeBrokers.length} sàn đang hoạt động có đủ dữ liệu · ${warningBrokers.length} sàn có lưu ý đánh giá · ${inactiveBrokers.length} ngừng hoạt động`
                  : `${activeBrokers.length} active verified brokers · ${warningBrokers.length} review notice · ${inactiveBrokers.length} inactive`}
              </p>

              {/* Methodology Popover */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setScoreInfoOpen((v) => !v)}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-tint/10 bg-tint/[0.03] py-1 pl-2 pr-3 text-[0.8rem] font-medium text-soft transition-colors hover:border-tint/25 hover:text-strong"
                  aria-expanded={scoreInfoOpen}
                >
                  <svg className="h-4 w-4 text-accent" fill="none" stroke="currentColor" strokeWidth="1.7" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M11.25 11.25l.04-.02a.75.75 0 0 1 1.06.85l-.7 2.84a.75.75 0 0 0 1.06.85l.04-.02M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9-3.75h.01"
                    />
                  </svg>
                  {isVi ? 'Cách tính điểm' : 'Scoring Methodology'}
                </button>

                {scoreInfoOpen && (
                  <div className="absolute left-0 top-full z-30 pt-2.5">
                    <div className="menu-panel w-[min(420px,calc(100vw-2.5rem))] p-5">
                      <div className="flex items-center justify-between">
                        <p className="font-display text-[0.95rem] font-semibold text-strong">
                          {isVi ? 'Điểm tổng hợp' : 'Overall Score'} = (<span className="text-trustpilot">Trustpilot</span> +{' '}
                          <span className="text-cobalt">FPA</span>) ÷ 2
                        </p>
                        <button
                          type="button"
                          onClick={() => setScoreInfoOpen(false)}
                          className="cursor-pointer text-xs text-muted hover:text-strong"
                        >
                          {isVi ? 'Đóng' : 'Close'}
                        </button>
                      </div>

                      <div className="mt-4 grid grid-cols-2 gap-2">
                        <a
                          href="https://www.trustpilot.com/categories/investments_wealth"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="rounded-xl border border-tint/[0.08] bg-tint/[0.02] px-3 py-2.5 transition-colors hover:border-tint/20"
                        >
                          <span className="flex items-center gap-1.5 text-[0.76rem] text-muted">
                            <span className="text-[#00b67a]">★</span> Trustpilot ↗
                          </span>
                          <span className="mt-1 block">
                            <span className="num font-display text-[1.15rem] font-bold text-strong">278,314</span>{' '}
                            <span className="text-[0.72rem] text-faint">{isVi ? 'đánh giá' : 'reviews'}</span>
                          </span>
                        </a>
                        <a
                          href="https://www.forexpeacearmy.com/forex-reviews"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="rounded-xl border border-tint/[0.08] bg-tint/[0.02] px-3 py-2.5 transition-colors hover:border-tint/20"
                        >
                          <span className="flex items-center gap-1.5 text-[0.76rem] text-muted">
                            <span className="text-cobalt">🛡</span> Forex Peace Army ↗
                          </span>
                          <span className="mt-1 block">
                            <span className="num font-display text-[1.15rem] font-bold text-strong">12,391</span>{' '}
                            <span className="text-[0.72rem] text-faint">{isVi ? 'đánh giá' : 'reviews'}</span>
                          </span>
                        </a>
                      </div>

                      <ul className="mt-4 space-y-1.5 text-[0.82rem] leading-snug text-muted">
                        <li>✓ {isVi ? 'Bỏ nguồn có dưới' : 'Excludes sources with fewer than'} <b className="font-semibold text-soft">30 {isVi ? 'đánh giá' : 'reviews'}</b></li>
                        <li>✓ {isVi ? 'Sàn đủ 2 nguồn được xếp ưu tiên trước' : 'Brokers verified on both sources are prioritized'}</li>
                        <li>✓ {isVi ? 'Tách riêng sàn bị cảnh báo đánh giá bất thường' : 'Brokers with review-integrity alerts are separated'}</li>
                      </ul>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Sort & Live Search Controls */}
          <div className="flex shrink-0 flex-col gap-3 sm:flex-row sm:items-center">
            <div
              className="flex rounded-full border border-tint/10 bg-tint/[0.03] p-1 text-sm max-sm:w-full"
              role="group"
              aria-label={isVi ? 'Sắp xếp theo' : 'Sort by'}
            >
              {(
                [
                  { id: 'all', label: isVi ? 'Tổng hợp' : 'Overall' },
                  { id: 'tp', label: 'Trustpilot' },
                  { id: 'fpa', label: 'FPA' },
                ] as const
              ).map((tab) => {
                const active = sortBy === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setSortBy(tab.id)}
                    aria-pressed={active}
                    className={`cursor-pointer whitespace-nowrap rounded-full px-4 py-2 font-medium transition-colors max-sm:flex-1 ${
                      active
                        ? 'bg-inverse font-semibold text-on-inverse'
                        : 'text-soft hover:text-strong'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <label className="flex w-full items-center gap-3 rounded-full border border-tint/10 bg-tint/[0.03] px-5 backdrop-blur transition-colors focus-within:border-accent/50 sm:w-64">
              <svg className="h-4 w-4 shrink-0 text-faint" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                <path strokeLinecap="round" d="m20 20-4.2-4.2M10.8 17.6a6.8 6.8 0 1 0 0-13.6 6.8 6.8 0 0 0 0 13.6Z" />
              </svg>
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={isVi ? 'Tìm sàn, giấy phép...' : 'Search brokers, licenses...'}
                aria-label={isVi ? 'Tìm sàn' : 'Search brokers'}
                className="w-full bg-transparent py-2.5 text-sm text-strong outline-none placeholder:text-faint"
              />
            </label>
          </div>
        </div>

        {/* Ranking Glass Container */}
        <div className="glass overflow-hidden p-2">
          <div className="hidden grid-cols-[3rem_46px_1fr_10rem_10rem_6.5rem] items-end gap-5 px-5 pb-3 pt-3 text-xs text-faint lg:grid">
            <span>{isVi ? 'Hạng' : 'Rank'}</span>
            <span />
            <span>{isVi ? 'Sàn & Giấy phép nổi bật' : 'Broker & Tier-1 Regulation'}</span>
            <span>Trustpilot</span>
            <span>Forex Peace Army</span>
            <span className="text-right">
              {sortBy === 'tp' ? 'Trustpilot' : sortBy === 'fpa' ? (isVi ? 'Điểm FPA' : 'FPA Score') : (isVi ? 'Tổng hợp' : 'Overall')}
            </span>
          </div>

          {activeBrokers.length === 0 ? (
            <div className="py-14 text-center text-muted">
              {isVi ? 'Không tìm thấy sàn nào khớp từ khóa' : 'No brokers matched'}{' '}
              <strong className="text-strong">"{query}"</strong>.
            </div>
          ) : (
            <ol className="divide-y divide-tint/[0.05]">
              {activeBrokers.map((b, idx) => {
                const rank = idx + 1;
                const score = getDisplayScore(b);
                const isOpen = expandedId === b.id;

                return (
                  <li
                    key={b.id}
                    className="rounded-2xl px-3 py-3.5 transition-colors hover:bg-tint/[0.035] lg:px-5 lg:py-4"
                  >
                    <div className="grid grid-cols-[2rem_42px_minmax(0,1fr)_auto_20px] items-center gap-3 lg:grid-cols-[3rem_46px_1fr_10rem_10rem_6.5rem] lg:gap-5">
                      <span
                        className={`num font-display text-sm font-bold ${
                          rank <= 3 ? 'text-accent' : 'text-faint'
                        }`}
                      >
                        #{rank}
                      </span>

                      <BrokerBadge
                        name={b.name}
                        shortCode={b.shortCode}
                        bg={b.brandBg}
                        fg={b.brandFg}
                        size={44}
                        radius={11}
                      />

                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <Link
                            to={lp(`/${b.slug}`)}
                            className="truncate font-display text-[1.05rem] font-semibold text-strong transition-colors hover:text-accent"
                          >
                            {b.name}
                          </Link>
                          {b.traderRefUrl && (
                            <a
                              href={b.traderRefUrl}
                              target="_blank"
                              rel="sponsored nofollow noopener noreferrer"
                              className="rounded-full bg-brand/20 px-2.5 py-0.5 font-display text-[11px] font-bold text-accent transition hover:bg-brand/30"
                            >
                              Trader ↗
                            </a>
                          )}
                          {b.ibRefUrl && (
                            <a
                              href={b.ibRefUrl}
                              target="_blank"
                              rel="sponsored nofollow noopener noreferrer"
                              className="rounded-full border border-[#00e676]/35 bg-[#00e676]/15 px-2.5 py-0.5 font-display text-[11px] font-bold text-[#00e676] transition hover:bg-[#00e676]/25"
                            >
                              IB ↗
                            </a>
                          )}
                        </div>
                        <p className="mt-0.5 truncate text-xs text-muted">
                          {b.licenses.slice(0, 2).join(' · ')} · {isVi ? 'Nạp từ' : 'Min'} {b.minDeposit}
                        </p>
                      </div>

                      {/* Desktop Trustpilot Column */}
                      <a
                        href={b.tpUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="hidden items-baseline gap-1.5 transition-opacity hover:opacity-80 lg:flex"
                        title={isVi ? 'Xem nguồn Trustpilot' : 'View Trustpilot source'}
                      >
                        <span className="num text-base font-semibold text-accent">
                          {b.tpScore?.toFixed(1) ?? '—'}
                        </span>
                        <span className="text-xs text-faint">
                          · {b.tpReviews.toLocaleString(isVi ? 'vi-VN' : 'en-US')} {isVi ? 'đánh giá' : 'reviews'}
                        </span>
                      </a>

                      {/* Desktop FPA Column */}
                      <a
                        href={b.fpaUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="hidden items-baseline gap-1.5 transition-opacity hover:opacity-80 lg:flex"
                        title={isVi ? 'Xem nguồn Forex Peace Army' : 'View Forex Peace Army source'}
                      >
                        <span
                          className={`num text-base font-semibold ${
                            (b.fpaScore ?? 0) >= 3.5
                              ? 'text-accent'
                              : (b.fpaScore ?? 0) < 2.5
                              ? 'text-rose'
                              : 'text-strong'
                          }`}
                        >
                          {b.fpaScore?.toFixed(1) ?? '—'}
                        </span>
                        <span className="text-xs text-faint">
                          · {b.fpaReviews.toLocaleString(isVi ? 'vi-VN' : 'en-US')} {isVi ? 'đánh giá' : 'reviews'}
                        </span>
                      </a>

                      {/* Score */}
                      <div className="text-right">
                        <span
                          className={`num font-display text-xl font-bold lg:text-2xl ${
                            rank <= 3 ? 'text-accent' : 'text-strong'
                          }`}
                        >
                          {score.toFixed(1)}
                        </span>
                        <span className="ml-auto mt-1 block h-[3px] w-12 overflow-hidden rounded-full bg-tint/[0.08]">
                          <span
                            className="block h-full rounded-full bg-gradient-to-r from-brand to-accent"
                            style={{ width: `${Math.round((score / 5) * 100)}%` }}
                          />
                        </span>
                      </div>

                      {/* Mobile Expand Button */}
                      <button
                        type="button"
                        onClick={() => setExpandedId(isOpen ? null : b.id)}
                        className="grid h-7 w-7 cursor-pointer place-items-center rounded-full text-faint hover:bg-tint/10 lg:hidden"
                        aria-label={`Chi tiết điểm ${b.name}`}
                      >
                        <svg
                          className={`h-3.5 w-3.5 transition-transform ${isOpen ? 'rotate-180' : ''}`}
                          viewBox="0 0 16 16"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.8"
                        >
                          <path d="m4 6 4 4 4-4" />
                        </svg>
                      </button>
                    </div>

                    {/* Mobile Accordion Details */}
                    {isOpen && (
                      <div className="mt-3 grid gap-2 border-t border-tint/[0.07] pt-3 sm:grid-cols-2 lg:hidden">
                        <a
                          href={b.tpUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center justify-between rounded-xl border border-tint/[0.08] bg-tint/[0.02] px-3 py-2.5 text-sm"
                        >
                          <span className="text-soft">★ Trustpilot ↗</span>
                          <span className="num font-semibold text-accent">
                            {b.tpScore?.toFixed(1)} ({b.tpReviews.toLocaleString('vi-VN')})
                          </span>
                        </a>
                        <a
                          href={b.fpaUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center justify-between rounded-xl border border-tint/[0.08] bg-tint/[0.02] px-3 py-2.5 text-sm"
                        >
                          <span className="text-soft">🛡 FPA ↗</span>
                          <span className="num font-semibold text-strong">
                            {b.fpaScore?.toFixed(1)} ({b.fpaReviews.toLocaleString('vi-VN')})
                          </span>
                        </a>
                        <Link
                          to={lp(`/${b.slug}`)}
                          className="flex items-center justify-between rounded-xl border border-tint/[0.08] px-3 py-2.5 text-sm font-medium text-strong sm:col-span-2"
                        >
                          {isVi ? `Đọc đánh giá chi tiết sàn ${b.name}` : `Read full ${b.name} review`}
                          <span>→</span>
                        </Link>
                      </div>
                    )}
                  </li>
                );
              })}
            </ol>
          )}
        </div>
      </section>

      {/* Flagged & Inactive Brokers */}
      <section className="mx-auto mt-16 grid max-w-[1240px] gap-6 px-5 sm:px-8 lg:grid-cols-2">
        <div className="glass p-6">
          <div className="flex items-center gap-2.5">
            <span className="h-2.5 w-2.5 rounded-full bg-star" />
            <h3 className="font-display text-xl font-bold text-strong">
              {isVi ? 'Lưu ý cảnh báo đánh giá' : 'Review Integrity Notices'}
            </h3>
          </div>
          <p className="mt-2 text-sm text-muted">
            {isVi
              ? 'Các sàn từng bị Trustpilot gắn thông báo phát hiện đánh giá bất thường nên được tách khỏi bảng xếp hạng chính để đảm bảo công bằng.'
              : 'Brokers that received irregular review activity notices on Trustpilot are separated from the primary ranking table to preserve fairness.'}
          </p>
          <div className="mt-4 space-y-3">
            {warningBrokers.map((b) => (
              <Link
                key={b.id}
                to={lp(`/${b.slug}`)}
                className="flex items-center gap-3.5 rounded-2xl border border-tint/[0.08] bg-tint/[0.02] p-3.5 transition-colors hover:border-tint/20"
              >
                <BrokerBadge name={b.name} shortCode={b.shortCode} bg={b.brandBg} fg={b.brandFg} size={40} radius={10} />
                <div className="min-w-0 flex-1">
                  <p className="font-display font-semibold text-strong">{b.name}</p>
                  <p className="truncate text-xs text-muted">{b.warningNote}</p>
                </div>
                <span className="text-xs font-medium text-accent">{isVi ? 'Xem →' : 'View →'}</span>
              </Link>
            ))}
          </div>
        </div>

        <div className="glass p-6">
          <div className="flex items-center gap-2.5">
            <span className="h-2.5 w-2.5 rounded-full bg-rose" />
            <h3 className="font-display text-xl font-bold text-strong">
              {isVi ? 'Đã ngừng hoạt động' : 'Inactive / Closed Brokers'}
            </h3>
          </div>
          <p className="mt-2 text-sm text-muted">
            {isVi
              ? 'Các sàn đã dừng mảng bán lẻ hoặc thu hồi giấy phép. Tuyệt đối không nạp tiền vào các website giả mạo tên thương hiệu cũ.'
              : 'Brokers that have ceased retail operations or had licenses revoked. Never deposit funds into clone websites using legacy brand names.'}
          </p>
          <div className="mt-4 space-y-3">
            {inactiveBrokers.map((b) => (
              <Link
                key={b.id}
                to={lp(`/${b.slug}`)}
                className="flex items-center gap-3.5 rounded-2xl border border-rose/20 bg-rose/[0.04] p-3.5 transition-colors hover:border-rose/35"
              >
                <BrokerBadge name={b.name} shortCode={b.shortCode} bg={b.brandBg} fg={b.brandFg} size={40} radius={10} />
                <div className="min-w-0 flex-1">
                  <p className="font-display font-semibold text-strong">{b.name}</p>
                  <p className="truncate text-xs text-muted">{b.warningNote}</p>
                </div>
                <span className="rounded-full bg-rose/15 px-2.5 py-0.5 text-xs font-semibold text-rose">
                  {isVi ? 'Ngừng HĐ' : 'Closed'}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  );
};
