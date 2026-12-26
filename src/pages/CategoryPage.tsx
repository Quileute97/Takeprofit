import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArticleVisual } from '../components/Visuals';
import { CATEGORIES } from '../data/articles';
import { useCmsArticles } from '../data/cmsStore';
import { useI18n } from '../i18n/I18nContext';

export const CategoryPage: React.FC<{ allBlog?: boolean }> = ({ allBlog = false }) => {
  const { locale, lp } = useI18n();
  const isVi = locale === 'vi';
  const allArticles = useCmsArticles();
  const { slug } = useParams<{ slug: string }>();
  const trackRef = useRef<HTMLOListElement | null>(null);
  const [page, setPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState('');
  const pageSize = 9;

  useEffect(() => {
    setPage(1);
  }, [slug, allBlog, searchQuery]);

  const currentSlug = allBlog ? 'blog' : slug ?? 'kien-thuc-forex';
  const meta = allBlog
    ? {
        slug: 'blog',
        name: isVi ? 'Tất cả bài viết' : 'All Research & Guides',
        shortDesc: isVi
          ? 'Kho lưu trữ bài học thực chiến trên TAKEPROFIT (takeprofit.cloud).'
          : 'Complete research archive on TAKEPROFIT (takeprofit.cloud).',
        longDesc: isVi
          ? 'Tổng hợp toàn bộ bài viết chuyên sâu về kiến thức Forex, Smart Money Concepts, đầu tư chứng khoán, tâm lý giao dịch và đánh giá sàn minh bạch.'
          : 'Explore our full library of quantitative Forex research, Smart Money Concepts (SMC), sovereign rate-spread fundamentals, equity valuation, trading psychology, and verified broker reviews.',
        badgeCount: isVi ? `${allArticles.length} bài viết` : `${allArticles.length} articles`,
        tagLabel: isVi ? 'Kho bài viết' : 'Research Library',
      }
    : CATEGORIES[currentSlug] ?? CATEGORIES['kien-thuc-forex'];

  const filteredArticles = useMemo(() => {
    const base = allBlog
      ? allArticles
      : (() => {
          const exact = allArticles.filter((a) => a.categorySlug === currentSlug);
          return exact.length > 0 ? exact : allArticles;
        })();
    const q = searchQuery.trim().toLowerCase();
    if (!q) return base;
    return base.filter(
      (a) =>
        a.title.toLowerCase().includes(q) ||
        a.excerpt.toLowerCase().includes(q) ||
        a.categoryName.toLowerCase().includes(q)
    );
  }, [allArticles, allBlog, currentSlug, searchQuery]);

  const starterArticles = useMemo(() => {
    const withOrder = filteredArticles
      .filter((a) => a.starterOrder !== undefined)
      .sort((a, b) => (a.starterOrder ?? 99) - (b.starterOrder ?? 99));
    return (withOrder.length >= 3 ? withOrder : filteredArticles).slice(0, 4);
  }, [filteredArticles]);

  const leadArticle = filteredArticles[0];
  const gridArticles = filteredArticles.slice(1);
  const totalPages = Math.max(1, Math.ceil(gridArticles.length / pageSize));
  const pagedArticles = gridArticles.slice((page - 1) * pageSize, page * pageSize);

  const navPills = [
    { slug: 'kien-thuc-forex', label: isVi ? 'Kiến thức Forex' : 'Forex Academy', to: lp('/chuyen-muc/kien-thuc-forex') },
    { slug: 'kien-thuc-chung-khoan', label: isVi ? 'Kiến thức chứng khoán' : 'Equities & Investing', to: lp('/chuyen-muc/kien-thuc-chung-khoan') },
    { slug: 'khoa-hoc', label: isVi ? 'Khóa học cho người mới' : 'Forex 101 Course', to: lp('/course') },
    { slug: 'danh-gia-chi-tiet-cac-san-forex', label: isVi ? 'Đánh giá sàn Forex' : 'Broker Reviews', to: lp('/chuyen-muc/danh-gia-chi-tiet-cac-san-forex') },
    { slug: 'ngoi-den-huyen-thoai', label: isVi ? 'Ngôi đền huyền thoại' : 'Market Legends', to: lp('/chuyen-muc/ngoi-den-huyen-thoai') },
    { slug: 'bai-viet', label: isVi ? 'Chuyện Trading' : 'Trading Insights', to: lp('/chuyen-muc/bai-viet') },
  ];

  const scrollTrack = (dir: -1 | 1) => {
    if (!trackRef.current) return;
    trackRef.current.scrollBy({ left: dir * 320, behavior: 'smooth' });
  };

  const readUnit = isVi ? 'phút đọc' : 'min read';

  return (
    <>
      {/* Category Hero */}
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
              {meta.badgeCount}
            </b>
            {allBlog ? 'TAKEPROFIT Research' : isVi ? 'Chuyên mục' : 'Category'}
          </span>

          <h1
            className="text-grad tight mx-auto mt-7 max-w-4xl text-[min(2.6rem,9vw)] font-bold leading-[1.1] sm:text-6xl lg:text-[4.2rem]"
            data-hero=""
            style={{ '--d': '80ms' } as React.CSSProperties}
          >
            {meta.name}
          </h1>

          <p
            className="mx-auto mt-6 max-w-2xl text-[1.06rem] leading-relaxed text-muted sm:text-lg"
            data-hero=""
            style={{ '--d': '160ms' } as React.CSSProperties}
          >
            {meta.longDesc}
          </p>

          {/* Category Switcher Chips */}
          <nav
            className="mx-auto mt-8 flex max-w-4xl flex-wrap justify-center gap-2 sm:mt-10"
            aria-label="Related categories"
            data-hero=""
            style={{ '--d': '220ms' } as React.CSSProperties}
          >
            {navPills.map((p) => {
              const active = !allBlog && currentSlug === p.slug;
              return (
                <Link
                  key={p.to}
                  to={p.to}
                  onClick={() => setPage(1)}
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-4 py-2 text-sm transition-all max-sm:px-3.5 max-sm:py-1.5 max-sm:text-[0.84rem] ${
                    active
                      ? 'border-transparent bg-inverse font-semibold text-on-inverse'
                      : 'border-tint/10 bg-tint/[0.03] text-soft hover:border-tint/25 hover:text-strong'
                  }`}
                >
                  {p.label}
                </Link>
              );
            })}
          </nav>
        </div>
      </section>

      {/* "Start Here" Starter Carousel */}
      {starterArticles.length > 0 && (
        <section className="mx-auto mb-20 max-w-[1240px] px-5 sm:px-8" aria-labelledby="nen-doc">
          <div className="mb-6 flex items-end justify-between gap-4">
            <h2 id="nen-doc" className="text-grad tight text-[1.75rem] font-bold leading-tight sm:text-[2.1rem]">
              {isVi ? 'Nên đọc trước' : 'Essential Starting Guides'}
            </h2>
            <div className="hidden shrink-0 gap-2 sm:flex">
              <button
                type="button"
                onClick={() => scrollTrack(-1)}
                aria-label="Previous article"
                className="grid h-10 w-10 cursor-pointer place-items-center rounded-full border border-tint/12 bg-tint/[0.03] text-strong transition-colors hover:border-tint/30 hover:bg-tint/[0.07]"
              >
                ←
              </button>
              <button
                type="button"
                onClick={() => scrollTrack(1)}
                aria-label="Next article"
                className="grid h-10 w-10 cursor-pointer place-items-center rounded-full border border-tint/12 bg-tint/[0.03] text-strong transition-colors hover:border-tint/30 hover:bg-tint/[0.07]"
              >
                →
              </button>
            </div>
          </div>

          <ol
            ref={trackRef}
            className="flex flex-col gap-3 sm:flex-row sm:snap-x sm:snap-mandatory sm:gap-4 sm:overflow-x-auto sm:pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {starterArticles.map((art, i) => (
              <li
                key={art.slug}
                className="shrink-0 snap-start sm:w-[calc((100%-1rem)/2)] lg:w-[calc((100%-3rem)/4)]"
              >
                <Link
                  to={`/${art.slug}`}
                  className="glass glass-hover spot group flex h-full items-center gap-3.5 overflow-hidden p-3 sm:flex-col sm:items-stretch sm:gap-0 sm:p-0"
                >
                  <div className="thumb relative aspect-[3/2] w-[112px] shrink-0 overflow-hidden rounded-xl border border-tint/[0.07] bg-card-2 sm:aspect-[16/10] sm:w-auto sm:rounded-none sm:border-x-0 sm:border-t-0">
                    <ArticleVisual type={art.visualType} />
                  </div>
                  <div className="flex min-w-0 flex-1 flex-col sm:p-5">
                    <span className="num mb-1.5 inline-flex w-fit rounded-full border border-tint/12 bg-tint/[0.04] px-2 py-0.5 text-[0.7rem] font-bold text-soft group-hover:border-accent/40 group-hover:text-accent sm:mb-2.5">
                      0{i + 1}
                    </span>
                    <h3 className="line-clamp-2 text-[0.96rem] font-semibold leading-snug text-strong transition-colors group-hover:text-accent sm:text-[1rem]">
                      {art.title}
                    </h3>
                    <p className="num mt-1.5 text-[0.78rem] text-faint sm:mt-auto sm:pt-4">
                      {art.readMinutes} {readUnit}
                    </p>
                  </div>
                </Link>
              </li>
            ))}
          </ol>
        </section>
      )}

      {/* Latest Articles in Category */}
      <div className="mx-auto max-w-[1240px] px-5 sm:px-8">
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-grad tight text-[1.75rem] font-bold leading-tight sm:text-[2.1rem]">
              {isVi ? 'Bài viết mới nhất' : 'Latest Articles'}
            </h2>
            <p className="mt-1 text-xs text-muted">
              {isVi
                ? `Hiển thị ${filteredArticles.length} bài viết · Trang ${page}/${totalPages}`
                : `Showing ${filteredArticles.length} published articles · Page ${page} of ${totalPages}`}
            </p>
          </div>
          <label className="flex w-full items-center gap-2.5 rounded-full border border-tint/12 bg-card px-4 py-2 sm:w-72">
            <svg className="h-4 w-4 shrink-0 text-faint" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
              <path strokeLinecap="round" d="m20 20-4.2-4.2M10.8 17.6a6.8 6.8 0 1 0 0-13.6 6.8 6.8 0 0 0 0 13.6Z" />
            </svg>
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={isVi ? 'Lọc bài viết theo từ khóa...' : 'Filter articles by keyword...'}
              className="w-full bg-transparent text-sm text-strong outline-none placeholder:text-faint"
            />
          </label>
        </div>

        {/* Featured Horizontal Lead Card */}
        {leadArticle && (
          <div className="mb-6">
            <Link
              to={`/${leadArticle.slug}`}
              className="glass glass-hover spot group grid items-center overflow-hidden lg:grid-cols-[1fr_1.15fr]"
            >
              <div className="thumb relative aspect-[16/10] overflow-hidden bg-card-2 lg:aspect-[3/2]">
                <ArticleVisual type={leadArticle.visualType} />
              </div>
              <div className="flex flex-col justify-center p-6 sm:p-8">
                <p className="tag flex items-center gap-2">
                  <span>{leadArticle.categoryName}</span>
                  {locale !== 'en' && (
                    <span className="rounded bg-tint/10 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-soft">
                      EN · Read in English
                    </span>
                  )}
                </p>
                <h3 className="mt-2.5 line-clamp-3 text-[1.55rem] font-semibold leading-[1.18] text-strong sm:text-[1.95rem]">
                  {leadArticle.title}
                </h3>
                <p className="mt-3 line-clamp-3 text-[0.98rem] leading-relaxed text-muted">
                  {leadArticle.excerpt}
                </p>
                <div className="mt-6 flex items-center justify-between gap-4">
                  <p className="num text-[0.8rem] text-faint">
                    {leadArticle.date} · {leadArticle.readMinutes} {readUnit}
                  </p>
                  <span className="flex h-10 w-10 items-center justify-center rounded-full border border-tint/10 text-strong transition-all duration-300 group-hover:border-transparent group-hover:bg-inverse group-hover:text-on-inverse">
                    →
                  </span>
                </div>
              </div>
            </Link>
          </div>
        )}

        {/* 3-Column Grid */}
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {pagedArticles.map((art) => (
            <Link
              key={art.slug}
              to={`/${art.slug}`}
              className="glass glass-hover spot group flex h-full flex-col overflow-hidden"
            >
              <div className="thumb relative aspect-[16/10] overflow-hidden border-b border-tint/[0.07] bg-card-2">
                <ArticleVisual type={art.visualType} />
              </div>
              <div className="flex flex-1 flex-col p-5 sm:p-6">
                <p className="tag flex items-center justify-between gap-2">
                  <span>{art.categoryName}</span>
                  {locale !== 'en' && (
                    <span className="rounded bg-tint/10 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-soft">
                      EN
                    </span>
                  )}
                </p>
                <h3 className="mt-2.5 line-clamp-3 text-[1.14rem] font-semibold leading-[1.4] text-strong group-hover:text-accent transition-colors">
                  {art.title}
                </h3>
                <p className="mt-2 line-clamp-2 text-sm text-muted">{art.excerpt}</p>
                <p className="num mt-auto pt-5 text-[0.8rem] text-faint">
                  {art.date} · {art.readMinutes} {readUnit}
                </p>
              </div>
            </Link>
          ))}
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <nav className="mt-14 flex items-center justify-center gap-2" aria-label="Pagination">
            <div className="flex items-center gap-1 rounded-full border border-tint/[0.08] bg-tint/[0.03] p-1 backdrop-blur">
              {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => {
                    setPage(p);
                    window.scrollTo({ top: 360, behavior: 'smooth' });
                  }}
                  className={`num flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-sm transition-colors ${
                    page === p
                      ? 'bg-inverse font-semibold text-on-inverse'
                      : 'text-muted hover:bg-tint/[0.07] hover:text-strong'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          </nav>
        )}
      </div>

      {/* Category Footer Description */}
      <section className="mx-auto mt-20 max-w-[1240px] px-5 sm:px-8">
        <div className="grid gap-5 border-t border-tint/[0.08] pt-10 lg:grid-cols-[300px_1fr] lg:gap-12">
          <h2 className="font-display text-lg font-semibold leading-snug text-strong">
            {isVi ? `Về ${meta.name}` : `About ${meta.name}`}
          </h2>
          <p className="max-w-[760px] text-[0.95rem] leading-relaxed text-muted">{meta.longDesc}</p>
        </div>
      </section>
    </>
  );
};
