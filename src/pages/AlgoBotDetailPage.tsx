import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { AlgoBotLogo } from '../components/Visuals';
import { SITE_FB_GROUP_URL, SITE_TG_CHANNEL_URL, SITE_TG_GROUP_URL } from '../config/site';
import { toGoogleDrivePdfEmbedUrl, useCmsAlgoBots } from '../data/cmsStore';
import { useI18n } from '../i18n/I18nContext';

type ProductTab = 'overview' | 'documents' | 'specs';

function formatDownloads(n?: number): string {
  const v = n ?? 320;
  if (v >= 1000) return `${(v / 1000).toFixed(1)}k`;
  return String(v);
}

export const AlgoBotDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { locale, lp } = useI18n();
  const { isAdmin } = useAuth();
  const isVi = locale === 'vi';
  const algoBots = useCmsAlgoBots();

  const [activeTab, setActiveTab] = useState<ProductTab>('overview');
  const [selectedDocId, setSelectedDocId] = useState<string>('');
  const [copied, setCopied] = useState(false);
  const [copiedDoc, setCopiedDoc] = useState(false);

  const rawBot = algoBots.find((b) => b.slug === slug || b.id === slug);
  const bot = rawBot && (rawBot.active !== false || isAdmin) ? rawBot : undefined;
  const isHiddenPreview = Boolean(bot && bot.active === false && isAdmin);
  const docs = bot?.documents ?? [];

  useEffect(() => {
    if (docs.length > 0) {
      const firstLive = docs.find((d) => d.googleDriveUrl.trim().length > 0) || docs[0];
      setSelectedDocId(firstLive.id);
    } else {
      setSelectedDocId('');
    }
    setActiveTab('overview');
  }, [slug, docs.length]);

  if (!bot) {
    return (
      <section className="mx-auto max-w-[960px] px-5 pb-24 pt-36 text-center sm:px-8">
        <div className="glass p-10 sm:p-14" style={{ borderRadius: 28 }}>
          <p className="font-mono text-xs font-bold tracking-widest text-rose uppercase">
            404 · PRODUCT NOT FOUND
          </p>
          <h1 className="mt-3 font-display text-2xl font-bold text-strong sm:text-3xl">
            {isVi ? 'Không tìm thấy sản phẩm Bot này' : 'Algo / Bot Product Not Found'}
          </h1>
          <p className="mt-2 text-sm text-muted">
            {isVi
              ? 'Sản phẩm có thể đã đổi đường dẫn hoặc bị gỡ khỏi cửa hàng.'
              : 'This trading system may have moved or been removed from the store.'}
          </p>
          <div className="mt-6 flex justify-center">
            <Link to={lp('/algo-bots')} className="btn btn-primary !py-2.5 !text-sm">
              ← {isVi ? 'Quay lại cửa hàng Algo & Bots' : 'Back to Algo Store'}
            </Link>
          </div>
        </div>
      </section>
    );
  }

  const activeDoc = docs.find((d) => d.id === selectedDocId) || docs[0] || null;
  const activeEmbedUrl = activeDoc?.googleDriveUrl
    ? toGoogleDrivePdfEmbedUrl(activeDoc.googleDriveUrl)
    : '';
  const relatedBots = algoBots.filter((b) => b.id !== bot.id && b.active !== false).slice(0, 3);

  const accentGlow =
    bot.category === 'cBot'
      ? 'rgba(0, 230, 118, 0.14)'
      : bot.category === 'Indicator'
      ? 'rgba(0, 229, 255, 0.15)'
      : 'rgba(139, 166, 255, 0.15)';

  const handleCopyDrive = async () => {
    try {
      await navigator.clipboard.writeText(bot.googleDriveUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {}
  };

  const handleCopyDocLink = async (url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      setCopiedDoc(true);
      window.setTimeout(() => setCopiedDoc(false), 2000);
    } catch {}
  };

  return (
    <div className="relative overflow-hidden pb-20">
      {/* Top Aura */}
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-[520px] [mask-image:linear-gradient(to_bottom,#000_55%,transparent)]"
        aria-hidden="true"
      >
        <div className="aurora" />
        <div className="grid-bg" />
      </div>

      <section className="relative mx-auto max-w-[1240px] px-5 pt-28 sm:px-8 sm:pt-36">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-2 font-mono text-xs text-muted">
          <Link to={lp('/')} className="transition hover:text-strong">
            {isVi ? 'Trang chủ' : 'Home'}
          </Link>
          <span>/</span>
          <Link to={lp('/algo-bots')} className="transition hover:text-strong">
            Algo Store
          </Link>
          <span>/</span>
          <span className="truncate font-semibold text-accent">{bot.name}</span>
        </nav>

        {/* Admin Hidden Preview Banner */}
        {isHiddenPreview && (
          <div className="mb-5 rounded-2xl border border-amber-500/40 bg-amber-500/15 px-4 py-3 font-mono text-xs font-bold text-amber-300">
            ○ HIDDEN FROM PUBLIC STORE · ADMIN PREVIEW ONLY (Toggle Active in /admin to publish)
          </div>
        )}

        {/* cTrader Store Product Header Card */}
        <div className="glass relative overflow-hidden p-6 sm:p-10" style={{ borderRadius: 30 }}>
          <div
            className="pointer-events-none absolute inset-0 opacity-80"
            style={{
              background: `radial-gradient(45% 80% at 15% 15%, ${accentGlow}, transparent 72%)`,
            }}
          />

          <div className="relative grid gap-8 lg:grid-cols-[260px_1fr] lg:items-start lg:gap-10">
            {/* Left: Large 4x6 Portrait Cover + Store Rating */}
            <div className="flex flex-col items-center gap-3.5">
              <AlgoBotLogo
                name={bot.name}
                category={bot.category}
                logoUrl={bot.logoUrl}
                portrait
                size={240}
                className="shadow-2xl ring-1 ring-white/10"
              />
              <div className="flex flex-wrap items-center justify-center gap-2 text-xs">
                <span className="inline-flex items-center gap-1 rounded-full border border-star/30 bg-star/10 px-2.5 py-0.5 font-mono font-bold text-star">
                  ★ {(bot.rating ?? 4.9).toFixed(1)}
                </span>
                <span className="rounded-full border border-tint/15 bg-bg/70 px-2.5 py-0.5 font-mono text-[11px] text-soft">
                  ⬇ {formatDownloads(bot.downloads)} installs
                </span>
              </div>
              <div className="flex flex-wrap justify-center gap-1.5">
                <span className="rounded-full border border-[#00e676]/30 bg-[#00e676]/10 px-2.5 py-0.5 font-mono text-[10.5px] font-semibold text-[#00e676]">
                  ✓ AccessRights.None
                </span>
                <span className="rounded-full border border-tint/15 bg-bg/70 px-2.5 py-0.5 font-mono text-[10.5px] text-muted">
                  {bot.version}
                </span>
              </div>
            </div>

            {/* Right: Store Title, Metrics & Download Box */}
            <div className="min-w-0 space-y-6">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`rounded-full px-3 py-1 font-mono text-[11px] font-bold uppercase ${
                      bot.category === 'cBot'
                        ? 'border border-[#00e676]/40 bg-[#00e676]/15 text-[#00e676]'
                        : bot.category === 'Indicator'
                        ? 'border border-[#00e5ff]/40 bg-[#00e5ff]/15 text-[#00e5ff]'
                        : 'border border-accent/40 bg-brand/15 text-accent'
                    }`}
                  >
                    {bot.category}
                  </span>
                  <span className="rounded-full border border-tint/12 bg-tint/[0.04] px-3 py-1 font-mono text-[11px] text-soft">
                    {bot.platform}
                  </span>
                  <span className="rounded-full border border-amber-400/35 bg-amber-400/10 px-3 py-1 font-mono text-[11px] font-bold text-amber-300">
                    {bot.trialDays}-DAY FREE TRIAL
                  </span>
                  <span className="font-mono text-[11px] text-muted">
                    by <strong className="text-soft">{bot.author || 'NGUYEN DAT'}</strong> · {bot.updatedAt}
                  </span>
                </div>

                <h1 className="text-grad tight mt-3.5 font-display text-3xl font-extrabold leading-tight sm:text-4xl lg:text-[2.5rem]">
                  {bot.name}
                </h1>
                <p className="mt-2.5 text-base font-medium leading-relaxed text-ink sm:text-lg">
                  {bot.tagline}
                </p>
              </div>

              {/* 4 Key Metrics */}
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {[
                  { label: 'Win Rate', value: bot.metrics.winRate, color: 'text-[#00e676]' },
                  { label: 'Profit Factor', value: bot.metrics.profitFactor, color: 'text-[#00e5ff]' },
                  { label: 'Max Drawdown', value: bot.metrics.maxDrawdown, color: 'text-amber-300' },
                  { label: 'Avg R:R', value: bot.metrics.avgRR, color: 'text-strong' },
                ].map((m) => (
                  <div
                    key={m.label}
                    className="rounded-2xl border border-line bg-bg/70 px-4 py-3 text-center"
                  >
                    <span className="block text-[11px] font-medium text-muted">{m.label}</span>
                    <strong className={`num mt-1 block font-mono text-base font-bold sm:text-lg ${m.color}`}>
                      {m.value}
                    </strong>
                  </div>
                ))}
              </div>

              {/* Store Download & Quick PDF Jump Box */}
              <div className="space-y-3 rounded-2xl border border-[#00e5ff]/35 bg-[#00e5ff]/[0.06] p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-2 font-mono text-xs font-bold tracking-wider text-[#00e5ff] uppercase">
                    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                      <path d="M7.71 3.5 1.15 15l3.43 5.95L11.14 9.5 7.71 3.5Zm1.14 11L5.43 20.5h13.14l3.43-6H8.85Zm13.43-1L15.71 2.5H8.85l6.57 11.45 6.86-.45Z" />
                    </svg>
                    {bot.fileName} ({bot.fileSize}) · {bot.priceLabel || `Free ${bot.trialDays}D Trial`}
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyDrive}
                    className="cursor-pointer rounded-lg border border-tint/15 bg-tint/[0.06] px-3 py-1 font-mono text-[11px] font-semibold text-soft transition hover:text-strong"
                  >
                    {copied ? '✓ Copied Drive Link!' : 'Copy Drive Link'}
                  </button>
                </div>

                <div className="flex flex-wrap gap-2.5">
                  <a
                    href={bot.googleDriveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-primary flex-1 !py-3 !text-sm"
                  >
                    ⬇ {isVi ? 'Tải Dùng Thử (Google Drive)' : 'Download Free Trial (Google Drive)'} ↗
                  </a>
                  <button
                    type="button"
                    onClick={() => setActiveTab('documents')}
                    className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-full border border-[#00e5ff]/45 bg-[#00e5ff]/15 px-5 py-3 font-display text-sm font-bold text-[#00e5ff] transition hover:bg-[#00e5ff]/25"
                  >
                    📄 {isVi ? `Xem PDF (${docs.length})` : `PDF Docs (${docs.length})`}
                  </button>
                  <Link
                    to={lp('/ctrader-license')}
                    className="inline-flex items-center justify-center gap-1.5 rounded-full border border-[#00e676]/45 bg-[#00e676]/15 px-5 py-3 font-display text-sm font-bold text-[#00e676] transition hover:bg-[#00e676]/25"
                  >
                    🔑 {isVi ? 'License' : 'Activate'}
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* cTrader Store Interactive Tabs */}
        <div className="mt-8 flex flex-wrap gap-2 border-b border-line pb-3">
          {[
            { id: 'overview' as ProductTab, label: isVi ? '📋 Tổng quan & Tính năng' : '📋 Overview & Features' },
            {
              id: 'documents' as ProductTab,
              label: isVi
                ? `📄 Tài liệu PDF: Backtest & Hướng dẫn (${docs.length})`
                : `📄 PDF Docs: Backtest & User Guide (${docs.length})`,
            },
            { id: 'specs' as ProductTab, label: isVi ? '⚙️ Thông số kỹ thuật' : '⚙️ Technical Specs' },
          ].map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`cursor-pointer rounded-xl px-4 py-2.5 font-display text-xs font-bold transition sm:text-sm ${
                  active
                    ? 'bg-inverse text-on-inverse shadow'
                    : 'border border-line bg-card/60 text-soft hover:text-strong'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* TAB 1: OVERVIEW & INSTALLATION */}
        {activeTab === 'overview' && (
          <div className="mt-6 grid gap-6 lg:grid-cols-[1.35fr_1fr]">
            <div className="glass p-6 sm:p-8" style={{ borderRadius: 26 }}>
              <p className="tag">{isVi ? 'Mô tả sản phẩm' : 'Product Overview'}</p>
              <h2 className="mt-1.5 font-display text-xl font-bold text-strong sm:text-2xl">
                {isVi ? 'Kiến trúc & Cơ chế hoạt động' : 'Strategy Architecture & Capabilities'}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-soft sm:text-[0.96rem]">
                {bot.description}
              </p>

              <ul className="mt-5 space-y-3 text-sm leading-relaxed text-soft">
                {bot.features.map((feat) => (
                  <li
                    key={feat}
                    className="flex items-start gap-3 rounded-2xl border border-line bg-bg/55 px-4 py-3"
                  >
                    <span className="mt-0.5 text-base font-bold text-[#00e676]">✓</span>
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-6">
              <div className="glass p-6" style={{ borderRadius: 26 }}>
                <p className="tag">Quick Installation</p>
                <h3 className="mt-1 font-display text-lg font-bold text-strong">
                  {isVi ? '3 bước cài đặt trên cTrader' : '3 Steps to Install on cTrader'}
                </h3>
                <ol className="mt-4 space-y-2.5 text-sm text-soft">
                  <li>
                    <strong className="text-accent">01.</strong> Download <code className="font-mono text-strong">{bot.fileName}</code> via Google Drive above.
                  </li>
                  <li>
                    <strong className="text-accent">02.</strong> Double-click to import into <strong>{bot.platform}</strong> (<code className="font-mono text-[#00e676]">AccessRights.None</code> — no Full Access warning).
                  </li>
                  <li>
                    <strong className="text-accent">03.</strong> Use sandbox key <code className="rounded bg-tint/10 px-1.5 py-0.5 font-mono text-xs text-[#00e676]">ALG-DEMO-TRIAL14</code> or activate a VIP ECDSA P-256 key.
                  </li>
                </ol>
              </div>

              <div className="rounded-3xl border border-[#1877F2]/35 bg-[#1877F2]/10 p-6">
                <strong className="block font-display text-lg text-strong">
                  {isVi ? 'Nhận License VIP miễn phí qua IB' : 'Free VIP License for IB Clients'}
                </strong>
                <p className="mt-2 text-sm leading-relaxed text-soft">
                  {isVi
                    ? 'Mở tài khoản IC Markets hoặc FxPro dưới liên kết IB của TAKEPROFIT để nhận bản quyền VIP và setfile tối ưu miễn phí.'
                    : 'Open an IC Markets or FxPro account under TAKEPROFIT IB and join our Facebook Group for complimentary VIP activation & setfiles.'}
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <Link to={lp('/ib-partners')} className="btn btn-primary !py-2 !text-xs">
                    🤝 IB Hub →
                  </Link>
                  <a
                    href={SITE_TG_GROUP_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#26A5E4] px-3.5 py-2 font-display text-xs font-bold text-white transition hover:bg-[#1f96d1]"
                  >
                    Telegram Group ↗
                  </a>
                  <a
                    href={SITE_TG_CHANNEL_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#00e676]/45 bg-[#00e676]/15 px-3.5 py-2 font-display text-xs font-bold text-[#00e676] transition hover:bg-[#00e676]/25"
                  >
                    Channel ↗
                  </a>
                  <a
                    href={SITE_FB_GROUP_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#1877F2] px-3.5 py-2 font-display text-xs font-bold text-white transition hover:bg-[#166fe5]"
                  >
                    Facebook ↗
                  </a>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: EMBEDDED GOOGLE DRIVE PDF VIEWER (BACKTEST, USER MANUAL, ETC.) */}
        {activeTab === 'documents' && (
          <div className="glass mt-6 p-6 sm:p-8" style={{ borderRadius: 26 }}>
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="tag">Google Drive Embedded PDF Viewer</p>
                <h2 className="mt-1 font-display text-xl font-bold text-strong sm:text-2xl">
                  {isVi
                    ? 'Báo cáo Backtest, Hướng dẫn sử dụng & Tài liệu PDF'
                    : 'Backtest Reports, User Manuals & PDF Documentation'}
                </h2>
              </div>
              {activeDoc?.googleDriveUrl && (
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => handleCopyDocLink(activeDoc.googleDriveUrl)}
                    className="cursor-pointer rounded-xl border border-line bg-bg/70 px-3 py-2 font-mono text-xs font-semibold text-soft hover:text-strong"
                  >
                    {copiedDoc ? '✓ Copied PDF Link' : 'Copy PDF Link'}
                  </button>
                  <a
                    href={activeDoc.googleDriveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-primary !px-4 !py-2 !text-xs"
                  >
                    {isVi ? 'Mở toàn màn hình ↗' : 'Open Fullscreen ↗'}
                  </a>
                </div>
              )}
            </div>

            {docs.length === 0 ? (
              <div className="mt-6 rounded-2xl border border-line bg-bg/60 p-10 text-center">
                <p className="font-display text-base font-semibold text-strong">
                  {isVi ? 'Chưa có file PDF đính kèm cho sản phẩm này' : 'No PDF documents attached yet'}
                </p>
                <p className="mt-1.5 text-sm text-muted">
                  {isVi
                    ? 'Admin có thể gắn link PDF Google Drive (Backtest, Hướng dẫn sử dụng) ngay trong mục Quản lý Algo / Bot ở /admin.'
                    : 'Admin can attach Google Drive PDF links (Backtest reports, user manuals) inside the Admin Console.'}
                </p>
              </div>
            ) : (
              <>
                {/* Document Selector Pills */}
                <div className="mt-5 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                  {docs.map((doc) => {
                    const isSelected = activeDoc?.id === doc.id;
                    const hasUrl = doc.googleDriveUrl.trim().length > 0;
                    return (
                      <button
                        key={doc.id}
                        type="button"
                        onClick={() => setSelectedDocId(doc.id)}
                        className={`flex cursor-pointer flex-col items-start rounded-2xl border p-3.5 text-left transition ${
                          isSelected
                            ? 'border-[#00e5ff]/60 bg-[#00e5ff]/10 shadow-md'
                            : 'border-line bg-bg/55 hover:border-tint/25'
                        }`}
                      >
                        <div className="flex w-full items-center justify-between gap-2">
                          <span className="rounded-md bg-brand/20 px-2 py-0.5 font-mono text-[10px] font-bold text-accent uppercase">
                            {doc.type}
                          </span>
                          <span
                            className={`font-mono text-[10px] ${
                              hasUrl ? 'text-[#00e676]' : 'text-amber-300'
                            }`}
                          >
                            {hasUrl ? '● PDF Ready' : '○ Pending Link'}
                          </span>
                        </div>
                        <span className="mt-2 line-clamp-1 font-display text-sm font-bold text-strong">
                          📄 {doc.title}
                        </span>
                        {doc.description && (
                          <span className="mt-1 line-clamp-2 text-xs text-muted">
                            {doc.description}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Live Embedded Google Drive PDF Iframe */}
                {activeDoc && (
                  <div className="mt-6">
                    {activeEmbedUrl ? (
                      <div className="overflow-hidden rounded-2xl border border-line bg-[#0b0e14] shadow-2xl">
                        <div className="flex items-center justify-between border-b border-line bg-card/80 px-4 py-2.5 font-mono text-xs text-soft">
                          <span className="truncate font-semibold text-strong">
                            📄 {activeDoc.title}
                          </span>
                          <span className="shrink-0 text-[10.5px] text-muted">
                            Google Drive PDF Preview
                          </span>
                        </div>
                        <iframe
                          key={activeEmbedUrl}
                          src={activeEmbedUrl}
                          title={activeDoc.title}
                          className="h-[640px] w-full border-0 sm:h-[740px]"
                          allow="autoplay; fullscreen"
                          loading="lazy"
                        />
                      </div>
                    ) : (
                      <div className="rounded-2xl border border-amber-400/30 bg-amber-400/[0.06] p-8 text-center">
                        <p className="font-mono text-xs font-bold text-amber-300 uppercase">
                          PDF EMBED SLOT READY · {activeDoc.type}
                        </p>
                        <h3 className="mt-2 font-display text-lg font-bold text-strong">
                          {activeDoc.title}
                        </h3>
                        <p className="mx-auto mt-2 max-w-xl text-sm text-muted">
                          {isVi
                            ? 'Tài liệu PDF này đang chờ Admin gắn link chia sẻ Google Drive (quyền "Bất kỳ ai có đường liên kết đều có thể xem"). Sau khi dán link trong /admin, file PDF sẽ hiển thị trực tiếp tại đây.'
                            : 'This PDF document slot is ready for a Google Drive share link ("Anyone with the link can view"). Once pasted in /admin, the full interactive PDF viewer will render inline right here.'}
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </>
            )}
          </div>
        )}

        {/* TAB 3: TECHNICAL SPECS */}
        {activeTab === 'specs' && (
          <div className="glass mt-6 p-6 sm:p-8" style={{ borderRadius: 26 }}>
            <p className="tag">{isVi ? 'Thông số kỹ thuật' : 'Technical Specifications'}</p>
            <h2 className="mt-1.5 font-display text-xl font-bold text-strong sm:text-2xl">
              {isVi ? 'Cấu hình & Bảo mật hệ thống' : 'System Metadata & Security'}
            </h2>
            <dl className="mt-5 divide-y divide-line text-sm">
              {[
                { k: 'Platform', v: bot.platform },
                { k: 'Category', v: bot.category },
                { k: 'Markets', v: bot.markets },
                { k: 'Timeframe', v: bot.timeframe },
                { k: 'Version', v: bot.version },
                { k: 'Package File', v: `${bot.fileName} (${bot.fileSize})`, mono: true },
                { k: 'License Product ID', v: bot.licenseProductId || bot.id.toUpperCase(), mono: true },
                { k: 'cTrader AccessRights', v: 'AccessRights.None (Sandbox & Cloud Safe)', mono: true },
                { k: 'Security Protocol', v: 'Local + Edge ECDSA P-256 Verification', mono: true },
                { k: 'Free Trial Period', v: `${bot.trialDays} Days (Sandbox Key: ALG-DEMO-TRIAL14)` },
                { k: 'Embedded PDF Docs', v: `${docs.length} document(s)` },
              ].map((row) => (
                <div key={row.k} className="flex items-center justify-between gap-4 py-3">
                  <dt className="text-muted">{row.k}</dt>
                  <dd
                    className={`text-right font-semibold text-strong ${
                      row.mono ? 'font-mono text-xs text-accent' : ''
                    }`}
                  >
                    {row.v}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        )}

        {/* Related Store Products */}
        {relatedBots.length > 0 && (
          <div className="mt-14">
            <div className="mb-6 flex items-center justify-between gap-4">
              <div>
                <p className="tag">{isVi ? 'Sản phẩm khác trong cửa hàng' : 'More in Algo Store'}</p>
                <h2 className="mt-1 font-display text-2xl font-bold text-strong">
                  {isVi ? 'Khám phá thêm cBot & Indicator khác' : 'Explore Other Algo Store Systems'}
                </h2>
              </div>
              <Link to={lp('/algo-bots')} className="btn btn-ghost !py-2 !text-xs">
                {isVi ? 'Xem tất cả →' : 'View Store →'}
              </Link>
            </div>

            <div className="grid gap-5 md:grid-cols-3">
              {relatedBots.map((item) => (
                <Link
                  key={item.id}
                  to={lp(`/algo-bots/${item.slug}`)}
                  className="glass glass-hover group flex gap-4 p-5 transition"
                  style={{ borderRadius: 24 }}
                >
                  <AlgoBotLogo
                    name={item.name}
                    category={item.category}
                    logoUrl={item.logoUrl}
                    portrait
                    size={88}
                    className="transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                  <div className="min-w-0 flex-1">
                    <span className="font-mono text-[10.5px] font-bold text-accent uppercase">
                      {item.category} · ★ {(item.rating ?? 4.9).toFixed(1)}
                    </span>
                    <h3 className="mt-1 line-clamp-2 font-display text-base font-bold text-strong group-hover:text-accent">
                      {item.name}
                    </h3>
                    <p className="mt-1.5 line-clamp-2 text-xs text-muted">{item.tagline}</p>
                    <span className="mt-3 inline-flex items-center gap-1 font-mono text-[11px] font-bold text-[#00e676]">
                      {isVi ? 'Xem sản phẩm →' : 'Open Product →'}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
};
