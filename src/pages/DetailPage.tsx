import React, { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ARTICLES, findArticleBySlug, type Article } from '../data/articles';
import { BROKERS, type Broker } from '../data/brokers';
import { FOREX_101_CHAPTERS } from '../data/course';
import { ArticleVisual, BrokerBadge, DaoTraderCard } from '../components/Visuals';
import { buildCanonicalUrl } from '../config/site';
import { useI18n } from '../i18n/I18nContext';

const COURSE_STORAGE_KEY = 'sinvest-forex101-done';

export const DetailPage: React.FC<{ brokerAliasId?: string }> = ({ brokerAliasId }) => {
  const { t, lp } = useI18n();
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
      return BROKERS.find((b) => b.id === brokerAliasId);
    }
    return BROKERS.find(
      (b) => b.slug === cleanSlug || `danh-gia-san-${b.id}` === cleanSlug || b.id === cleanSlug
    );
  }, [brokerAliasId, cleanSlug]);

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
    const found = findArticleBySlug(cleanSlug);
    if (found) return found;

    if (courseLessonInfo) {
      const { chapter, lesson } = courseLessonInfo.current;
      return {
        slug: lesson.slug,
        title: `${lesson.title} — Bài ${lesson.number} (Forex 101)`,
        excerpt: `Bài học số ${lesson.number} thuộc Chương ${chapter.number}: "${chapter.title}" trong lộ trình nhập môn Forex 101 miễn phí trên TAKEPROFIT (takeprofit.cloud).`,
        categorySlug: 'khoa-hoc-forex-cho-nguoi-moi-bat-dau',
        categoryName: 'Khóa học Forex 101',
        date: '7 tháng 12, 2026',
        readMinutes: lesson.readMinutes,
        author: 'TAKEPROFIT',
        authorRole: 'Giáo trình Forex 101',
        sourcesCount: 4,
        visualType: 'backtest',
        sections: [
          {
            id: '1-khai-niem-cot-loi',
            number: '01',
            heading: `1. Bản chất của "${lesson.title}" trong giao dịch thực tế`,
            paragraphs: [
              `Trong Chương ${chapter.number} (${chapter.title}), mục tiêu quan trọng nhất của bạn không phải là học thuộc lòng định nghĩa sách vở, mà là tính nhẩm và kiểm soát được tác động trực tiếp của khái niệm này lên số dư tài khoản trước khi bấm nút đặt lệnh.`,
              `Rất nhiều người mới bỏ qua phần kiến thức nền tảng ở giai đoạn đầu để nhảy thẳng vào tìm chỉ báo mua bán, dẫn đến đặt sai khối lượng lot, hiểu nhầm mức ký quỹ hoặc bị giãn spread quét dừng lỗ đáng tiếc.`,
            ],
          },
          {
            id: '2-vi-du-con-so-cu-the',
            number: '02',
            heading: '2. Ví dụ minh họa bằng con số cụ thể trên tài khoản 1.000 USD',
            paragraphs: [
              'Giả sử bạn đang thực hành trên tài khoản Demo hoặc Standard có số dư 1.000 USD và tuân thủ chặt chẽ hạn mức rủi ro 1% (= 10 USD) cho mỗi ý tưởng giao dịch:',
            ],
            bullets: [
              'Luôn xác định điểm dừng lỗ (Stop Loss) theo cấu trúc kỹ thuật trên biểu đồ trước, đo khoảng cách bao nhiêu pip.',
              'Lấy số tiền chấp nhận mất (10 USD) chia cho số pip dừng lỗ để ra khối lượng Lot cần vào.',
              'Kiểm tra tổng chi phí thực tế của lệnh = Spread + Commission + Swap (nếu giữ lệnh qua thời điểm chuyển phiên rạng sáng).',
            ],
          },
          {
            id: '3-bai-tap-thuc-hanh',
            number: '03',
            heading: '3. Checklist thực hành trước khi sang bài kế tiếp',
            paragraphs: [
              'Mở phần mềm MT5 hoặc WebTrader trên tài khoản Demo, tự tay thao tác và ghi lại kết quả vào sổ tay giao dịch của bạn. Sau khi hoàn tất, hãy nhấn nút "Đánh dấu đã học" bên dưới để lưu tiến độ vào khóa Forex 101.',
            ],
            callout: {
              title: 'Nguyên tắc an toàn vốn từ TAKEPROFIT',
              text: 'Không bao giờ thay đổi khối lượng lệnh dựa trên cảm giác "lệnh này chắc thắng". Mọi lệnh đều có xác suất thua như nhau nên rủi ro % phải giữ cố định.',
            },
          },
        ],
      };
    }

    return undefined;
  }, [broker, cleanSlug, courseLessonInfo]);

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
      BROKERS.filter((b) => b.status === 'active')
        .sort((a, b) => b.overallScore - a.overallScore)
        .findIndex((b) => b.id === broker.id) + 1;

    const tocItems = [
      { id: '1-tong-quan', num: '01', label: `Tổng quan về sàn ${broker.name}` },
      { id: '2-giay-phep', num: '02', label: `${broker.name} có uy tín không? Giấy phép` },
      { id: '3-uu-nhuoc-diem', num: '03', label: 'Ưu điểm & Hạn chế thực tế' },
      { id: '4-loai-tai-khoan', num: '04', label: 'Các loại tài khoản & Chi phí' },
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
              <nav aria-label="Đường dẫn" className="text-[0.84rem] text-muted">
                <ol className="flex flex-wrap items-center gap-1.5">
                  <li>
                    <Link to="/" className="hover:text-strong hover:underline">
                      Trang chủ
                    </Link>
                  </li>
                  <li className="opacity-60">›</li>
                  <li>
                    <Link to="/san" className="hover:text-strong hover:underline">
                      Bảng xếp hạng sàn
                    </Link>
                  </li>
                  <li className="opacity-60">›</li>
                  <li className="text-soft">Đánh giá sàn {broker.name}</li>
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
                        Hạng #{brokerRank} trên TAKEPROFIT
                      </span>
                    )}
                    {broker.status === 'warning' && (
                      <span className="rounded-full bg-star/20 px-2.5 py-0.5 text-xs font-semibold text-star">
                        Có cảnh báo đánh giá
                      </span>
                    )}
                    {broker.status === 'inactive' && (
                      <span className="rounded-full bg-rose/20 px-2.5 py-0.5 text-xs font-semibold text-rose">
                        Đã ngừng hoạt động
                      </span>
                    )}
                  </div>
                  <h1 className="mt-1.5 font-display text-2xl font-bold text-strong sm:text-4xl">
                    {broker.name} là gì? Đánh giá sàn {broker.name} chi tiết nhất
                  </h1>
                </div>
              </div>

              {/* Score Summary Glass Box */}
              <div className="glass mt-7 grid gap-4 p-5 sm:grid-cols-3">
                <div className="rounded-2xl border border-line bg-tint/[0.02] p-4">
                  <p className="text-xs text-muted">Điểm tổng hợp TAKEPROFIT</p>
                  <p className="num mt-1 font-display text-3xl font-bold text-accent">
                    {broker.overallScore.toFixed(1)}
                    <span className="text-sm font-normal text-faint"> / 5.0</span>
                  </p>
                  <p className="mt-1 text-xs text-faint">Trung bình cộng 2 nguồn độc lập</p>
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
                    {broker.tpReviews.toLocaleString('vi-VN')} đánh giá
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
                    {broker.fpaReviews.toLocaleString('vi-VN')} đánh giá
                  </p>
                </a>
              </div>

              {/* Official Trader & Sub-IB Partner Registration Box (IC Markets & FxPro) */}
              {(broker.traderRefUrl || broker.ibRefUrl) && (
                <div className="glass mt-6 space-y-4 border border-[#00e676]/35 bg-[#00e676]/[0.04] p-5 sm:p-6">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="font-mono text-xs font-bold tracking-wider text-[#00e676] uppercase">
                        ★ {t.ib.badge} ({broker.name})
                      </span>
                      <p className="mt-0.5 text-xs text-soft">
                        {t.ib.partnerIdLabel} <strong className="font-mono text-accent">{broker.partnerCode}</strong> · Link đăng ký trực tiếp chính chủ TAKEPROFIT
                      </p>
                    </div>
                    <Link
                      to={lp('/doi-tac-ib')}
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
                        rel="noopener noreferrer"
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
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-2 rounded-full border border-[#00e676]/50 bg-[#00e676]/20 px-5 py-3 font-display text-sm font-bold text-[#00e676] transition hover:bg-[#00e676]/30"
                      >
                        <span>🤝 {t.ib.registerSubIbCta}</span>
                        <span>↗</span>
                      </a>
                    )}
                  </div>
                </div>
              )}

              {/* Prose Body */}
              <div id="article-body" className="rp-prose mt-8">
                <p>{broker.summary}</p>

                <h2 id="1-tong-quan">1. Tổng quan thông số sàn {broker.name}</h2>
                <table>
                  <thead>
                    <tr>
                      <th>Tiêu chí</th>
                      <th>Thông tin chi tiết</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td>Năm thành lập</td>
                      <td>{broker.founded}</td>
                    </tr>
                    <tr>
                      <td>Trụ sở chính</td>
                      <td>{broker.headquarters}</td>
                    </tr>
                    <tr>
                      <td>Giấy phép quản lý</td>
                      <td>{broker.licenses.join(' · ')}</td>
                    </tr>
                    <tr>
                      <td>Tiền nạp tối thiểu</td>
                      <td>{broker.minDeposit}</td>
                    </tr>
                    <tr>
                      <td>Đòn bẩy tối đa</td>
                      <td>{broker.maxLeverage}</td>
                    </tr>
                    <tr>
                      <td>Spread thấp nhất</td>
                      <td>{broker.spreadFrom}</td>
                    </tr>
                    <tr>
                      <td>Nền tảng hỗ trợ</td>
                      <td>{broker.platforms.join(', ')}</td>
                    </tr>
                  </tbody>
                </table>

                <h2 id="2-giay-phep">2. Sàn {broker.name} có uy tín không? Giấy phép hoạt động</h2>
                <p>
                  Khi đánh giá bất kỳ sàn môi giới nào, tiêu chí đầu tiên TAKEPROFIT kiểm tra là hệ thống giấy phép pháp lý và cơ chế tách biệt tiền gửi khách hàng (Segregated Accounts). Hiện tại, <strong>{broker.name}</strong> hoạt động từ năm <strong>{broker.founded}</strong> với các giấy phép đăng ký gồm: <strong>{broker.licenses.join(', ')}</strong>.
                </p>
                {broker.warningNote && (
                  <blockquote>
                    <strong>Lưu ý quan trọng:</strong> {broker.warningNote}
                  </blockquote>
                )}

                <h2 id="3-uu-nhuoc-diem">3. Ưu điểm và Hạn chế thực tế</h2>
                <div className="not-prose my-6 grid gap-4 sm:grid-cols-2">
                  <div className="rounded-2xl border border-success/25 bg-success/[0.04] p-5">
                    <p className="font-display font-semibold text-success">✓ Điểm mạnh nổi bật</p>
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
                    <p className="font-display font-semibold text-rose">✕ Hạn chế cần lưu ý</p>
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
                    <h2 id="4-loai-tai-khoan">4. Các loại tài khoản giao dịch sàn {broker.name}</h2>
                    <table>
                      <thead>
                        <tr>
                          <th>Tài khoản</th>
                          <th>Nạp tối thiểu</th>
                          <th>Spread</th>
                          <th>Phí Commission</th>
                          <th>Phù hợp nhất</th>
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
                  ← Quay lại Bảng xếp hạng 49 sàn
                </Link>
              </div>
            </div>

            {/* Right Sticky Sidebar */}
            <aside className="sticky top-24 hidden space-y-5 lg:block">
              <nav className="glass p-5" aria-label="Mục lục">
                <div className="flex items-baseline justify-between">
                  <p className="font-display text-sm font-semibold text-strong">Mục lục</p>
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
                    {broker.name} · ID {broker.partnerCode}
                  </p>
                  {broker.traderRefUrl && (
                    <a
                      href={broker.traderRefUrl}
                      target="_blank"
                      rel="noopener noreferrer"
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
                      rel="noopener noreferrer"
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
          Không tìm thấy trang bạn yêu cầu
        </h1>
        <p className="mt-2 text-muted">
          Bài viết có thể đã được chuyển sang chuyên mục mới hoặc đường dẫn chưa chính xác.
        </p>
        <div className="mt-8 flex justify-center gap-3">
          <Link to="/" className="btn btn-primary">
            Về trang chủ
          </Link>
          <Link to="/tim-kiem" className="btn btn-ghost">
            Tìm kiếm bài viết
          </Link>
        </div>
      </div>
    );
  }

  // ==================== CASE C: ARTICLE / COURSE LESSON DETAIL ====================
  const isLessonDone = doneSlugs.includes(article.slug);
  const relatedArticles = ARTICLES.filter(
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
            <nav aria-label="Đường dẫn" className="text-[0.84rem] text-muted">
              <ol className="flex flex-wrap items-center gap-1.5">
                <li>
                  <Link to="/" className="transition-colors hover:text-strong hover:underline">
                    Trang chủ
                  </Link>
                </li>
                <li className="opacity-60">›</li>
                <li>
                  <Link
                    to={
                      courseLessonInfo
                        ? '/khoa-hoc/forex-101'
                        : `/chuyen-muc/${article.categorySlug}`
                    }
                    className="transition-colors hover:text-strong hover:underline"
                  >
                    {courseLessonInfo ? 'Khóa học Forex 101' : article.categoryName}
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
                    Forex 101 · Chương {courseLessonInfo.current.chapter.number}
                  </b>{' '}
                  — Bài {courseLessonInfo.current.lesson.number}/39
                </span>
                <Link to="/khoa-hoc/forex-101" className="font-semibold text-accent hover:underline">
                  Xem toàn bộ giáo trình →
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
                  to={lp('/gioi-thieu')}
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
                    to={lp('/gioi-thieu')}
                    className="block font-medium text-strong transition-colors hover:text-accent"
                  >
                    {article.author}
                  </Link>
                  <p className="num mt-0.5 flex flex-wrap items-center gap-1.5 text-[0.8125rem] text-muted">
                    <span>{article.date}</span>
                    <span>·</span>
                    <span>{article.readMinutes} phút đọc</span>
                    <span>·</span>
                    <span className="inline-flex items-center gap-1 text-soft">
                      <span className="text-success">✓</span> {article.sourcesCount} nguồn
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
                  <span className="max-sm:hidden">Chia sẻ</span>
                </button>

                {shareOpen && (
                  <div className="menu-panel absolute right-0 top-full z-40 mt-2 w-56 p-1.5">
                    <button
                      type="button"
                      onClick={handleCopyLink}
                      className="flex w-full cursor-pointer items-center justify-between rounded-xl px-3 py-2.5 text-left font-display text-sm font-medium text-strong hover:bg-hover"
                    >
                      <span>{copied ? '✓ Đã chép liên kết!' : '🔗 Chép liên kết'}</span>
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
                      📘 Chia sẻ Facebook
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
                      ✈️ Chia sẻ Telegram
                    </a>
                  </div>
                )}
              </div>
            </div>

            {/* Mobile Inline TOC */}
            <details className="glass my-6 p-4 lg:hidden">
              <summary className="flex cursor-pointer list-none items-center justify-between font-display font-semibold text-strong">
                <span>☰ Mục lục ({article.sections.length} phần)</span>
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

            {/* Lead Summary */}
            <div id="article-body" className="rp-prose">
              <p className="text-[1.1rem] text-ink">
                <strong>Tóm tắt nhanh:</strong> {article.excerpt}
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
                  <h2 id="cau-hoi-thuong-gap">Câu hỏi thường gặp</h2>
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
                  <h2>Nguồn tham khảo ({article.sources.length})</h2>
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
                    {isLessonDone ? '✓ Bạn đã hoàn thành bài học này' : 'Hoàn thành bài học này?'}
                  </p>
                  <p className="text-sm text-muted">
                    Đánh dấu để cập nhật thanh tiến độ khóa học Forex 101 trên trình duyệt.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    onClick={() => toggleCourseDone(article.slug)}
                    className={isLessonDone ? 'btn btn-ghost !py-2.5 !text-sm' : 'btn btn-primary !py-2.5 !text-sm'}
                  >
                    {isLessonDone ? 'Bỏ đánh dấu' : '✓ Đánh dấu đã học'}
                  </button>
                  {courseLessonInfo.next && (
                    <Link
                      to={`/${courseLessonInfo.next.slug}`}
                      className="btn btn-ghost !py-2.5 !text-sm"
                    >
                      Bài {courseLessonInfo.next.number} tiếp theo →
                    </Link>
                  )}
                </div>
              </div>
            )}

            {/* Related Articles */}
            {relatedArticles.length > 0 && (
              <section className="mt-16 border-t border-line pt-10">
                <h2 className="font-display text-2xl font-bold text-strong">Bài viết liên quan</h2>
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
                          {rel.readMinutes} phút đọc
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
            <nav className="glass p-5" aria-label="Mục lục">
              <div className="flex items-baseline justify-between gap-3">
                <p className="font-display text-sm font-semibold text-strong">Mục lục</p>
                <span className="num text-xs text-muted">
                  {progress > 0.02
                    ? `${Math.round(progress * 100)}%`
                    : `${article.sections.length} phần`}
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
