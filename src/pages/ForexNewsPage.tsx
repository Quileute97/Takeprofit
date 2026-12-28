import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useI18n } from '../i18n/I18nContext';

export interface MarketNewsInsight {
  ticker: string;
  sentiment: string;
  reasoning: string;
}

export interface ForexNewsItem {
  id?: string;
  news_url: string;
  image_url: string;
  title: string;
  text: string;
  source_name: string;
  date: string;
  category?: string;
  topics: string[];
  sentiment: string;
  currency: string[];
  insights?: MarketNewsInsight[];
}

interface ForexNewsApiResponse {
  ok: boolean;
  mode: 'live' | 'error';
  provider: string;
  service?: string;
  updated_at?: string;
  total_matched?: number;
  count?: number;
  message?: string;
  data: ForexNewsItem[];
  server_time: string;
}

const CATEGORY_FILTERS = [
  { id: 'all', labelEn: 'All Market', labelVi: 'Tất cả' },
  { id: 'macro', labelEn: 'Macro', labelVi: 'Vĩ mô' },
  { id: 'forex', labelEn: 'Forex', labelVi: 'Forex' },
  { id: 'commodities', labelEn: 'Commodities', labelVi: 'Hàng hóa' },
  { id: 'crypto', labelEn: 'Crypto', labelVi: 'Crypto' },
  { id: 'equities', labelEn: 'Equities', labelVi: 'Chứng khoán' },
];

const SENTIMENT_FILTERS = [
  { id: 'all', labelEn: 'All Sentiment', labelVi: 'Tất cả tâm lý' },
  { id: 'positive', labelEn: 'Positive', labelVi: 'Tích cực' },
  { id: 'neutral', labelEn: 'Neutral', labelVi: 'Trung lập' },
  { id: 'negative', labelEn: 'Negative', labelVi: 'Tiêu cực' },
];

const PAGE_SIZE = 12;

function formatRelativeTime(dateStr: string, isVi: boolean): string {
  const parsed = Date.parse(dateStr);
  if (Number.isNaN(parsed)) return dateStr;
  const diffMin = Math.max(0, Math.floor((Date.now() - parsed) / 60000));
  if (diffMin < 1) return isVi ? 'Vừa xong' : 'Just now';
  if (diffMin < 60) return isVi ? `${diffMin} phút trước` : `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return isVi ? `${diffHr} giờ trước` : `${diffHr}h ago`;
  return new Date(parsed).toLocaleDateString(isVi ? 'vi-VN' : 'en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function sentimentBadgeClass(sentiment: string): string {
  const s = sentiment.toLowerCase();
  if (s === 'positive') {
    return 'border-emerald-400/35 bg-emerald-400/12 text-emerald-300';
  }
  if (s === 'negative') {
    return 'border-rose-400/35 bg-rose-400/12 text-rose-300';
  }
  return 'border-accent/25 bg-brand/12 text-soft';
}

export const ForexNewsPage: React.FC = () => {
  const { locale, lp } = useI18n();
  const isVi = locale === 'vi';

  const [category, setCategory] = useState('all');
  const [sentiment, setSentiment] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [response, setResponse] = useState<ForexNewsApiResponse | null>(null);

  const fetchNews = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      params.set('limit', '50');
      if (category !== 'all') params.set('category', category);
      if (sentiment !== 'all') params.set('sentiment', sentiment);

      const res = await fetch(`/api/v1/forex-news?${params.toString()}`);
      const json = (await res.json()) as ForexNewsApiResponse;
      if (!res.ok || !json.ok) {
        throw new Error(json.message || `HTTP ${res.status}`);
      }
      setResponse(json);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load Market News feed');
    } finally {
      setLoading(false);
    }
  }, [category, sentiment]);

  useEffect(() => {
    void fetchNews();
  }, [fetchNews]);

  const filteredItems = useMemo(() => {
    const list = response?.data || [];
    const q = searchQuery.trim().toLowerCase();
    if (!q) return list;
    return list.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.text.toLowerCase().includes(q) ||
        item.source_name.toLowerCase().includes(q) ||
        item.currency.some((c) => c.toLowerCase().includes(q)) ||
        item.topics.some((t) => t.toLowerCase().includes(q))
    );
  }, [response?.data, searchQuery]);

  const totalPages = Math.max(1, Math.ceil(filteredItems.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageItems = filteredItems.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  return (
    <div className="relative min-h-screen pb-24 pt-28 sm:pt-32">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[480px] overflow-hidden" aria-hidden="true">
        <div className="ft-hero-dome absolute inset-0" />
        <div className="grid-bg" />
      </div>

      <div className="relative mx-auto max-w-[1240px] px-5 sm:px-8">
        {/* Hero Header */}
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-2 rounded-full border border-emerald-400/35 bg-emerald-400/10 px-3.5 py-1 font-mono text-xs font-bold uppercase tracking-wider text-emerald-300">
                <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400 shadow-[0_0_8px_#4ade80]" />
                LIVE · MARKET &amp; FOREX NEWS
              </span>
              {response?.updated_at && (
                <span className="font-mono text-xs text-muted">
                  {isVi ? 'Cập nhật:' : 'Updated:'}{' '}
                  {new Date(response.updated_at).toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </span>
              )}
              {response?.count !== undefined && (
                <span className="rounded-full border border-accent/25 bg-brand/15 px-2.5 py-0.5 font-mono text-[11px] font-bold text-accent">
                  {filteredItems.length} {isVi ? 'bản tin' : 'articles'}
                </span>
              )}
            </div>

            <h1 className="text-grad tight mt-4 text-3xl font-extrabold leading-[1.08] sm:text-5xl">
              {isVi ? 'Tin Tức Thị Trường & Tâm Lý AI' : 'Live Market News & AI Sentiment Wire'}
            </h1>
            <p className="mt-3 text-base leading-relaxed text-muted">
              {isVi
                ? 'Cập nhật trực tiếp 50 bản tin mới nhất về Vĩ mô, Forex, Hàng hóa, Crypto & Chứng khoán kèm phân tích tâm lý AI theo từng mã tài sản.'
                : 'Real-time global market wire aggregating Macro, Forex, Commodities, Crypto & Equities with automated AI sentiment analysis per ticker.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => void fetchNews()}
              disabled={loading}
              className="btn btn-primary !py-2.5 !text-sm disabled:opacity-60"
            >
              <span>{loading ? (isVi ? 'Đang tải...' : 'Refreshing...') : isVi ? 'Làm mới tin' : 'Refresh Wire'}</span>
            </button>
            <Link to={lp('/macro-terminal')} className="btn btn-ghost !py-2.5 !text-sm">
              Macro Terminal →
            </Link>
          </div>
        </div>

        {/* Filter Bar: Category + Sentiment + Search */}
        <div className="glass mt-8 p-4 sm:p-5">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            {/* Category Pills */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 lg:pb-0">
              {CATEGORY_FILTERS.map((item) => {
                const active = category === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setCategory(item.id);
                      setPage(1);
                    }}
                    className={`shrink-0 cursor-pointer rounded-full border px-3.5 py-1.5 font-mono text-xs font-bold transition ${
                      active
                        ? 'border-accent bg-brand text-white shadow-[0_0_20px_-4px_rgba(124,58,237,0.75)]'
                        : 'border-line bg-bg/60 text-soft hover:border-accent/40 hover:text-strong'
                    }`}
                  >
                    {isVi ? item.labelVi : item.labelEn}
                  </button>
                );
              })}
            </div>

            {/* Sentiment + Search */}
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-1 rounded-full border border-line bg-bg/60 p-1">
                {SENTIMENT_FILTERS.map((s) => {
                  const active = sentiment === s.id;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => {
                        setSentiment(s.id);
                        setPage(1);
                      }}
                      className={`cursor-pointer rounded-full px-2.5 py-1 text-xs font-semibold transition ${
                        active ? 'bg-brand text-white' : 'text-muted hover:text-strong'
                      }`}
                    >
                      {isVi ? s.labelVi : s.labelEn}
                    </button>
                  );
                })}
              </div>

              <input
                type="search"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setPage(1);
                }}
                placeholder={isVi ? 'Tìm theo mã, tiêu đề...' : 'Search ticker or headline...'}
                className="w-full rounded-full border border-line bg-bg/70 px-4 py-1.5 text-sm text-strong outline-none focus:border-accent sm:w-56"
              />
            </div>
          </div>
        </div>

        {/* Error State */}
        {error && (
          <div className="mt-6 rounded-2xl border border-rose-400/35 bg-rose-400/10 p-5 text-sm text-rose-200">
            {error}
          </div>
        )}

        {/* Loading Skeleton */}
        {loading ? (
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div key={idx} className="glass animate-pulse overflow-hidden p-5">
                <div className="aspect-[16/9] rounded-xl bg-tint/10" />
                <div className="mt-4 h-4 w-24 rounded bg-tint/10" />
                <div className="mt-3 h-5 w-full rounded bg-tint/10" />
                <div className="mt-2 h-5 w-3/4 rounded bg-tint/10" />
                <div className="mt-4 h-12 w-full rounded bg-tint/5" />
              </div>
            ))}
          </div>
        ) : pageItems.length === 0 ? (
          <div className="glass mt-8 p-12 text-center">
            <p className="font-display text-lg font-bold text-strong">
              {isVi ? 'Không tìm thấy bản tin phù hợp' : 'No matching headlines found'}
            </p>
            <p className="mt-2 text-sm text-muted">
              {isVi
                ? 'Hãy thử chuyển sang mục "Tất cả" hoặc xóa bộ lọc tìm kiếm.'
                : 'Try switching back to All Market or clearing your search filter.'}
            </p>
          </div>
        ) : (
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {pageItems.map((item, idx) => {
              const primaryInsight = item.insights?.[0];
              return (
                <article
                  key={item.id || `${item.news_url}-${idx}`}
                  className="glass glass-hover spot group flex flex-col overflow-hidden"
                >
                  <div className="relative aspect-[16/9] overflow-hidden border-b border-line bg-card-2">
                    {item.image_url ? (
                      <img
                        src={item.image_url}
                        alt={item.title}
                        loading="lazy"
                        onError={(e) => {
                          (e.currentTarget as HTMLImageElement).style.display = 'none';
                        }}
                        className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-brand/25 via-card to-royal/15 font-mono text-xs font-bold uppercase tracking-widest text-accent">
                        {item.category || 'MARKET WIRE'}
                      </div>
                    )}
                    <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
                      <span
                        className={`rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase backdrop-blur-md ${sentimentBadgeClass(
                          item.sentiment
                        )}`}
                      >
                        {item.sentiment || 'Neutral'}
                      </span>
                      {item.category && (
                        <span className="rounded-full border border-accent/35 bg-black/70 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase text-accent backdrop-blur-md">
                          {item.category}
                        </span>
                      )}
                      {item.currency.slice(0, 2).map((c) => (
                        <span
                          key={c}
                          className="rounded-full border border-white/15 bg-black/70 px-2.5 py-0.5 font-mono text-[10px] font-bold text-white backdrop-blur-md"
                        >
                          ${c}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-1 flex-col p-5">
                    <div className="flex items-center justify-between gap-2 font-mono text-[11px] text-muted">
                      <span className="truncate font-semibold text-accent">{item.source_name}</span>
                      <span className="shrink-0">{formatRelativeTime(item.date, isVi)}</span>
                    </div>

                    <h2 className="mt-2.5 line-clamp-2 font-display text-lg font-bold leading-snug text-strong transition-colors group-hover:text-accent">
                      <a href={item.news_url || '#'} target="_blank" rel="noopener noreferrer">
                        {item.title}
                      </a>
                    </h2>

                    <p className="mt-2.5 line-clamp-3 text-sm leading-relaxed text-muted">{item.text}</p>

                    {primaryInsight?.reasoning && (
                      <div className="mt-3.5 rounded-xl border border-accent/20 bg-brand/[0.08] p-3 text-xs leading-relaxed text-soft">
                        <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-accent">
                          AI Sentiment · {primaryInsight.ticker || item.category}
                        </span>
                        <p className="mt-1 line-clamp-2">{primaryInsight.reasoning}</p>
                      </div>
                    )}

                    <div className="mt-auto flex items-center justify-between gap-2 pt-5">
                      <div className="flex flex-wrap gap-1.5">
                        {item.topics.slice(0, 2).map((topic) => (
                          <span
                            key={topic}
                            className="rounded-md border border-line bg-bg/70 px-2 py-0.5 font-mono text-[10px] text-soft"
                          >
                            #{topic}
                          </span>
                        ))}
                      </div>
                      <a
                        href={item.news_url || '#'}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="shrink-0 font-display text-xs font-bold text-accent hover:text-white"
                      >
                        {isVi ? 'Đọc chi tiết ↗' : 'Read source ↗'}
                      </a>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="mt-10 flex items-center justify-between">
            <button
              type="button"
              disabled={safePage <= 1 || loading}
              onClick={() => {
                setPage((p) => Math.max(1, p - 1));
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="btn btn-ghost !py-2 !text-sm disabled:opacity-40"
            >
              ← {isVi ? 'Trang trước' : 'Previous'}
            </button>
            <span className="font-mono text-xs font-semibold text-muted">
              {isVi ? `Trang ${safePage} / ${totalPages}` : `Page ${safePage} / ${totalPages}`}
            </span>
            <button
              type="button"
              disabled={safePage >= totalPages || loading}
              onClick={() => {
                setPage((p) => Math.min(totalPages, p + 1));
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="btn btn-ghost !py-2 !text-sm disabled:opacity-40"
            >
              {isVi ? 'Trang sau' : 'Next'} →
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
