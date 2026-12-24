import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { BookCoverArt } from '../components/Visuals';
import { BOOKS } from '../data/books';
import { useI18n } from '../i18n/I18nContext';

export const BooksPage: React.FC = () => {
  const { locale, lp } = useI18n();
  const isVi = locale === 'vi';
  const [filter, setFilter] = useState<string>('all');

  const tabs = [
    { id: 'all', label: isVi ? 'Tất cả sách' : 'All Books' },
    { id: 'tam-ly', label: isVi ? 'Tâm lý giao dịch' : 'Trading Psychology' },
    { id: 'ky-thuat', label: isVi ? 'Hệ thống giao dịch' : 'Trading Systems' },
    { id: 'chung-khoan', label: isVi ? 'Đầu tư chứng khoán' : 'Equities & Momentum' },
    { id: 'kinh-dien', label: isVi ? 'Tiểu sử & Kinh điển' : 'Market Classics' },
  ];

  const visibleBooks =
    filter === 'all' ? BOOKS : BOOKS.filter((b) => b.category === filter);

  const fanBooks = BOOKS.slice(0, 5);

  return (
    <>
      {/* Hero with Desktop Fanned Book Showcase */}
      <section className="relative overflow-hidden">
        <div
          className="pointer-events-none absolute inset-0 [mask-image:linear-gradient(to_bottom,#000_55%,transparent)]"
          aria-hidden="true"
        >
          <div className="aurora aurora-soft" />
          <div className="grid-bg" />
        </div>

        <div className="relative mx-auto grid max-w-[1240px] items-center gap-10 px-5 pb-14 pt-28 sm:px-8 sm:pb-16 sm:pt-32 lg:grid-cols-[minmax(0,1fr)_470px]">
          <div>
            <nav className="flex items-center gap-1.5 text-[0.84rem] text-muted" aria-label="Breadcrumb" data-hero="">
              <Link to={lp('/')} className="transition-colors hover:text-strong">
                {isVi ? 'Trang chủ' : 'Home'}
              </Link>
              <span className="text-faint">›</span>
              <span className="rounded-full bg-brand/15 px-2.5 py-0.5 font-medium text-accent">
                {isVi ? 'Review sách' : 'Book Reviews'}
              </span>
            </nav>

            <h1
              className="text-grad tight mt-5 text-[min(2.35rem,9vw)] font-bold leading-[1.12] sm:text-5xl lg:text-[3.1rem]"
              data-hero=""
              style={{ '--d': '60ms' } as React.CSSProperties}
            >
              {isVi ? (
                <>
                  Review sách
                  <br />
                  <span className="text-aurora accent-line">tài chính và trading.</span>
                </>
              ) : (
                <>
                  Essential books on
                  <br />
                  <span className="text-aurora accent-line">trading &amp; macro markets.</span>
                </>
              )}
            </h1>

            <p
              className="mt-5 max-w-[560px] text-[1.02rem] leading-relaxed text-muted sm:text-[1.08rem]"
              data-hero=""
              style={{ '--d': '120ms' } as React.CSSProperties}
            >
              {isVi
                ? 'Những cuốn sách kinh điển về tâm lý giao dịch, hệ thống quản lý vốn và đầu tư chứng khoán kèm bài học cốt lõi.'
                : 'Timeless classics on probabilistic mindset, systematic risk management, and Wall Street speculation — distilled into actionable trading takeaways.'}
            </p>

            <ul
              className="mt-7 flex flex-wrap gap-x-6 gap-y-2.5 text-[0.86rem] text-soft"
              data-hero=""
              style={{ '--d': '180ms' } as React.CSSProperties}
            >
              <li className="flex items-center gap-2">
                <span className="text-star">★</span> Verified Goodreads ratings
              </li>
              <li className="flex items-center gap-2">
                <span className="text-accent">✓</span> Core takeaways &amp; risk rules distilled
              </li>
              <li className="flex items-center gap-2">
                <span className="text-accent">📚</span> Official editions on Amazon &amp; Goodreads
              </li>
            </ul>
          </div>

          {/* 5-Book Fan Display (Desktop) */}
          <div className="relative hidden h-[300px] lg:block" data-hero="" style={{ '--d': '140ms' } as React.CSSProperties}>
            {fanBooks.map((book, idx) => {
              const offset = idx - 2;
              return (
                <a
                  key={book.id}
                  href={`#${book.id}`}
                  className="fan-item absolute bottom-2 left-1/2"
                  style={{ '--i': offset } as React.CSSProperties}
                  aria-label={`Book review: ${book.title}`}
                >
                  <div className="aspect-[2/3] w-full overflow-hidden rounded-xl border border-tint/15 bg-card-2 shadow-[0_24px_48px_-14px_rgba(0,0,0,0.9)]">
                    <BookCoverArt book={book} />
                  </div>
                </a>
              );
            })}
          </div>
        </div>
      </section>

      {/* Filter Chips & Detailed Book Cards */}
      <section className="mx-auto max-w-[1240px] px-5 sm:px-8">
        <div className="mb-8 flex flex-wrap gap-2">
          {tabs.map((t) => {
            const active = filter === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setFilter(t.id)}
                className={`cursor-pointer rounded-full border px-4 py-2 text-sm transition-all ${
                  active
                    ? 'border-transparent bg-inverse font-semibold text-on-inverse'
                    : 'border-tint/10 bg-tint/[0.03] text-soft hover:border-tint/25 hover:text-strong'
                }`}
              >
                {t.label}
              </button>
            );
          })}
        </div>

        <div className="space-y-6">
          {visibleBooks.map((book) => (
            <article
              key={book.id}
              id={book.id}
              className="glass spot scroll-mt-28 p-6 sm:p-8"
            >
              <div className="grid gap-7 sm:grid-cols-[180px_minmax(0,1fr)] lg:grid-cols-[210px_minmax(0,1fr)] lg:gap-10">
                <div className="mx-auto w-[165px] sm:w-full">
                  <div className="aspect-[2/3] overflow-hidden rounded-xl border border-tint/15 bg-card-2 shadow-[0_24px_50px_-18px_rgba(0,0,0,0.85)]">
                    <BookCoverArt book={book} />
                  </div>
                </div>

                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2.5 text-xs">
                    <span className="tag">{book.categoryLabel}</span>
                    <span className="text-faint">·</span>
                    <span className="inline-flex items-center gap-1 rounded-full border border-tint/10 bg-tint/[0.04] px-2.5 py-0.5 text-soft">
                      <span className="text-star">★</span>
                      <b className="num text-strong">{book.goodreadsScore}</b>
                      <span className="text-muted">({book.goodreadsRatings} Goodreads ratings)</span>
                    </span>
                    <span className="num text-muted">· {book.pages} pages</span>
                  </div>

                  <h2 className="mt-3 font-display text-2xl font-bold text-strong sm:text-3xl">
                    {book.title}
                  </h2>
                  <p className="mt-1 text-sm text-muted">
                    Author: <strong className="text-soft">{book.author}</strong> ·{' '}
                    <em>{book.originalTitle}</em>
                  </p>

                  <p className="mt-4 font-display text-[1.05rem] font-medium text-ink">
                    “{book.tagline}”
                  </p>
                  <p className="mt-2.5 leading-relaxed text-soft">{book.summary}</p>

                  <div className="mt-5 rounded-2xl border border-line bg-tint/[0.025] p-4 sm:p-5">
                    <p className="font-display text-sm font-semibold text-strong">
                      {isVi ? '3 bài học cốt lõi:' : '3 Key Trading Takeaways:'}
                    </p>
                    <ul className="mt-2.5 space-y-2 text-[0.93rem] text-soft">
                      {book.keyTakeaways.map((k) => (
                        <li key={k} className="flex gap-2.5">
                          <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                          <span>{k}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <p className="text-sm text-muted">
                      <strong className="text-soft">{isVi ? 'Ai nên đọc:' : 'Best For:'}</strong>{' '}
                      {book.whoShouldRead}
                    </p>
                    <div className="flex shrink-0 flex-wrap gap-2.5">
                      <a
                        href={`https://www.amazon.com/s?k=${encodeURIComponent(`${book.title} ${book.author}`)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn-primary !px-4 !py-2 !text-sm"
                      >
                        Amazon ↗
                      </a>
                      <a
                        href={`https://www.goodreads.com/search?q=${encodeURIComponent(book.title)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn-ghost !px-4 !py-2 !text-sm"
                      >
                        Goodreads ↗
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>
    </>
  );
};
