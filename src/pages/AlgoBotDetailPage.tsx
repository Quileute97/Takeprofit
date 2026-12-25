import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { AlgoBotLogo } from '../components/Visuals';
import { SITE_FB_GROUP_URL } from '../config/site';
import { useCmsAlgoBots } from '../data/cmsStore';
import { useI18n } from '../i18n/I18nContext';

export const AlgoBotDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { locale, lp } = useI18n();
  const isVi = locale === 'vi';
  const algoBots = useCmsAlgoBots();
  const [copied, setCopied] = useState(false);

  const bot = algoBots.find((b) => b.slug === slug || b.id === slug);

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
              ? 'Sản phẩm có thể đã đổi đường dẫn hoặc bị gỡ khỏi danh mục.'
              : 'This trading system may have moved or been removed from the catalog.'}
          </p>
          <div className="mt-6 flex justify-center">
            <Link to={lp('/algo-bots')} className="btn btn-primary !py-2.5 !text-sm">
              ← {isVi ? 'Quay lại danh mục Algo & Bots' : 'Back to All Algo & Bots'}
            </Link>
          </div>
        </div>
      </section>
    );
  }

  const relatedBots = algoBots.filter((b) => b.id !== bot.id).slice(0, 3);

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

      <section className="relative mx-auto max-w-[1200px] px-5 pt-28 sm:px-8 sm:pt-36">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-2 font-mono text-xs text-muted">
          <Link to={lp('/')} className="transition hover:text-strong">
            {isVi ? 'Trang chủ' : 'Home'}
          </Link>
          <span>/</span>
          <Link to={lp('/algo-bots')} className="transition hover:text-strong">
            Algo &amp; Bots
          </Link>
          <span>/</span>
          <span className="truncate font-semibold text-accent">{bot.name}</span>
        </nav>

        {/* Main Product Showcase Card */}
        <div
          className="glass relative overflow-hidden p-6 sm:p-10"
          style={{ borderRadius: 32 }}
        >
          <div
            className="pointer-events-none absolute inset-0 opacity-80"
            style={{
              background: `radial-gradient(45% 80% at 15% 15%, ${accentGlow}, transparent 72%)`,
            }}
          />

          <div className="relative grid gap-8 lg:grid-cols-[260px_1fr] lg:items-start lg:gap-10">
            {/* Left: Large 4x6 Portrait Bot Logo / Cover */}
            <div className="flex flex-col items-center gap-4">
              <AlgoBotLogo
                name={bot.name}
                category={bot.category}
                logoUrl={bot.logoUrl}
                portrait
                size={240}
                className="shadow-2xl ring-1 ring-white/10"
              />
              <div className="flex flex-wrap justify-center gap-1.5">
                <span className="rounded-full border border-tint/15 bg-bg/70 px-3 py-1 font-mono text-[11px] font-semibold text-soft">
                  {bot.platform}
                </span>
                <span className="rounded-full border border-tint/15 bg-bg/70 px-3 py-1 font-mono text-[11px] text-muted">
                  {bot.version}
                </span>
              </div>
            </div>

            {/* Right: Product Info, Metrics & Actions */}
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
                  <span className="rounded-full border border-amber-400/35 bg-amber-400/10 px-3 py-1 font-mono text-[11px] font-bold text-amber-300">
                    {bot.trialDays}-DAY FREE TRIAL
                  </span>
                  <span className="rounded-full border border-tint/12 bg-tint/[0.04] px-3 py-1 font-mono text-[11px] text-muted">
                    Updated: {bot.updatedAt}
                  </span>
                </div>

                <h1 className="text-grad tight mt-4 font-display text-3xl font-extrabold leading-tight sm:text-4xl lg:text-[2.6rem]">
                  {bot.name}
                </h1>
                <p className="mt-3 text-base font-medium leading-relaxed text-ink sm:text-lg">
                  {bot.tagline}
                </p>
                <p className="mt-3 text-sm leading-relaxed text-muted sm:text-[0.96rem]">
                  {bot.description}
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

              {/* Download & License Box */}
              <div className="space-y-3 rounded-2xl border border-[#00e5ff]/35 bg-[#00e5ff]/[0.06] p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-2 font-mono text-xs font-bold tracking-wider text-[#00e5ff] uppercase">
                    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                      <path d="M7.71 3.5 1.15 15l3.43 5.95L11.14 9.5 7.71 3.5Zm1.14 11L5.43 20.5h13.14l3.43-6H8.85Zm13.43-1L15.71 2.5H8.85l6.57 11.45 6.86-.45Z" />
                    </svg>
                    Google Drive Trial Package · {bot.fileName} ({bot.fileSize})
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyDrive}
                    className="cursor-pointer rounded-lg border border-tint/15 bg-tint/[0.06] px-3 py-1 font-mono text-[11px] font-semibold text-soft transition hover:text-strong"
                  >
                    {copied ? '✓ Copied Drive Link!' : 'Copy Drive Link'}
                  </button>
                </div>

                <div className="flex flex-wrap gap-3">
                  <a
                    href={bot.googleDriveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-primary flex-1 !py-3 !text-sm"
                  >
                    ⬇ {isVi ? 'Tải Dùng Thử Miễn Phí (Google Drive)' : 'Download Free Trial (Google Drive)'} ↗
                  </a>
                  <Link
                    to={lp('/ctrader-license')}
                    className="inline-flex items-center justify-center gap-1.5 rounded-full border border-[#00e676]/45 bg-[#00e676]/15 px-5 py-3 font-display text-sm font-bold text-[#00e676] transition hover:bg-[#00e676]/25"
                  >
                    🔑 {isVi ? 'Kích hoạt License Key' : 'Activate License Key'}
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Features & Technical Specs Grid */}
        <div className="mt-8 grid gap-6 lg:grid-cols-[1.3fr_1fr]">
          {/* Features */}
          <div className="glass p-6 sm:p-8" style={{ borderRadius: 26 }}>
            <p className="tag">{isVi ? 'Tính năng nổi bật' : 'Core Capabilities'}</p>
            <h2 className="mt-1.5 font-display text-xl font-bold text-strong sm:text-2xl">
              {isVi ? 'Kiến trúc & Cơ chế giao dịch' : 'Strategy Architecture & Key Features'}
            </h2>
            <ul className="mt-5 space-y-3 text-sm leading-relaxed text-soft sm:text-[0.95rem]">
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

          {/* Technical Specifications */}
          <div className="glass p-6 sm:p-8" style={{ borderRadius: 26 }}>
            <p className="tag">{isVi ? 'Thông số kỹ thuật' : 'Technical Specifications'}</p>
            <h2 className="mt-1.5 font-display text-xl font-bold text-strong sm:text-2xl">
              {isVi ? 'Cấu hình hệ thống' : 'System Metadata'}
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
                { k: 'Security Protocol', v: 'ECDSA P-256 Edge Validation', mono: true },
                { k: 'Free Trial Period', v: `${bot.trialDays} Days (Sandbox Key: ALG-DEMO-TRIAL14)` },
              ].map((row) => (
                <div key={row.k} className="flex items-center justify-between gap-4 py-2.5">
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
        </div>

        {/* Installation & Free VIP IB Support */}
        <div className="glass mt-8 p-6 sm:p-8" style={{ borderRadius: 26 }}>
          <div className="grid gap-8 lg:grid-cols-[1.2fr_1fr] lg:items-center">
            <div>
              <p className="tag">Quick Installation</p>
              <h2 className="mt-1.5 font-display text-xl font-bold text-strong sm:text-2xl">
                {isVi
                  ? `Hướng dẫn cài đặt ${bot.name} trên cTrader`
                  : `How to Install & Run ${bot.name}`}
              </h2>
              <ol className="mt-4 space-y-2.5 text-sm text-soft">
                <li>
                  <strong className="text-accent">01.</strong> Download <code className="font-mono text-strong">{bot.fileName}</code> from the Google Drive button above.
                </li>
                <li>
                  <strong className="text-accent">02.</strong> Double-click the file to import into <strong>{bot.platform}</strong> and attach it to a <strong>{bot.markets}</strong> ({bot.timeframe}) chart.
                </li>
                <li>
                  <strong className="text-accent">03.</strong> Enter sandbox key <code className="rounded bg-tint/10 px-1.5 py-0.5 font-mono text-xs text-[#00e676]">ALG-DEMO-TRIAL14</code> for instant testing, or request a full VIP License Key for IC Markets / FxPro IB accounts.
                </li>
              </ol>
            </div>

            <div className="rounded-2xl border border-[#1877F2]/35 bg-[#1877F2]/10 p-6">
              <strong className="block font-display text-lg text-strong">
                {isVi ? 'Nhận bản quyền VIP miễn phí cho khách hàng IB' : 'Free VIP License for Official IB Accounts'}
              </strong>
              <p className="mt-2 text-sm leading-relaxed text-soft">
                {isVi
                  ? 'Mở tài khoản IC Markets hoặc FxPro qua liên kết IB của TAKEPROFIT và tham gia Group Facebook để nhận setfile tối ưu cùng License VIP.'
                  : 'Open an IC Markets or FxPro account under TAKEPROFIT IB and join our Facebook Group to receive optimized setfiles and a complimentary VIP license.'}
              </p>
              <div className="mt-4 flex flex-wrap gap-2.5">
                <Link to={lp('/ib-partners')} className="btn btn-primary !py-2.5 !text-xs">
                  🤝 IB Registration Hub →
                </Link>
                <a
                  href={SITE_FB_GROUP_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#1877F2] px-4 py-2.5 font-display text-xs font-bold text-white transition hover:bg-[#166fe5]"
                >
                  Facebook Group ↗
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Related Algo / Bot Systems */}
        {relatedBots.length > 0 && (
          <div className="mt-14">
            <div className="mb-6 flex items-center justify-between gap-4">
              <div>
                <p className="tag">{isVi ? 'Sản phẩm khác' : 'More Trading Systems'}</p>
                <h2 className="mt-1 font-display text-2xl font-bold text-strong">
                  {isVi ? 'Khám phá thêm Algo & Bot khác' : 'Explore Other Algo & Bot Systems'}
                </h2>
              </div>
              <Link to={lp('/algo-bots')} className="btn btn-ghost !py-2 !text-xs">
                {isVi ? 'Xem tất cả →' : 'View All Systems →'}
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
                      {item.category} · {item.version}
                    </span>
                    <h3 className="mt-1 line-clamp-2 font-display text-base font-bold text-strong group-hover:text-accent">
                      {item.name}
                    </h3>
                    <p className="mt-1.5 line-clamp-2 text-xs text-muted">{item.tagline}</p>
                    <span className="mt-3 inline-flex items-center gap-1 font-mono text-[11px] font-bold text-[#00e676]">
                      {isVi ? 'Xem chi tiết →' : 'View Product →'}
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
