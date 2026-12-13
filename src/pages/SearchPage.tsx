import React, { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ARTICLES } from '../data/articles';
import { BOOKS } from '../data/books';
import { BROKERS } from '../data/brokers';
import { FOREX_101_CHAPTERS } from '../data/course';
import { BrokerBadge } from '../components/Visuals';

const HOT_KEYWORDS = [
  'Macro Terminal',
  'Exness',
  'Backtest',
  'BOS CHoCH',
  'Spread',
  'Đòn bẩy',
  'Quản lý vốn',
  'Vàng',
  'IC Markets',
  'MT5',
  'Swap',
  'Cổ phiếu',
];

const normalizeVi = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd');

export const SearchPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [query, setQuery] = useState(() => searchParams.get('q') ?? '');
  const [catFilter, setCatFilter] = useState<string>('all');

  const updateQuery = (val: string) => {
    setQuery(val);
    setCatFilter('all');
    if (val.trim()) {
      setSearchParams({ q: val }, { replace: true });
    } else {
      setSearchParams({}, { replace: true });
    }
  };

  const qNorm = normalizeVi(query.trim());

  // Unified searchable index (Articles + Course Lessons + Books)
  const allItems = useMemo(() => {
    const artItems = ARTICLES.map((a) => ({
      slug: `/${a.slug}`,
      title: a.title,
      excerpt: a.excerpt,
      category: a.categoryName,
      meta: `${a.readMinutes} phút đọc`,
    }));

    const existingSlugs = new Set(ARTICLES.map((a) => a.slug));
    const lessonItems = FOREX_101_CHAPTERS.flatMap((ch) =>
      ch.lessons
        .filter((l) => !l.comingSoon && !existingSlugs.has(l.slug))
        .map((l) => ({
          slug: `/${l.slug}`,
          title: `Bài ${l.number}: ${l.title}`,
          excerpt: `Chương ${ch.number}: ${ch.title} — Khóa học Forex 101`,
          category: 'Khóa học Forex 101',
          meta: `${l.readMinutes} phút đọc`,
        }))
    );

    const bookItems = BOOKS.map((b) => ({
      slug: `/chuyen-muc/review-sach#${b.id}`,
      title: `Review sách: ${b.title} (${b.author})`,
      excerpt: b.summary,
      category: 'Review sách',
      meta: `★ ${b.goodreadsScore} Goodreads`,
    }));

    const toolItems = [
      {
        slug: '/macro-terminal',
        title: 'Multi-Asset Macro & Rate Spread Terminal (2020 – 2026)',
        excerpt:
          'Bộ mô phỏng định giá Fair Value GBP/USD, EUR/USD, XAU/USD theo chênh lệch lợi suất trái phiếu UK2Y/DE2Y/US2Y, TIPS 10Y, DXY, kết nối Twelve Data Realtime & xuất CSV cTrader.',
        category: 'Công cụ Vĩ mô',
        meta: 'Live Terminal',
      },
    ];

    return [...toolItems, ...artItems, ...lessonItems, ...bookItems];
  }, []);

  const matchedBrokers = useMemo(() => {
    if (!qNorm) return [];
    return BROKERS.filter(
      (b) =>
        normalizeVi(b.name).includes(qNorm) ||
        normalizeVi(b.licenses.join(' ')).includes(qNorm) ||
        normalizeVi(b.summary).includes(qNorm)
    ).slice(0, 4);
  }, [qNorm]);

  const matchedDocs = useMemo(() => {
    if (!qNorm) return [];
    return allItems.filter(
      (item) =>
        normalizeVi(item.title).includes(qNorm) ||
        normalizeVi(item.excerpt).includes(qNorm) ||
        normalizeVi(item.category).includes(qNorm)
    );
  }, [allItems, qNorm]);

  const categoriesInResults = useMemo(() => {
    const counts: Record<string, number> = {};
    matchedDocs.forEach((d) => {
      counts[d.category] = (counts[d.category] ?? 0) + 1;
    });
    return Object.entries(counts);
  }, [matchedDocs]);

  const filteredDocs =
    catFilter === 'all'
      ? matchedDocs
      : matchedDocs.filter((d) => d.category === catFilter);

  return (
    <>
      <section className="relative overflow-hidden">
        <div
          className="pointer-events-none absolute inset-0 [mask-image:linear-gradient(to_bottom,#000_50%,transparent)]"
          aria-hidden="true"
        >
          <div className="aurora aurora-soft" />
        </div>

        <div className="relative mx-auto max-w-[860px] px-5 pb-8 pt-32 sm:px-8 sm:pt-36">
          <h1 className="font-display text-[1.9rem] font-bold text-strong sm:text-[2.4rem]">
            Tìm kiếm
          </h1>
          <p className="mt-2 text-[0.95rem] text-muted">
            <span className="num text-soft">704</span> bài viết về forex, chứng khoán, khóa học và đánh giá sàn (hỗ trợ gõ không dấu)
          </p>

          <form
            role="search"
            onSubmit={(e) => e.preventDefault()}
            className="mt-7 flex items-center gap-3 rounded-[18px] border border-tint/12 bg-card px-5 shadow-[var(--shadow-card)] transition-colors focus-within:border-accent/60"
          >
            <svg className="h-5 w-5 shrink-0 text-muted" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
              <path strokeLinecap="round" d="m20 20-4.2-4.2M10.8 17.6a6.8 6.8 0 1 0 0-13.6 6.8 6.8 0 0 0 0 13.6Z" />
            </svg>
            <input
              id="q"
              type="search"
              value={query}
              onChange={(e) => updateQuery(e.target.value)}
              placeholder="Tìm bài viết, sàn, kiến thức... (vd: backtest, exness, don bay)"
              aria-label="Từ khóa tìm kiếm"
              autoComplete="off"
              autoFocus
              className="w-full bg-transparent py-4 text-[1.05rem] text-strong outline-none placeholder:text-faint sm:py-[1.15rem] sm:text-lg [&::-webkit-search-cancel-button]:hidden"
            />
            {query && (
              <button
                type="button"
                onClick={() => updateQuery('')}
                className="h-8 shrink-0 cursor-pointer rounded-full px-3 text-[0.82rem] text-muted transition-colors hover:bg-tint/[0.06] hover:text-strong"
              >
                Xóa
              </button>
            )}
          </form>
        </div>
      </section>

      <div className="mx-auto max-w-[860px] px-5 sm:px-8">
        {/* IDLE STATE */}
        {!qNorm && (
          <div>
            <p className="text-[0.8rem] font-medium text-faint">Từ khóa hay tìm</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {HOT_KEYWORDS.map((kw) => (
                <button
                  key={kw}
                  type="button"
                  onClick={() => updateQuery(kw)}
                  className="cursor-pointer rounded-full border border-tint/10 bg-tint/[0.03] px-3.5 py-1.5 text-sm text-soft transition-colors hover:border-accent/40 hover:text-strong"
                >
                  {kw}
                </button>
              ))}
            </div>

            <div className="mt-10">
              <p className="text-[0.8rem] font-medium text-faint">Hoặc xem theo chủ đề</p>
              <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
                {[
                  { to: '/chuyen-muc/kien-thuc-forex', name: 'Kiến thức Forex', count: '117 bài' },
                  { to: '/khoa-hoc/forex-101', name: 'Khóa học Forex cho người mới', count: '43 bài' },
                  { to: '/chuyen-muc/kien-thuc-chung-khoan', name: 'Kiến thức chứng khoán', count: '101 bài' },
                  { to: '/san', name: 'Bảng xếp hạng sàn Forex', count: '49 sàn' },
                  { to: '/chuyen-muc/danh-gia-chi-tiet-cac-san-forex', name: 'Đánh giá sàn Forex', count: '58 bài' },
                  { to: '/chuyen-muc/review-sach', name: 'Review sách tài chính, trading', count: '20 cuốn' },
                ].map((c) => (
                  <Link
                    key={c.to}
                    to={c.to}
                    className="group flex items-center justify-between rounded-2xl border border-tint/[0.07] bg-tint/[0.02] px-5 py-4 transition-colors hover:border-tint/[0.16] hover:bg-tint/[0.04]"
                  >
                    <span className="font-medium text-strong">{c.name}</span>
                    <span className="flex shrink-0 items-center gap-2.5 text-sm text-faint">
                      <span className="num">{c.count}</span>
                      <span className="transition-transform group-hover:translate-x-0.5 group-hover:text-strong">
                        →
                      </span>
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* RESULTS STATE */}
        {qNorm && (matchedBrokers.length > 0 || matchedDocs.length > 0) && (
          <div>
            <p className="text-sm text-muted">
              Tìm thấy <b className="num text-strong">{matchedBrokers.length + matchedDocs.length}</b> kết quả cho{' '}
              <b className="text-strong">"{query}"</b>
            </p>

            {/* Category Filter Chips */}
            {categoriesInResults.length > 1 && (
              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setCatFilter('all')}
                  className={`cursor-pointer rounded-full border px-3 py-1 text-xs font-medium ${
                    catFilter === 'all'
                      ? 'border-transparent bg-inverse text-on-inverse'
                      : 'border-tint/10 bg-tint/[0.03] text-soft'
                  }`}
                >
                  Tất cả ({matchedDocs.length})
                </button>
                {categoriesInResults.map(([cat, count]) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCatFilter(cat)}
                    className={`cursor-pointer rounded-full border px-3 py-1 text-xs font-medium ${
                      catFilter === cat
                        ? 'border-transparent bg-inverse text-on-inverse'
                        : 'border-tint/10 bg-tint/[0.03] text-soft'
                    }`}
                  >
                    {cat} ({count})
                  </button>
                ))}
              </div>
            )}

            {/* Matched Brokers */}
            {matchedBrokers.length > 0 && (
              <div className="mt-5 grid gap-2.5 sm:grid-cols-2">
                {matchedBrokers.map((b) => (
                  <Link
                    key={b.id}
                    to={`/${b.slug}`}
                    className="glass glass-hover flex items-center gap-3.5 !rounded-2xl p-3.5"
                  >
                    <BrokerBadge
                      name={b.name}
                      shortCode={b.shortCode}
                      bg={b.brandBg}
                      fg={b.brandFg}
                      size={42}
                      radius={10}
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-display font-semibold text-strong">
                        Sàn {b.name}
                      </p>
                      <p className="truncate text-xs text-muted">
                        Điểm tổng hợp: <b className="num text-accent">{b.overallScore.toFixed(1)}/5</b> ·{' '}
                        {b.licenses[0]}
                      </p>
                    </div>
                    <span className="text-muted">→</span>
                  </Link>
                ))}
              </div>
            )}

            {/* Matched Articles / Lessons / Books */}
            {filteredDocs.length > 0 && (
              <ol className="mt-5 divide-y divide-tint/[0.06] rounded-[20px] border border-tint/[0.08] bg-card/70 px-2">
                {filteredDocs.map((doc) => (
                  <li key={doc.slug}>
                    <Link
                      to={doc.slug}
                      className="group block rounded-2xl px-4 py-4 transition-colors hover:bg-tint/[0.04]"
                    >
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="tag">{doc.category}</span>
                        <span className="num text-faint">{doc.meta}</span>
                      </div>
                      <p className="mt-1 font-display text-[1.05rem] font-semibold text-strong transition-colors group-hover:text-accent">
                        {doc.title}
                      </p>
                      <p className="mt-1 line-clamp-2 text-sm text-muted">{doc.excerpt}</p>
                    </Link>
                  </li>
                ))}
              </ol>
            )}
          </div>
        )}

        {/* EMPTY STATE */}
        {qNorm && matchedBrokers.length === 0 && matchedDocs.length === 0 && (
          <div className="py-10 text-center">
            <p className="font-display text-lg font-semibold text-strong">
              Không tìm thấy kết quả cho "{query}"
            </p>
            <p className="mx-auto mt-2 max-w-md text-sm text-muted">
              Thử từ khóa ngắn hơn hoặc chọn một chủ đề phổ biến bên dưới.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-2">
              {HOT_KEYWORDS.slice(0, 6).map((kw) => (
                <button
                  key={kw}
                  type="button"
                  onClick={() => updateQuery(kw)}
                  className="cursor-pointer rounded-full border border-tint/10 bg-tint/[0.03] px-3.5 py-1.5 text-sm text-soft hover:border-accent/40 hover:text-strong"
                >
                  {kw}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </>
  );
};
