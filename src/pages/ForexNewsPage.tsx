import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useI18n } from '../i18n/I18nContext';

export interface ForexNewsItem {
  news_url: string;
  image_url: string;
  title: string;
  text: string;
  source_name: string;
  date: string;
  topics: string[];
  sentiment: string;
  type: string;
  currency: string[];
}

interface ForexNewsApiResponse {
  ok: boolean;
  mode: 'live' | 'demo_fallback';
  configured: boolean;
  provider: string;
  message?: string;
  page: number;
  items: number;
  total_pages?: number | null;
  data: ForexNewsItem[];
  server_time: string;
}

const PAIR_FILTERS = [
  { id: '', label: 'All Market' },
  { id: 'EUR-USD', label: 'EUR/USD' },
  { id: 'GBP-USD', label: 'GBP/USD' },
  { id: 'XAU-USD', label: 'XAU/USD' },
  { id: 'USD-JPY', label: 'USD/JPY' },
  { id: 'AUD-USD', label: 'AUD/USD' },
  { id: 'USD-CAD', label: 'USD/CAD' },
  { id: 'USD-CHF', label: 'USD/CHF' },
];

const SENTIMENT_FILTERS = [
  { id: '', labelEn: 'All Sentiment', labelVi: 'Tất cả tâm lý' },
  { id: 'positive', labelEn: 'Positive', labelVi: 'Tích cực' },
  { id: 'neutral', labelEn: 'Neutral', labelVi: 'Trung lập' },
  { id: 'negative', labelEn: 'Negative', labelVi: 'Tiêu cực' },
];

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

  const [pair, setPair] = useState('');
  const [sentiment, setSentiment] = useState('');
  const [page, setPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [response, setResponse] = useState<ForexNewsApiResponse | null>(null);

  // Optional browser-local token test for admins before setting Cloudflare Worker Secret
  const [showTokenBox, setShowTokenBox] = useState(false);
  const [customToken, setCustomToken] = useState(() => {
    try {
      return localStorage.getItem('tp_forexnews_token') || '';
    } catch {
      return '';
    }
  });

  const fetchNews = useCallback(
    async (overrideToken?: string) => {
      setLoading(true);
      setError(null);
      try {
        const params = new URLSearchParams();
        if (pair) {
          params.set('currencypair', pair);
        } else {
          params.set('section', 'general');
        }
        if (sentiment) params.set('sentiment', sentiment);
        params.set('items', '12');
        params.set('page', String(page));

        const headers: Record<string, string> = {};
        const tk = (overrideToken ?? customToken).trim();
        if (tk) headers['X-Forex-News-Token'] = tk;

        const res = await fetch(`/api/v1/forex-news?${params.toString()}`, { headers });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const json = (await res.json()) as ForexNewsApiResponse;
        setResponse(json);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load Forex News feed');
      } finally {
        setLoading(false);
      }
    },
    [customToken, page, pair, sentiment]
  );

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
        item.currency.some((c) => c.toLowerCase().includes(q))
    );
  }, [response?.data, searchQuery]);

  const handleSaveCustomToken = (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (customToken.trim()) {
        localStorage.setItem('tp_forexnews_token', customToken.trim());
      } else {
        localStorage.removeItem('tp_forexnews_token');
      }
    } catch {}
    setShowTokenBox(false);
    void fetchNews(customToken);
  };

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
              <span className="inline-flex items-center gap-2 rounded-full border border-accent/30 bg-brand/15 px-3.5 py-1 font-mono text-xs font-bold uppercase tracking-wider text-accent">
                <span
                  className={`h-2 w-2 rounded-full ${
                    response?.mode === 'live'
                      ? 'animate-pulse bg-emerald-400 shadow-[0_0_8px_#4ade80]'
                      : 'bg-amber-300'
                  }`}
                />
                {response?.mode === 'live' ? 'LIVE · FOREXNEWSAPI.COM' : 'FOREX NEWS WIRE'}
              </span>
              {response?.server_time && (
                <span className="font-mono text-xs text-muted">
                  {isVi ? 'Cập nhật:' : 'Synced:'}{' '}
                  {new Date(response.server_time).toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </span>
              )}
            </div>

            <h1 className="text-grad tight mt-4 text-3xl font-extrabold leading-[1.08] sm:text-5xl">
              {isVi ? 'Tin Tức Forex & Tâm Lý Thị Trường' : 'Live Forex News & Sentiment Wire'}
            </h1>
            <p className="mt-3 text-base leading-relaxed text-muted">
              {isVi
                ? 'Theo dõi tin tức vĩ mô, quyết định lãi suất NHTW và chỉ báo tâm lý (Positive / Negative / Neutral) theo từng cặp tiền tệ từ Forex News API.'
                : 'Real-time FX headlines, central bank catalysts, and automated market sentiment across EUR/USD, GBP/USD, XAU/USD, and USD/JPY via Forex News API.'}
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
            <button
              type="button"
              onClick={() => setShowTokenBox((v) => !v)}
              className="btn btn-ghost !py-2.5 !text-sm"
            >
              🔑 {isVi ? 'Cấu hình API Token' : 'API Token'}
            </button>
            <Link to={lp('/macro-terminal')} className="btn btn-ghost !py-2.5 !text-sm">
              Macro Terminal →
            </Link>
          </div>
        </div>

        {/* Status Banner when Worker Secret is not yet configured */}
        {response && response.mode === 'demo_fallback' && (
          <div className="mt-6 rounded-2xl border border-amber-400/30 bg-amber-400/10 px-4 py-3.5 text-sm text-amber-100">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <p className="leading-relaxed">
                <strong className="font-semibold text-amber-300">
                  {isVi ? 'Chế độ bản tin mẫu (Demo Feed):' : 'Preview Feed Active:'}
                </strong>{' '}
                {isVi
                  ? 'Để bật dữ liệu trực tiếp cho toàn bộ người dùng từ forexnewsapi.com, hãy thêm Secret '
                  : 'To enable live global headlines from forexnewsapi.com, add the Cloudflare Worker secret '}
                <code className="rounded bg-black/40 px-1.5 py-0.5 font-mono text-xs text-amber-200">
                  FOREX_NEWS_API_TOKEN
                </code>
                {isVi
                  ? ' trên Cloudflare Dashboard (hoặc bấm "Cấu hình API Token" để test ngay).'
                  : ' (or click "API Token" to test locally right now).'}
              </p>
              <button
                type="button"
                onClick={() => setShowTokenBox(true)}
                className="shrink-0 cursor-pointer rounded-full border border-amber-300/40 bg-amber-300/15 px-3.5 py-1.5 font-mono text-xs font-bold text-amber-200 hover:bg-amber-300/25"
              >
                {isVi ? 'Nhập Token test' : 'Test Token'}
              </button>
            </div>
          </div>
        )}

        {/* Collapsible Local Token Tester */}
        {showTokenBox && (
          <form
            onSubmit={handleSaveCustomToken}
            className="glass mt-5 flex flex-col gap-3 p-5 sm:flex-row sm:items-end"
          >
            <div className="flex-1">
              <label className="block font-mono text-xs font-semibold uppercase tracking-wider text-accent">
                ForexNewsAPI.com Token (Test Local / Browser)
              </label>
              <input
                type="password"
                value={customToken}
                onChange={(e) => setCustomToken(e.target.value)}
                placeholder="Paste your forexnewsapi.com API token..."
                className="mt-2 w-full rounded-xl border border-line-strong bg-bg/80 px-4 py-2.5 font-mono text-sm text-strong outline-none focus:border-accent"
              />
              <p className="mt-1.5 text-xs text-muted">
                {isVi
                  ? 'Khuyến nghị cho Production: chạy lệnh `npx wrangler secret put FOREX_NEWS_API_TOKEN` để lưu bảo mật trên Cloudflare Edge.'
                  : 'Recommended for Production: run `npx wrangler secret put FOREX_NEWS_API_TOKEN` to store securely on Cloudflare Edge.'}
              </p>
            </div>
            <div className="flex gap-2">
              <button type="submit" className="btn btn-primary !py-2.5 !text-sm">
                {isVi ? 'Áp dụng & Tải Live' : 'Apply & Fetch Live'}
              </button>
              {customToken && (
                <button
                  type="button"
                  onClick={() => {
                    setCustomToken('');
                    try {
                      localStorage.removeItem('tp_forexnews_token');
                    } catch {}
                    void fetchNews('');
                  }}
                  className="btn btn-ghost !py-2.5 !text-sm"
                >
                  {isVi ? 'Xóa' : 'Clear'}
                </button>
              )}
            </div>
          </form>
        )}

        {/* Filter Bar: Pairs + Sentiment + Search */}
        <div className="glass mt-8 p-4 sm:p-5">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            {/* Currency Pair Pills */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 lg:pb-0">
              {PAIR_FILTERS.map((item) => {
                const active = pair === item.id;
                return (
                  <button
                    key={item.id || 'all'}
                    type="button"
                    onClick={() => {
                      setPair(item.id);
                      setPage(1);
                    }}
                    className={`shrink-0 cursor-pointer rounded-full border px-3.5 py-1.5 font-mono text-xs font-bold transition ${
                      active
                        ? 'border-accent bg-brand text-white shadow-[0_0_20px_-4px_rgba(124,58,237,0.75)]'
                        : 'border-line bg-bg/60 text-soft hover:border-accent/40 hover:text-strong'
                    }`}
                  >
                    {item.label}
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
                      key={s.id || 'all-s'}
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
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={isVi ? 'Lọc nhanh tiêu đề...' : 'Filter headlines...'}
                className="w-full rounded-full border border-line bg-bg/70 px-4 py-1.5 text-sm text-strong outline-none focus:border-accent sm:w-52"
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
        ) : filteredItems.length === 0 ? (
          <div className="glass mt-8 p-12 text-center">
            <p className="font-display text-lg font-bold text-strong">
              {isVi ? 'Không tìm thấy bản tin phù hợp' : 'No matching headlines found'}
            </p>
            <p className="mt-2 text-sm text-muted">
              {isVi
                ? 'Hãy thử chuyển sang cặp tiền tệ khác hoặc xóa bộ lọc tâm lý.'
                : 'Try switching to All Market or clearing the sentiment filter.'}
            </p>
          </div>
        ) : (
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filteredItems.map((item, idx) => {
              const isExternal = item.news_url.startsWith('http') && !item.news_url.includes('takeprofit.cloud');
              return (
                <article
                  key={`${item.news_url}-${idx}`}
                  className="glass glass-hover spot group flex flex-col overflow-hidden"
                >
                  <div className="relative aspect-[16/9] overflow-hidden border-b border-line bg-card-2">
                    {item.image_url ? (
                      <img
                        src={item.image_url}
                        alt={item.title}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-brand/25 to-royal/10 font-mono text-xs font-bold text-accent">
                        FOREX NEWS WIRE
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
                      {item.currency.slice(0, 2).map((c) => (
                        <span
                          key={c}
                          className="rounded-full border border-white/15 bg-black/65 px-2.5 py-0.5 font-mono text-[10px] font-bold text-white backdrop-blur-md"
                        >
                          {c.replace('-', '/')}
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
                      <a
                        href={item.news_url || '#'}
                        target={isExternal ? '_blank' : undefined}
                        rel={isExternal ? 'noopener noreferrer' : undefined}
                      >
                        {item.title}
                      </a>
                    </h2>

                    <p className="mt-2.5 line-clamp-3 text-sm leading-relaxed text-muted">{item.text}</p>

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
                        target={isExternal ? '_blank' : undefined}
                        rel={isExternal ? 'noopener noreferrer' : undefined}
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
        <div className="mt-10 flex items-center justify-between">
          <button
            type="button"
            disabled={page <= 1 || loading}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="btn btn-ghost !py-2 !text-sm disabled:opacity-40"
          >
            ← {isVi ? 'Trang trước' : 'Previous'}
          </button>
          <span className="font-mono text-xs font-semibold text-muted">
            {isVi ? `Trang ${page}` : `Page ${page}`}
            {response?.total_pages ? ` / ${response.total_pages}` : ''}
          </span>
          <button
            type="button"
            disabled={loading || (response?.total_pages ? page >= response.total_pages : filteredItems.length < 12)}
            onClick={() => setPage((p) => p + 1)}
            className="btn btn-ghost !py-2 !text-sm disabled:opacity-40"
          >
            {isVi ? 'Trang sau' : 'Next'} →
          </button>
        </div>
      </div>
    </div>
  );
};
