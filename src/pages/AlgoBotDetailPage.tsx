import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { AlgoBotLogo } from '../components/Visuals';
import {
  SITE_FB_GROUP_URL,
  SITE_FOUNDER_AVATAR,
  SITE_FOUNDER_FB_URL,
  SITE_FOUNDER_NAME,
  SITE_TG_CHANNEL_URL,
  SITE_TG_GROUP_URL,
} from '../config/site';
import {
  getResolvedBotSeoDetails,
  toGoogleDrivePdfEmbedUrl,
  useCmsAlgoBots,
} from '../data/cmsStore';
import { useI18n } from '../i18n/I18nContext';

const MT5_TUTORIAL_DRIVE_URL =
  'https://drive.google.com/drive/u/0/folders/1ES5C_xeqW8Z3UGugw26kM84Hjp5FrIiq';
const MT5_TUTORIAL_EMBED_URL =
  'https://drive.google.com/embeddedfolderview?id=1ES5C_xeqW8Z3UGugw26kM84Hjp5FrIiq#grid';

function formatDownloads(n?: number): string {
  const v = n ?? 320;
  if (v >= 1000) return `${(v / 1000).toFixed(1)}k`;
  return String(v);
}

function getNormalizedFileName(fileName: string, platform: string, slug: string): string {
  const raw = (fileName || '').trim();
  const base = raw ? raw.replace(/\.(algo|ex5|ex4|mq5|mq4|pine|zip)$/i, '') : slug;
  if (platform === 'MT5') return `${base}.ex5`;
  if (platform === 'MT4') return `${base}.ex4`;
  if (platform === 'TradingView') return `${base}.pine`;
  return `${base}.algo`;
}

export const AlgoBotDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { locale, lp } = useI18n();
  const { isAdmin } = useAuth();
  const isVi = locale === 'vi';
  const algoBots = useCmsAlgoBots();

  const [selectedDocId, setSelectedDocId] = useState<string>('');
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);
  const [copied, setCopied] = useState(false);
  const [copiedDoc, setCopiedDoc] = useState(false);
  const [copiedParam, setCopiedParam] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState<string | null>(null);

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
    setOpenFaqIdx(0);
  }, [slug, docs.length]);

  if (!bot) {
    return (
      <section className="mx-auto max-w-[960px] px-5 pb-24 pt-36 text-center sm:px-8">
        <div className="ai-card rounded-3xl p-10 sm:p-14">
          <p className="font-mono text-xs font-bold tracking-widest text-rose-400 uppercase">
            404 · PRODUCT NOT FOUND
          </p>
          <h1 className="mt-3 font-display text-2xl font-bold text-white sm:text-3xl">
            {isVi ? 'Không tìm thấy sản phẩm Bot này' : 'Algo / Bot Product Not Found'}
          </h1>
          <p className="mt-2 text-sm text-slate-400">
            {isVi
              ? 'Sản phẩm có thể đang tạm ẩn hoặc đã đổi đường dẫn.'
              : 'This trading system may be temporarily hidden or moved.'}
          </p>
          <div className="mt-6 flex justify-center">
            <Link to={lp('/algo-bots')} className="btn btn-primary !py-2.5 !text-sm">
              ← {isVi ? 'Quay lại AI Algo Store' : 'Back to AI Algo Store'}
            </Link>
          </div>
        </div>
      </section>
    );
  }

  const seoDetails = getResolvedBotSeoDetails(bot, isVi);
  const isMt5 = bot.platform === 'MT5' || bot.platform === 'MT4';
  const normalizedFileName = getNormalizedFileName(bot.fileName, bot.platform, bot.slug);
  const activeDoc = docs.find((d) => d.id === selectedDocId) || docs[0] || null;
  const activeEmbedUrl = activeDoc?.googleDriveUrl
    ? toGoogleDrivePdfEmbedUrl(activeDoc.googleDriveUrl)
    : '';
  const relatedBots = algoBots.filter((b) => b.id !== bot.id && b.active !== false).slice(0, 3);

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

  const handleCopyParamLink = async (url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      setCopiedParam(true);
      window.setTimeout(() => setCopiedParam(false), 2000);
    } catch {}
  };

  const handleCopyMt5Url = async (url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      setCopiedUrl(url);
      window.setTimeout(() => setCopiedUrl(null), 2000);
    } catch {}
  };

  const sectionAnchors = [
    { id: 'how-it-works', label: isVi ? 'Nguyên lý' : 'How It Works' },
    { id: 'pdf-docs', label: isVi ? `📄 PDF Backtest (${docs.length})` : `📄 PDF Docs (${docs.length})` },
    { id: 'parameters', label: isVi ? 'Tham số & Specs' : 'Parameters & Specs' },
    { id: 'run-pause', label: isVi ? 'Khi nào bật/tắt' : 'When to Run / Pause' },
    { id: 'install', label: isVi ? 'Cài đặt' : 'Installation' },
    { id: 'changelog', label: 'Changelog' },
    { id: 'faq', label: 'FAQ' },
  ];

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#05070e] pb-24 text-slate-100">
      {/* Ambient AI Neural Backdrop */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[560px]" aria-hidden="true">
        <div
          className="absolute -left-24 -top-24 h-[420px] w-[420px] rounded-full blur-[120px]"
          style={{ background: 'radial-gradient(circle, rgba(0, 229, 255, 0.2), transparent 70%)' }}
        />
        <div
          className="absolute -right-24 top-10 h-[440px] w-[440px] rounded-full blur-[130px]"
          style={{ background: 'radial-gradient(circle, rgba(139, 92, 246, 0.2), transparent 70%)' }}
        />
        <div
          className="ai-neural-grid absolute inset-0"
          style={{ maskImage: 'linear-gradient(to bottom, #000 55%, transparent)' }}
        />
      </div>

      <section className="relative mx-auto max-w-[1260px] px-5 pt-28 sm:px-8 sm:pt-36">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="mb-5 flex flex-wrap items-center gap-2 font-mono text-xs text-slate-400">
          <Link to={lp('/')} className="transition hover:text-white">
            {isVi ? 'Trang chủ' : 'Home'}
          </Link>
          <span>/</span>
          <Link to={lp('/algo-bots')} className="transition hover:text-white">
            AI Algo Store
          </Link>
          <span>/</span>
          <span className="truncate font-semibold text-[#00e5ff]">{bot.name}</span>
        </nav>

        {/* Admin Hidden Preview Banner */}
        {isHiddenPreview && (
          <div className="mb-5 rounded-2xl border border-amber-500/40 bg-amber-500/15 px-4 py-3 font-mono text-xs font-bold text-amber-300">
            ○ HIDDEN FROM PUBLIC STORE · ADMIN PREVIEW ONLY (Toggle Active in /admin to publish)
          </div>
        )}

        {/* 1. HERO PRODUCT SHOWCASE */}
        <div className="ai-card relative overflow-hidden rounded-[30px] p-6 sm:p-10">
          <div className="relative grid gap-8 lg:grid-cols-[260px_1fr] lg:items-start lg:gap-10">
            {/* Left: Large 4x6 Portrait Cover + Trust Pills */}
            <div className="flex flex-col items-center gap-3.5">
              <AlgoBotLogo
                name={bot.name}
                category={bot.category}
                logoUrl={bot.logoUrl}
                portrait
                size={240}
                className="shadow-2xl ring-1 ring-white/15"
              />
              <div className="flex flex-wrap items-center justify-center gap-2 text-xs">
                <span className="inline-flex items-center gap-1 rounded-full border border-amber-400/30 bg-amber-400/10 px-2.5 py-0.5 font-mono font-bold text-amber-300">
                  ★ {(bot.rating ?? 4.9).toFixed(1)}
                </span>
                <span className="rounded-full border border-white/15 bg-black/50 px-2.5 py-0.5 font-mono text-[11px] text-slate-200">
                  ⬇ {formatDownloads(bot.downloads)} installs
                </span>
              </div>
              <div className="flex flex-wrap justify-center gap-1.5">
                <span className="rounded-full border border-[#00e676]/35 bg-[#00e676]/12 px-2.5 py-0.5 font-mono text-[10.5px] font-semibold text-[#00e676]">
                  {isMt5 ? '✓ MT5 WebRequest Ready' : '✓ AccessRights.None'}
                </span>
                {seoDetails.propSafe && (
                  <span className="rounded-full border border-[#00e5ff]/35 bg-[#00e5ff]/12 px-2.5 py-0.5 font-mono text-[10.5px] font-semibold text-[#00e5ff]">
                    ✓ Zero Martingale
                  </span>
                )}
              </div>
            </div>

            {/* Right: H1, Value Prop, KPI Strip & Action Bar */}
            <div className="min-w-0 space-y-6">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full border border-[#00e676]/40 bg-[#00e676]/15 px-3 py-1 font-mono text-[11px] font-bold text-[#00e676] uppercase">
                    {bot.category}
                  </span>
                  <span className="rounded-full border border-white/12 bg-white/[0.04] px-3 py-1 font-mono text-[11px] text-slate-200">
                    {bot.platform} · {bot.version}
                  </span>
                  <span className="rounded-full border border-[#00e676]/40 bg-[#00e676]/15 px-3 py-1 font-mono text-[11px] font-bold text-[#00e676]">
                    {isVi ? 'TẢI & BACKTEST MIỄN PHÍ' : 'FREE DOWNLOAD & BACKTEST'}
                  </span>
                  <span className="rounded-full border border-amber-400/35 bg-amber-400/10 px-3 py-1 font-mono text-[11px] font-bold text-amber-300">
                    {isVi ? 'CHẠY LIVE CẦN LICENSE KEY' : 'LIVE REQUIRES LICENSE KEY'}
                  </span>
                  <span className="font-mono text-[11px] text-slate-400">
                    by <strong className="text-white">{bot.author || SITE_FOUNDER_NAME}</strong> · Updated {bot.updatedAt}
                  </span>
                </div>

                <h1 className="tight mt-3.5 font-display text-3xl font-extrabold leading-tight text-white sm:text-4xl lg:text-[2.6rem]">
                  {bot.name}{' '}
                  <span className="bg-gradient-to-r from-[#00e5ff] to-[#00e676] bg-clip-text text-transparent">
                    ({bot.platform.split(' ')[0]} {bot.category})
                  </span>
                </h1>
                <p className="mt-2.5 text-base font-medium leading-relaxed text-slate-200 sm:text-lg">
                  {bot.tagline}
                </p>
              </div>

              {/* 4 Key Performance Metrics */}
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {[
                  { label: 'Win Rate', value: bot.metrics.winRate, color: 'text-[#00e676]' },
                  { label: 'Profit Factor', value: bot.metrics.profitFactor, color: 'text-[#00e5ff]' },
                  { label: 'Max Drawdown', value: bot.metrics.maxDrawdown, color: 'text-amber-300' },
                  { label: 'Avg R:R', value: bot.metrics.avgRR, color: 'text-white' },
                ].map((m) => (
                  <div
                    key={m.label}
                    className="rounded-2xl border border-white/[0.08] bg-[#060913]/85 px-4 py-3 text-center"
                  >
                    <span className="block text-[11px] font-medium text-slate-400">{m.label}</span>
                    <strong className={`num mt-1 block font-mono text-base font-bold sm:text-lg ${m.color}`}>
                      {m.value}
                    </strong>
                  </div>
                ))}
              </div>

              {/* Download & Jump-to-PDF Action Box */}
              <div className="space-y-3 rounded-2xl border border-[#00e5ff]/35 bg-[#00e5ff]/[0.06] p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-2 font-mono text-xs font-bold tracking-wider text-[#00e5ff] uppercase">
                    ⬇ {normalizedFileName} ({bot.fileSize}) · {bot.priceLabel || `Free ${bot.trialDays}D Trial`}
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyDrive}
                    className="cursor-pointer rounded-lg border border-white/15 bg-white/[0.06] px-3 py-1 font-mono text-[11px] font-semibold text-slate-200 transition hover:text-white"
                  >
                    {copied ? '✓ Copied Drive Link!' : 'Copy Drive Link'}
                  </button>
                </div>

                <div className="flex flex-wrap gap-2.5">
                  <a
                    href={bot.googleDriveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#00e5ff] to-[#3b82f6] px-5 py-3 font-display text-sm font-extrabold text-slate-950 shadow-[0_0_24px_-4px_rgba(0,229,255,0.6)] transition hover:brightness-110"
                  >
                    ⬇ {isVi ? 'Tải & Backtest Miễn Phí (Google Drive)' : 'Free Download & Backtest (Google Drive)'} ↗
                  </a>
                  <a
                    href="#paypal-license"
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#0070ba] to-[#003087] px-4 py-3 font-display text-sm font-bold text-white shadow-[0_0_20px_-4px_rgba(0,112,186,0.65)] transition hover:brightness-110"
                  >
                    💳 {isVi ? 'Mua License Live (PayPal)' : 'Buy Live License (PayPal)'}
                  </a>
                  {bot.setupParameterUrl && (
                    <a
                      href={bot.setupParameterUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#00e676]/50 bg-[#00e676]/15 px-4 py-3 font-display text-sm font-bold text-[#00e676] transition hover:bg-[#00e676]/25"
                    >
                      ⚙️ {isVi ? 'Tải Bộ Setup Parameter ↗' : 'Setup Parameters ↗'}
                    </a>
                  )}
                  <a
                    href="#pdf-docs"
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#00e5ff]/45 bg-[#00e5ff]/15 px-4 py-3 font-display text-sm font-bold text-[#00e5ff] transition hover:bg-[#00e5ff]/25"
                  >
                    📄 {isVi ? `Xem PDF (${docs.length})` : `PDF Docs (${docs.length})`}
                  </a>
                  <Link
                    to={lp('/ctrader-license')}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#00e676]/45 bg-[#00e676]/15 px-4 py-3 font-display text-sm font-bold text-[#00e676] transition hover:bg-[#00e676]/25"
                  >
                    🔑 {isVi ? 'Cổng License' : 'License Portal'}
                  </Link>
                </div>
              </div>

              {/* Free Backtest vs Live License Key (PayPal + Direct Facebook/Telegram Contact) */}
              <div
                id="paypal-license"
                className="scroll-mt-28 rounded-2xl border border-[#0070ba]/45 bg-gradient-to-br from-[#0c1428] via-[#0b1022] to-[#081523] p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3.5">
                  <div>
                    <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-wider text-[#38bdf8]">
                      💳 {isVi ? 'Chính Sách Bản Quyền & Thanh Toán PayPal' : 'Licensing Model & PayPal Checkout Guide'}
                    </span>
                    <h2 className="mt-1 font-display text-base font-extrabold text-white sm:text-lg">
                      {isVi
                        ? 'Tải xuống & Backtest Miễn phí 100% — Chỉ mua License Key khi chạy Live'
                        : '100% Free Download & Backtest — Buy License Key Only for Live Trading'}
                    </h2>
                  </div>
                  <span className="rounded-full border border-accent/35 bg-brand/20 px-3 py-1 font-mono text-[11px] font-bold text-accent">
                    Product Code: {bot.licenseProductId || 'TAKEPROFIT_CODE'}
                  </span>
                </div>

                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  <div className="rounded-xl border border-[#00e676]/30 bg-[#00e676]/[0.06] p-3.5">
                    <p className="font-mono text-xs font-bold uppercase text-[#00e676]">
                      ✓ {isVi ? 'Miễn Phí (Không cần mua)' : 'Free Tier ($0)'}
                    </p>
                    <ul className="mt-2 space-y-1.5 text-xs text-slate-200">
                      <li>• {isVi ? 'Tải file bot đầy đủ trực tiếp từ Google Drive.' : 'Full bot download directly via Google Drive.'}</li>
                      <li>• {isVi ? 'Chạy Backtest lịch sử không giới hạn trên cTrader / MT5.' : 'Unlimited historical Backtest on cTrader / MT5.'}</li>
                      <li>• {isVi ? 'Kiểm chứng chiến lược, độ sụt giảm & tốc độ khớp lệnh trước khi mua.' : 'Verify strategy logic, drawdown & execution before purchasing.'}</li>
                    </ul>
                  </div>

                  <div className="rounded-xl border border-[#0070ba]/45 bg-[#0070ba]/[0.12] p-3.5">
                    <p className="font-mono text-xs font-bold uppercase text-[#60a5fa]">
                      🔑 {isVi ? 'Mua License Key (Chạy tài khoản Live)' : 'Live License Key (Real Accounts)'}
                    </p>
                    <ol className="mt-2 space-y-1.5 text-xs text-slate-200">
                      <li>
                        <strong className="text-white">1.</strong>{' '}
                        {isVi
                          ? 'Nhắn trực tiếp Facebook hoặc Telegram của NGUYEN DAT để nhận link/hóa đơn thanh toán PayPal.'
                          : 'Message NGUYEN DAT on Facebook or Telegram to receive your official PayPal payment link/invoice.'}
                      </li>
                      <li>
                        <strong className="text-white">2.</strong>{' '}
                        {isVi
                          ? 'Thanh toán qua PayPal và gửi ảnh biên lai + Số tài khoản Live + Tên sàn.'
                          : 'Complete PayPal checkout and send your receipt + Live Account ID + Broker name.'}
                      </li>
                      <li>
                        <strong className="text-white">3.</strong>{' '}
                        {isVi
                          ? 'Nhận ngay License Key (TAKEPROFIT_CODE) đã kích hoạt cho tài khoản Live của bạn.'
                          : 'Receive your signed TAKEPROFIT_CODE Live License Key activated for your trading account.'}
                      </li>
                    </ol>
                  </div>
                </div>

                {/* Direct Contact Buttons: Founder Facebook & Telegram */}
                <div className="mt-4 flex flex-wrap items-center gap-2.5 border-t border-white/10 pt-4">
                  <span className="font-mono text-[11px] font-semibold text-slate-300">
                    {isVi ? 'Liên hệ mua Key qua PayPal:' : 'Contact for PayPal & Live Key:'}
                  </span>
                  <a
                    href={SITE_FOUNDER_FB_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl bg-[#1877F2] px-4 py-2 font-display text-xs font-bold text-white shadow-sm transition hover:brightness-110"
                  >
                    <span>Facebook ({SITE_FOUNDER_NAME})</span>
                    <span>↗</span>
                  </a>
                  <a
                    href={SITE_TG_GROUP_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl bg-[#26A5E4] px-4 py-2 font-display text-xs font-bold text-white shadow-sm transition hover:brightness-110"
                  >
                    <span>Telegram Group</span>
                    <span>↗</span>
                  </a>
                  <a
                    href={SITE_TG_CHANNEL_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl border border-[#26A5E4]/45 bg-[#26A5E4]/15 px-3.5 py-2 font-display text-xs font-bold text-[#38bdf8] transition hover:bg-[#26A5E4]/25"
                  >
                    <span>Telegram Channel ↗</span>
                  </a>
                  <a
                    href={SITE_FB_GROUP_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl border border-[#1877F2]/45 bg-[#1877F2]/15 px-3.5 py-2 font-display text-xs font-bold text-[#93c5fd] transition hover:bg-[#1877F2]/25"
                  >
                    <span>FB Group ↗</span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Sticky Section Jump Navigation (All SEO sections live in DOM for Googlebot!) */}
        <nav
          aria-label="Product sections"
          className="mt-6 flex flex-wrap gap-2 rounded-2xl border border-white/[0.08] bg-[#0a0f1d]/90 p-2.5 backdrop-blur"
        >
          {sectionAnchors.map((anc) => (
            <a
              key={anc.id}
              href={`#${anc.id}`}
              className="rounded-xl px-3.5 py-2 font-mono text-xs font-semibold text-slate-300 transition hover:bg-white/[0.07] hover:text-[#00e5ff]"
            >
              {anc.label}
            </a>
          ))}
        </nav>

        {/* 2. QUICK FIT & PROP-FIRM SUMMARY STRIP */}
        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              k: isVi ? 'Thị trường & Khung giờ' : 'Target Markets & TF',
              v: `${bot.markets} (${bot.timeframe})`,
              c: 'text-[#00e5ff]',
            },
            {
              k: isVi ? 'Vốn tối thiểu khuyến nghị' : 'Recommended Capital',
              v: seoDetails.recommendedDeposit,
              c: 'text-white',
            },
            {
              k: isVi ? 'Sàn & Tài khoản chuẩn' : 'Recommended Broker',
              v: seoDetails.recommendedBroker,
              c: 'text-[#00e676]',
            },
            {
              k: isVi ? 'Quản trị rủi ro Prop-Firm' : 'Prop-Firm Compliance',
              v: seoDetails.propSafe
                ? isVi
                  ? 'An toàn · Không Grid / Martingale'
                  : 'Compliant · Zero Grid / Martingale'
                : 'Standard Risk Management',
              c: 'text-amber-300',
            },
          ].map((tile) => (
            <div
              key={tile.k}
              className="rounded-2xl border border-white/[0.08] bg-[#0a0f1d]/80 px-4 py-3.5"
            >
              <span className="block font-mono text-[10.5px] text-slate-400 uppercase">{tile.k}</span>
              <strong className={`mt-1 block text-xs font-bold sm:text-sm ${tile.c}`}>{tile.v}</strong>
            </div>
          ))}
        </div>

        {/* 3. HOW IT WORKS (STRATEGY ARCHITECTURE — H2) */}
        <section id="how-it-works" className="ai-card mt-8 rounded-[26px] p-6 sm:p-8 scroll-mt-24">
          <p className="font-mono text-[11px] font-bold tracking-widest text-[#00e5ff] uppercase">
            01 · STRATEGY ARCHITECTURE
          </p>
          <h2 className="mt-1.5 font-display text-2xl font-extrabold text-white">
            {isVi
              ? `Nguyên lý hoạt động & Cơ chế giao dịch của ${bot.name}`
              : `How ${bot.name} Works — Strategy Logic & Core Capabilities`}
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-300 sm:text-[0.96rem]">
            {bot.description}
          </p>
          <p className="mt-3 text-sm leading-relaxed text-slate-300 sm:text-[0.96rem]">
            {seoDetails.strategyLogic}
          </p>

          <ul className="mt-5 grid gap-3 sm:grid-cols-2">
            {bot.features.map((feat) => (
              <li
                key={feat}
                className="flex items-start gap-3 rounded-2xl border border-white/[0.07] bg-[#060913]/80 px-4 py-3 text-sm text-slate-200"
              >
                <span className="mt-0.5 font-bold text-[#00e676]">✓</span>
                <span>{feat}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* 4. EMBEDDED GOOGLE DRIVE PDF VIEWER (BACKTEST REPORTS & USER MANUALS — H2) */}
        <section id="pdf-docs" className="ai-card mt-8 rounded-[26px] p-6 sm:p-8 scroll-mt-24">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="font-mono text-[11px] font-bold tracking-widest text-[#a78bfa] uppercase">
                02 · VERIFIED PDF DOCUMENTATION (GOOGLE DRIVE)
              </p>
              <h2 className="mt-1 font-display text-2xl font-extrabold text-white">
                {isVi
                  ? 'Báo cáo Backtest, Hướng dẫn sử dụng & Tài liệu PDF'
                  : 'Backtest Reports, Setup Manuals & Embedded PDF Docs'}
              </h2>
            </div>
            {activeDoc?.googleDriveUrl && (
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => handleCopyDocLink(activeDoc.googleDriveUrl)}
                  className="cursor-pointer rounded-xl border border-white/15 bg-white/[0.05] px-3 py-2 font-mono text-xs font-semibold text-slate-200 hover:text-white"
                >
                  {copiedDoc ? '✓ Copied PDF Link' : 'Copy PDF Link'}
                </button>
                <a
                  href={activeDoc.googleDriveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center rounded-xl bg-[#00e5ff] px-4 py-2 font-display text-xs font-extrabold text-slate-950 transition hover:brightness-110"
                >
                  {isVi ? 'Mở toàn màn hình ↗' : 'Open Fullscreen ↗'}
                </a>
              </div>
            )}
          </div>

          {docs.length === 0 ? (
            <div className="mt-5 rounded-2xl border border-white/[0.08] bg-[#060913]/80 p-8 text-center text-sm text-slate-400">
              {isVi
                ? 'Chưa có file PDF đính kèm. Admin có thể gắn link Google Drive PDF trong /admin.'
                : 'No PDF documents attached yet. Admin can embed Google Drive PDF links inside /admin.'}
            </div>
          ) : (
            <>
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
                          : 'border-white/[0.08] bg-[#060913]/75 hover:border-white/25'
                      }`}
                    >
                      <div className="flex w-full items-center justify-between gap-2">
                        <span className="rounded-md bg-[#8b5cf6]/20 px-2 py-0.5 font-mono text-[10px] font-bold text-[#c4b5fd] uppercase">
                          {doc.type}
                        </span>
                        <span className={`font-mono text-[10px] ${hasUrl ? 'text-[#00e676]' : 'text-amber-300'}`}>
                          {hasUrl ? '● PDF Ready' : '○ Pending Link'}
                        </span>
                      </div>
                      <span className="mt-2 line-clamp-1 font-display text-sm font-bold text-white">
                        📄 {doc.title}
                      </span>
                      {doc.description && (
                        <span className="mt-1 line-clamp-2 text-xs text-slate-400">{doc.description}</span>
                      )}
                    </button>
                  );
                })}
              </div>

              {activeDoc && (
                <div className="mt-5">
                  {activeEmbedUrl ? (
                    <div className="overflow-hidden rounded-2xl border border-white/15 bg-[#060913] shadow-2xl">
                      <div className="flex items-center justify-between border-b border-white/10 bg-[#0d1324] px-4 py-2.5 font-mono text-xs text-slate-300">
                        <span className="truncate font-semibold text-white">📄 {activeDoc.title}</span>
                        <span className="shrink-0 text-[10.5px] text-slate-400">Google Drive PDF Preview</span>
                      </div>
                      <iframe
                        key={activeEmbedUrl}
                        src={activeEmbedUrl}
                        title={activeDoc.title}
                        className="h-[620px] w-full border-0 sm:h-[720px]"
                        allow="autoplay; fullscreen"
                        loading="lazy"
                      />
                    </div>
                  ) : (
                    <div className="rounded-2xl border border-amber-400/30 bg-amber-400/[0.06] p-7 text-center">
                      <p className="font-mono text-xs font-bold text-amber-300 uppercase">
                        PDF EMBED SLOT READY · {activeDoc.type}
                      </p>
                      <h3 className="mt-2 font-display text-lg font-bold text-white">{activeDoc.title}</h3>
                      <p className="mx-auto mt-2 max-w-xl text-xs text-slate-300 sm:text-sm">
                        {isVi
                          ? 'Admin chỉ cần dán link chia sẻ Google Drive PDF ("Bất kỳ ai có đường liên kết đều có thể xem") trong /admin để hiển thị file PDF trực tiếp tại đây.'
                          : 'Paste a Google Drive PDF share link ("Anyone with the link can view") in /admin to render the interactive PDF viewer inline here.'}
                      </p>
                    </div>
                  )}
                </div>
              )}
            </>
          )}
        </section>

        {/* 5. INPUT PARAMETERS & TECHNICAL SPECIFICATIONS (H2) */}
        <section id="parameters" className="mt-8 grid gap-6 lg:grid-cols-[1.25fr_1fr] scroll-mt-24">
          <div className="ai-card rounded-[26px] p-6 sm:p-8">
            <p className="font-mono text-[11px] font-bold tracking-widest text-[#00e5ff] uppercase">
              03 · INPUT PARAMETERS
            </p>
            <h2 className="mt-1.5 font-display text-xl font-extrabold text-white sm:text-2xl">
              {isVi ? 'Bảng Tham Số Chính & Gợi Ý Cấu Hình' : 'Key Input Parameters & Defaults'}
            </h2>

            {/* Dedicated Setup Parameter Pack Download Box (Google Drive) */}
            {bot.setupParameterUrl && (
              <div className="mt-4 flex flex-col justify-between gap-3 rounded-2xl border border-[#00e676]/40 bg-[#00e676]/[0.07] p-4 sm:flex-row sm:items-center">
                <div className="min-w-0">
                  <p className="font-mono text-[11px] font-bold tracking-wider text-[#00e676] uppercase">
                    ⚙️ {isVi ? 'Bộ Setup Parameter (.cbotset / .set)' : 'Ready-to-Import Setup Parameter Pack'}
                  </p>
                  <p className="mt-0.5 truncate font-mono text-xs text-slate-200">
                    {bot.setupParameterFileName || `${bot.slug}_Setup_Parameters.cbotset`}
                  </p>
                </div>
                <div className="flex shrink-0 flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => handleCopyParamLink(bot.setupParameterUrl!)}
                    className="cursor-pointer rounded-xl border border-white/15 bg-white/[0.06] px-3 py-2 font-mono text-[11px] font-semibold text-slate-200 hover:text-white"
                  >
                    {copiedParam ? '✓ Copied' : 'Copy Link'}
                  </button>
                  <a
                    href={bot.setupParameterUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#00e676] px-4 py-2 font-display text-xs font-extrabold text-slate-950 transition hover:brightness-110"
                  >
                    ⬇ {isVi ? 'Tải Setup Parameter (Google Drive) ↗' : 'Download Setup Pack ↗'}
                  </a>
                </div>
              </div>
            )}

            <div className="mt-5 overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-white/10 font-mono text-[11px] text-slate-400 uppercase">
                    <th className="pb-2.5 pr-3">Parameter</th>
                    <th className="pb-2.5 pr-3">Default</th>
                    <th className="pb-2.5">{isVi ? 'Chức năng' : 'Purpose'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.06]">
                  {seoDetails.parameters.map((p) => (
                    <tr key={p.name}>
                      <td className="py-3 pr-3 font-mono text-xs font-bold text-[#00e5ff]">{p.name}</td>
                      <td className="py-3 pr-3 font-mono text-xs text-[#00e676] whitespace-nowrap">{p.defaultVal}</td>
                      <td className="py-3 text-xs leading-relaxed text-slate-300">{p.desc}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="ai-card rounded-[26px] p-6 sm:p-8">
            <p className="font-mono text-[11px] font-bold tracking-widest text-[#00e676] uppercase">
              04 · TECHNICAL SPECS
            </p>
            <h2 className="mt-1.5 font-display text-xl font-extrabold text-white sm:text-2xl">
              {isVi ? 'Thông Số Kỹ Thuật & Bảo Mật' : 'System Metadata & Security'}
            </h2>
            <dl className="mt-4 divide-y divide-white/[0.07] text-xs sm:text-sm">
              {[
                { k: 'Platform', v: bot.platform },
                { k: 'Category', v: bot.category },
                { k: 'Markets', v: bot.markets },
                { k: 'Timeframe', v: bot.timeframe },
                { k: 'Package File', v: `${normalizedFileName} (${bot.fileSize})`, mono: true },
                { k: 'License Product ID', v: bot.licenseProductId || bot.id.toUpperCase(), mono: true },
                {
                  k: isMt5 ? 'MT5 Permissions' : 'cTrader AccessRights',
                  v: isMt5 ? 'Allow Algo Trading + WebRequest URLs' : 'AccessRights.None (Cloud Safe)',
                  mono: true,
                },
                { k: 'Security Protocol', v: 'Local + Edge ECDSA P-256', mono: true },
              ].map((row) => (
                <div key={row.k} className="flex items-center justify-between gap-4 py-2.5">
                  <dt className="text-slate-400">{row.k}</dt>
                  <dd className={`text-right font-semibold ${row.mono ? 'font-mono text-xs text-[#00e5ff]' : 'text-white'}`}>
                    {row.v}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* 6. WHEN TO RUN VS WHEN TO PAUSE (OPERATIONAL DISCIPLINE — H2) */}
        <section id="run-pause" className="mt-8 grid gap-6 md:grid-cols-2 scroll-mt-24">
          <div className="rounded-[26px] border border-[#00e676]/30 bg-[#00e676]/[0.05] p-6 sm:p-7">
            <p className="font-mono text-[11px] font-bold tracking-widest text-[#00e676] uppercase">
              ✓ OPTIMAL CONDITIONS
            </p>
            <h2 className="mt-1.5 font-display text-xl font-extrabold text-white">
              {isVi ? 'Khi nào nên bật hệ thống' : 'When to Run This System'}
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm leading-relaxed text-slate-200">
              {seoDetails.whenToRun.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <span className="mt-0.5 font-bold text-[#00e676]">✓</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-[26px] border border-rose-500/30 bg-rose-500/[0.05] p-6 sm:p-7">
            <p className="font-mono text-[11px] font-bold tracking-widest text-rose-400 uppercase">
              ⚠ RISK &amp; PAUSE RULES
            </p>
            <h2 className="mt-1.5 font-display text-xl font-extrabold text-white">
              {isVi ? 'Khi nào nên tạm dừng Bot' : 'When to Pause or Stand Aside'}
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm leading-relaxed text-slate-200">
              {seoDetails.whenToPause.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <span className="mt-0.5 font-bold text-rose-400">!</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* 7. INSTALLATION GUIDE & VIP IB ACTIVATION (H2 — AUTO MT5 vs CTRADER) */}
        <section id="install" className="ai-card mt-8 rounded-[26px] p-6 sm:p-8 scroll-mt-24">
          <div className="grid gap-8 lg:grid-cols-[1.35fr_1fr] lg:items-start">
            <div>
              <p className="font-mono text-[11px] font-bold tracking-widest text-[#00e5ff] uppercase">
                {isMt5
                  ? '05 · MT5 EA INSTALLATION & ACTIVATION GUIDE'
                  : '05 · QUICK INSTALLATION (HOW-TO)'}
              </p>
              <h2 className="mt-1.5 font-display text-xl font-extrabold text-white sm:text-2xl">
                {isMt5
                  ? isVi
                    ? `Hướng Dẫn Cài Đặt & Kích Hoạt ${bot.name} Trên ${bot.platform}`
                    : `${bot.platform} EA Installation & Activation Guide — TAKEPROFIT`
                  : isVi
                  ? `3 bước cài đặt ${bot.name} trên cTrader`
                  : `3 Steps to Install & Run ${bot.name}`}
              </h2>

              {isMt5 ? (
                <div className="mt-5 space-y-5 text-sm leading-relaxed text-slate-300">
                  {/* Step 1: Configure System Settings on MT5 */}
                  <div className="rounded-2xl border border-white/[0.08] bg-[#060913]/85 p-5">
                    <h3 className="font-display text-base font-bold text-[#00e5ff]">
                      {isVi
                        ? 'Bước 1: Cấu hình hệ thống trên MT5'
                        : 'Step 1: Configure System Settings on MT5'}
                    </h3>
                    <ol className="mt-3 space-y-2.5 text-xs sm:text-sm">
                      <li>
                        <strong className="font-mono text-white">1.</strong>{' '}
                        {isVi ? (
                          <>
                            Mở MT5, vào <strong className="text-white">Tools → Options</strong> (hoặc nhấn{' '}
                            <code className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-xs text-[#00e5ff]">Ctrl + O</code>).
                          </>
                        ) : (
                          <>
                            Open MT5, go to <strong className="text-white">Tools → Options</strong> (or press{' '}
                            <code className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-xs text-[#00e5ff]">Ctrl + O</code>).
                          </>
                        )}
                      </li>
                      <li>
                        <strong className="font-mono text-white">2.</strong>{' '}
                        {isVi ? (
                          <>
                            Chuyển sang tab <strong className="text-white">Expert Advisors</strong> và tích chọn{' '}
                            <strong className="text-white">Allow Algorithmic Trading</strong> cùng{' '}
                            <strong className="text-white">Allow WebRequest for listed URL</strong>.
                          </>
                        ) : (
                          <>
                            Switch to the <strong className="text-white">Expert Advisors</strong> tab and check{' '}
                            <strong className="text-white">Allow Algorithmic Trading</strong> and{' '}
                            <strong className="text-white">Allow WebRequest for listed URL</strong>.
                          </>
                        )}
                      </li>
                      <li>
                        <strong className="font-mono text-white">3.</strong>{' '}
                        {isVi
                          ? 'Nhấp đúp vào "+ add new URL like \'https://www.mql5.com\'" và thêm lần lượt 2 đường dẫn sau:'
                          : 'Double-click on "+ add new URL like \'https://www.mql5.com\'" and add the following two URLs one by one:'}
                        <div className="mt-2.5 space-y-2">
                          {['https://script.google.com', 'https://script.googleusercontent.com'].map(
                            (url) => (
                              <div
                                key={url}
                                className="flex items-center justify-between gap-2 rounded-xl border border-[#00e5ff]/25 bg-[#0b1224] px-3 py-2"
                              >
                                <code className="truncate font-mono text-xs font-semibold text-[#00e676]">
                                  {url}
                                </code>
                                <button
                                  type="button"
                                  onClick={() => handleCopyMt5Url(url)}
                                  className="shrink-0 cursor-pointer rounded-lg border border-white/15 bg-white/[0.06] px-2.5 py-1 font-mono text-[10.5px] font-bold text-slate-200 transition hover:border-[#00e5ff]/60 hover:text-[#00e5ff]"
                                >
                                  {copiedUrl === url ? '✓ Copied' : 'Copy URL'}
                                </button>
                              </div>
                            )
                          )}
                        </div>
                      </li>
                      <li>
                        <strong className="font-mono text-white">4.</strong>{' '}
                        {isVi ? (
                          <>
                            Nhấn <strong className="text-white">OK</strong> để lưu cài đặt.
                          </>
                        ) : (
                          <>
                            Click <strong className="text-white">OK</strong> to save your settings.
                          </>
                        )}
                      </li>
                    </ol>
                  </div>

                  {/* Step 2: Attach the EA & Activate License */}
                  <div className="rounded-2xl border border-white/[0.08] bg-[#060913]/85 p-5">
                    <h3 className="font-display text-base font-bold text-[#00e676]">
                      {isVi
                        ? 'Bước 2: Gắn EA lên biểu đồ & Kích hoạt License'
                        : 'Step 2: Attach the EA & Activate License'}
                    </h3>
                    <ol className="mt-3 space-y-2.5 text-xs sm:text-sm">
                      <li>
                        <strong className="font-mono text-white">1.</strong>{' '}
                        {isVi
                          ? `Kéo thả file EA (${normalizedFileName}) vào biểu đồ cặp tiền bạn muốn giao dịch (và nạp file Setup Parameter nếu có).`
                          : `Drag and drop the EA (${normalizedFileName}) onto your desired trading chart (and load the Setup Parameter file if provided).`}
                      </li>
                      <li>
                        <strong className="font-mono text-white">2.</strong>{' '}
                        {isVi
                          ? 'Nhập mã License Key đã được cấp cho số tài khoản giao dịch của bạn để kích hoạt.'
                          : 'Enter the License Key assigned to your trading account to activate.'}
                      </li>
                      <li className="rounded-xl border border-amber-400/25 bg-amber-400/[0.06] px-3.5 py-2.5 text-slate-200">
                        <strong className="text-amber-300">{isVi ? 'Lưu ý:' : 'Note:'}</strong>{' '}
                        {isVi
                          ? 'Nếu bạn chưa có License Key, vui lòng liên hệ trực tiếp qua '
                          : "If you don't have a License Key yet, please contact us via "}
                        <a
                          href={SITE_TG_GROUP_URL}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-bold text-[#38bdf8] underline hover:text-white"
                        >
                          Telegram Group TAKEPROFIT ↗
                        </a>{' '}
                        {isVi ? 'để nhận key miễn phí.' : 'to receive a free key.'}
                      </li>
                    </ol>
                  </div>

                  {/* Embedded MT5 Installation Video Guide (Google Drive) */}
                  <div className="overflow-hidden rounded-2xl border border-[#00e5ff]/30 bg-[#060913]">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-[#0d1324] px-4 py-2.5">
                      <span className="inline-flex items-center gap-2 font-mono text-xs font-bold text-[#00e5ff]">
                        <span>▶</span>
                        <span>
                          {isVi
                            ? 'Video Hướng Dẫn Cài Đặt & Kích Hoạt EA Trên MT5'
                            : 'MT5 EA Installation & Activation Video Tutorial'}
                        </span>
                      </span>
                      <a
                        href={MT5_TUTORIAL_DRIVE_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="rounded-lg border border-[#00e5ff]/40 bg-[#00e5ff]/15 px-2.5 py-1 font-mono text-[10.5px] font-bold text-[#00e5ff] transition hover:bg-[#00e5ff]/25"
                      >
                        {isVi ? 'Mở toàn màn hình ↗' : 'Open Fullscreen ↗'}
                      </a>
                    </div>
                    <iframe
                      src={MT5_TUTORIAL_EMBED_URL}
                      title="MT5 EA Installation Video Tutorial"
                      className="h-[360px] w-full border-0 bg-[#0b1020] sm:h-[420px]"
                      allow="autoplay; fullscreen"
                      loading="lazy"
                    />
                  </div>
                </div>
              ) : (
                <ol className="mt-4 space-y-3 text-sm leading-relaxed text-slate-300">
                  <li>
                    <strong className="font-mono text-[#00e5ff]">01.</strong>{' '}
                    {isVi ? 'Tải gói dùng thử' : 'Download'} <code className="font-mono text-white">{normalizedFileName}</code>{' '}
                    {isVi ? 'từ nút Google Drive phía trên.' : 'from the official Google Drive link above.'}
                  </li>
                  <li>
                    <strong className="font-mono text-[#00e5ff]">02.</strong>{' '}
                    {isVi
                      ? `Nhấp đúp file để nạp vào ${bot.platform} (AccessRights.None — không cảnh báo Full Access) và gắn lên biểu đồ ${bot.markets}.`
                      : `Double-click to import into ${bot.platform} (AccessRights.None — zero Full Access prompts) and attach to a ${bot.markets} chart.`}
                  </li>
                  <li>
                    <strong className="font-mono text-[#00e5ff]">03.</strong>{' '}
                    {isVi ? 'Nhập key thử nghiệm' : 'Enter sandbox key'}{' '}
                    <code className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-xs text-[#00e676]">
                      ALG-DEMO-TRIAL14
                    </code>{' '}
                    {isVi
                      ? 'để test ngay 14 ngày, hoặc kích hoạt License VIP ECDSA P-256.'
                      : 'for instant 14-day testing, or activate a full ECDSA P-256 VIP license.'}
                  </li>
                </ol>
              )}
            </div>

            <div className="rounded-2xl border border-[#00e5ff]/30 bg-[#0b1328] p-6">
              <strong className="block font-display text-lg text-white">
                {isVi ? 'Nhận License VIP miễn phí qua IB' : 'Complimentary VIP License via IB'}
              </strong>
              <p className="mt-2 text-xs leading-relaxed text-slate-300 sm:text-sm">
                {isVi
                  ? 'Mở tài khoản Raw ECN tại IC Markets hoặc FxPro dưới liên kết IB TAKEPROFIT để nhận bản quyền VIP và setfile tối ưu miễn phí.'
                  : 'Open an IC Markets or FxPro Raw ECN account under TAKEPROFIT IB for free VIP activation and optimized setfiles.'}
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
        </section>

        {/* 8. VERSION CHANGELOG & AUTHOR E-E-A-T CREDENTIALS (H2) */}
        <section id="changelog" className="mt-8 grid gap-6 lg:grid-cols-[1.3fr_1fr] scroll-mt-24">
          <div className="ai-card rounded-[26px] p-6 sm:p-8">
            <p className="font-mono text-[11px] font-bold tracking-widest text-[#a78bfa] uppercase">
              06 · RELEASE HISTORY
            </p>
            <h2 className="mt-1.5 font-display text-xl font-extrabold text-white">
              {isVi ? 'Lịch Sử Cập Nhật (Changelog)' : 'Version Changelog'}
            </h2>
            <div className="mt-4 space-y-3">
              {seoDetails.changelog.map((rel) => (
                <div
                  key={rel.version}
                  className="rounded-2xl border border-white/[0.08] bg-[#060913]/80 p-4"
                >
                  <div className="flex items-center justify-between gap-2 font-mono text-xs">
                    <span className="font-bold text-[#00e5ff]">{rel.version}</span>
                    <span className="text-slate-400">{rel.date}</span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-300">{rel.notes}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="ai-card flex flex-col justify-between rounded-[26px] p-6 sm:p-8">
            <div>
              <p className="font-mono text-[11px] font-bold tracking-widest text-[#00e676] uppercase">
                VERIFIED AUTHOR · E-E-A-T
              </p>
              <div className="mt-4 flex items-center gap-4">
                <img
                  src={SITE_FOUNDER_AVATAR}
                  alt={SITE_FOUNDER_NAME}
                  width={56}
                  height={56}
                  className="h-14 w-14 rounded-2xl object-cover ring-2 ring-[#00e5ff]/40"
                />
                <div>
                  <h3 className="font-display text-lg font-extrabold text-white">{SITE_FOUNDER_NAME}</h3>
                  <p className="text-xs text-slate-400">
                    Founder &amp; Lead Quantitative Architect — TAKEPROFIT
                  </p>
                </div>
              </div>
              <p className="mt-4 text-xs leading-relaxed text-slate-300 sm:text-sm">
                {isVi
                  ? 'Chuyên sâu phát triển hệ thống cBot/Indicator cTrader Automate (.NET 6), phân tích định lượng chênh lệch lãi suất trái phiếu chính phủ 2Y/10Y TIPS và giải pháp bảo vệ bản quyền ECDSA P-256.'
                  : 'Quantitative systems developer specializing in cTrader Automate (.NET 6), sovereign bond yield-spread models (2Y/10Y TIPS), and ECDSA P-256 cryptographic licensing.'}
              </p>
            </div>
            <div className="mt-5 flex flex-wrap gap-2 pt-3 border-t border-white/[0.07]">
              <Link to={lp('/about')} className="btn btn-ghost !py-2 !text-xs">
                {isVi ? 'Hồ sơ tác giả →' : 'Author Profile →'}
              </Link>
              <a
                href={SITE_FOUNDER_FB_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-ghost !py-2 !text-xs"
              >
                Facebook ↗
              </a>
            </div>
          </div>
        </section>

        {/* 9. PRODUCT FAQ ACCORDION (H2 — MATCHED TO FAQPage JSON-LD) + BACKTEST DISCLAIMER */}
        <section id="faq" className="ai-card mt-8 rounded-[26px] p-6 sm:p-8 scroll-mt-24">
          <p className="font-mono text-[11px] font-bold tracking-widest text-[#00e5ff] uppercase">
            07 · FREQUENTLY ASKED QUESTIONS
          </p>
          <h2 className="mt-1.5 font-display text-xl font-extrabold text-white sm:text-2xl">
            {isVi ? `Câu hỏi thường gặp về ${bot.name}` : `Frequently Asked Questions about ${bot.name}`}
          </h2>

          <div className="mt-5 space-y-2.5">
            {seoDetails.faqs.map((item, idx) => {
              const open = openFaqIdx === idx;
              return (
                <div
                  key={item.q}
                  className="overflow-hidden rounded-2xl border border-white/[0.08] bg-[#060913]/80"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaqIdx(open ? null : idx)}
                    className="flex w-full cursor-pointer items-center justify-between gap-4 px-5 py-4 text-left font-display text-sm font-bold text-white transition hover:text-[#00e5ff]"
                    aria-expanded={open}
                  >
                    <span>{item.q}</span>
                    <span className="font-mono text-base text-[#00e5ff]">{open ? '−' : '+'}</span>
                  </button>
                  {open && (
                    <div className="border-t border-white/[0.06] px-5 py-3.5 text-xs leading-relaxed text-slate-300 sm:text-sm">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <p className="mt-6 rounded-2xl border border-amber-400/25 bg-amber-400/[0.05] px-4 py-3 text-[11.5px] leading-relaxed text-slate-300">
            <strong className="text-amber-300">
              {isVi ? 'Cảnh báo rủi ro Backtest & Giao dịch tự động:' : 'Hypothetical Backtest & Algo Risk Notice:'}
            </strong>{' '}
            {isVi
              ? 'Kết quả backtest lịch sử và các chỉ số Win Rate / Profit Factor chỉ mang tính minh họa kỹ thuật, không đảm bảo lợi nhuận tương lai. Luôn kiểm thử kỹ trên tài khoản Demo trước khi giao dịch Live. Xem đầy đủ tại '
              : 'Historical backtest metrics (Win Rate, Profit Factor, Max Drawdown) have inherent limitations and do not guarantee future live results. Always test thoroughly on Demo first. Read full '}
            <Link to={lp('/disclaimer')} className="text-[#00e5ff] underline">
              {isVi ? 'Cảnh báo rủi ro' : 'Risk Disclaimer'}
            </Link>
            .
          </p>
        </section>

        {/* Related Store Products */}
        {relatedBots.length > 0 && (
          <div className="mt-14">
            <div className="mb-6 flex items-center justify-between gap-4">
              <div>
                <p className="font-mono text-[11px] font-bold tracking-widest text-[#00e5ff] uppercase">
                  MORE IN AI ALGO STORE
                </p>
                <h2 className="mt-1 font-display text-2xl font-extrabold text-white">
                  {isVi ? 'Khám phá thêm cBot & Indicator khác' : 'Explore Other AI Algo Systems'}
                </h2>
              </div>
              <Link to={lp('/algo-bots')} className="btn btn-ghost !py-2 !text-xs">
                {isVi ? 'Xem cửa hàng →' : 'View Store →'}
              </Link>
            </div>

            <div className="grid gap-5 md:grid-cols-3">
              {relatedBots.map((item) => (
                <Link
                  key={item.id}
                  to={lp(`/algo-bots/${item.slug}`)}
                  className="ai-card group flex gap-4 rounded-[24px] p-5 transition hover:-translate-y-1"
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
                    <span className="font-mono text-[10.5px] font-bold text-[#00e5ff] uppercase">
                      {item.category} · ★ {(item.rating ?? 4.9).toFixed(1)}
                    </span>
                    <h3 className="mt-1 line-clamp-2 font-display text-base font-bold text-white group-hover:text-[#00e5ff]">
                      {item.name}
                    </h3>
                    <p className="mt-1.5 line-clamp-2 text-xs text-slate-400">{item.tagline}</p>
                    <span className="mt-3 inline-flex items-center gap-1 font-mono text-[11px] font-bold text-[#00e676]">
                      {isVi ? 'Xem sản phẩm →' : 'Inspect Model →'}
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
