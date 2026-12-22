import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { BrokerBadge } from '../components/Visuals';
import { BROKERS } from '../data/brokers';
import { useI18n } from '../i18n/I18nContext';

type PartnerFilterTab = 'all' | 'trader' | 'ib';

export const IbPartnersPage: React.FC = () => {
  const { t, lp } = useI18n();
  const [activeTab, setActiveTab] = useState<PartnerFilterTab>('all');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const icBroker = BROKERS.find((b) => b.id === 'icmarkets')!;
  const fxproBroker = BROKERS.find((b) => b.id === 'fxpro')!;
  const partnerBrokers = [icBroker, fxproBroker];

  const handleCopy = async (key: string, url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(null), 2000);
    } catch {}
  };

  return (
    <div className="relative overflow-hidden pb-12">
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div
          className="pointer-events-none absolute inset-0 [mask-image:linear-gradient(to_bottom,#000_55%,transparent)]"
          aria-hidden="true"
        >
          <div className="aurora" />
          <div className="grid-bg" />
        </div>

        <div className="relative mx-auto max-w-[1240px] px-5 pb-12 pt-32 text-center sm:px-8 sm:pb-16 sm:pt-40">
          <span className="inline-flex items-center gap-2.5 rounded-full border border-tint/[0.14] bg-tint/[0.04] py-1.5 pl-2 pr-4 text-[0.78rem] font-semibold tracking-wide text-accent backdrop-blur">
            <span className="h-2 w-2 animate-pulse rounded-full bg-[#00e676] shadow-[0_0_8px_#00e676]" />
            {t.ib.badge}
          </span>

          <h1 className="text-grad tight mx-auto mt-6 max-w-4xl text-[min(2.5rem,8.5vw)] font-bold leading-[1.1] sm:text-5xl lg:text-[4rem]">
            {t.ib.heroTitle1} <br />
            <span className="text-aurora accent-line">{t.ib.heroTitle2}</span>
          </h1>

          <p className="mx-auto mt-5 max-w-3xl text-[1.02rem] leading-relaxed text-muted sm:text-lg">
            {t.ib.heroDesc}
          </p>

          {/* Filter Tabs: All | Trader | Sub-IB */}
          <div className="mt-8 inline-flex flex-wrap items-center justify-center gap-1.5 rounded-2xl border border-tint/12 bg-tint/[0.04] p-1.5 backdrop-blur-xl">
            {(
              [
                { id: 'all', label: t.ib.tabAll },
                { id: 'trader', label: t.ib.tabTrader },
                { id: 'ib', label: t.ib.tabSubIb },
              ] as const
            ).map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`cursor-pointer rounded-xl px-4 py-2.5 font-display text-sm font-semibold transition ${
                    active
                      ? 'bg-inverse text-on-inverse shadow-sm'
                      : 'text-soft hover:text-strong'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Main 2 Official Partner Cards: IC Markets & FxPro */}
      <section className="mx-auto max-w-[1240px] px-5 sm:px-8">
        <div className="grid gap-6 lg:grid-cols-2">
          {partnerBrokers.map((broker) => {
            const isIc = broker.id === 'icmarkets';
            const traderUrl = broker.traderRefUrl!;
            const ibUrl = broker.ibRefUrl!;

            return (
              <article
                key={broker.id}
                className="glass spot relative flex flex-col justify-between overflow-hidden p-6 sm:p-8"
                style={{ borderRadius: 28 }}
              >
                <div
                  className="pointer-events-none absolute inset-0 opacity-80"
                  style={{
                    background: isIc
                      ? 'radial-gradient(50% 90% at 100% 0%, rgba(0, 230, 118, 0.13), transparent 70%)'
                      : 'radial-gradient(50% 90% at 100% 0%, rgba(235, 36, 39, 0.14), transparent 70%)',
                  }}
                />

                <div className="relative space-y-6">
                  {/* Broker Header with Official Logo */}
                  <div className="flex flex-wrap items-start justify-between gap-4 border-b border-line pb-5">
                    <div className="flex items-center gap-4">
                      <BrokerBadge
                        name={broker.name}
                        shortCode={broker.shortCode}
                        bg={broker.brandBg}
                        fg={broker.brandFg}
                        logoUrl={broker.logoUrl}
                        size={68}
                        radius={16}
                        className="shadow-lg"
                      />
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h2 className="font-display text-2xl font-extrabold text-strong sm:text-3xl">
                            {broker.name}
                          </h2>
                          <span
                            className={`rounded-full px-2.5 py-0.5 font-mono text-xs font-bold ${
                              isIc
                                ? 'border border-[#00e676]/35 bg-[#00e676]/15 text-[#00e676]'
                                : 'border border-rose-400/35 bg-rose-500/15 text-rose-300'
                            }`}
                          >
                            {t.ib.partnerIdLabel} {broker.partnerCode}
                          </span>
                        </div>
                        <p className="mt-1 text-xs font-medium text-muted">
                          {broker.headquarters} · Est. {broker.founded} · {broker.licenses.join(' • ')}
                        </p>
                      </div>
                    </div>

                    <div className="rounded-2xl border border-line bg-tint/[0.03] px-3.5 py-2 text-right">
                      <span className="block text-[10.5px] font-medium text-muted">Trustpilot / Score</span>
                      <strong className="num font-display text-xl font-extrabold text-accent">
                        ★ {broker.tpScore?.toFixed(1)} <span className="text-xs font-normal text-faint">/ 5.0</span>
                      </strong>
                    </div>
                  </div>

                  {/* Quick Spec Pills */}
                  <div className="flex flex-wrap gap-2">
                    <span className="rounded-full border border-tint/10 bg-tint/[0.04] px-3 py-1 text-xs text-soft">
                      Spread: <strong className="text-strong">{broker.spreadFrom}</strong>
                    </span>
                    <span className="rounded-full border border-tint/10 bg-tint/[0.04] px-3 py-1 text-xs text-soft">
                      Leverage: <strong className="text-strong">{broker.maxLeverage}</strong>
                    </span>
                    <span className="rounded-full border border-tint/10 bg-tint/[0.04] px-3 py-1 text-xs text-soft">
                      Platforms: <strong className="text-strong">{broker.platforms.join(', ')}</strong>
                    </span>
                  </div>

                  {/* Highlights */}
                  {broker.ibHighlights && (
                    <ul className="space-y-2 text-sm text-soft">
                      {broker.ibHighlights.map((item) => (
                        <li key={item} className="flex items-start gap-2.5">
                          <span className="mt-0.5 text-[#00e676]">✓</span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  )}

                  {/* 1. TRADER REGISTRATION PORTAL BOX */}
                  {(activeTab === 'all' || activeTab === 'trader') && (
                    <div className="space-y-3 rounded-2xl border border-[#00e5ff]/30 bg-[#00e5ff]/[0.05] p-4">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-[11px] font-bold tracking-wider text-[#00e5ff] uppercase">
                          🔹 {t.ib.traderCardLabel}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleCopy(`${broker.id}-trader`, traderUrl)}
                          className="cursor-pointer rounded-lg border border-tint/15 bg-tint/[0.06] px-2.5 py-1 font-mono text-[11px] font-semibold text-soft transition hover:text-strong"
                        >
                          {copiedKey === `${broker.id}-trader` ? `✓ ${t.ib.copiedBtn}` : t.ib.copyLinkBtn}
                        </button>
                      </div>

                      <div className="truncate rounded-xl border border-line bg-bg/70 px-3 py-2 font-mono text-xs text-soft">
                        {traderUrl}
                      </div>

                      <a
                        href={traderUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn-primary flex w-full items-center justify-center gap-2 !py-3 !text-sm"
                      >
                        <span>{t.ib.openTraderCta} ({broker.name})</span>
                        <svg className="h-4 w-4" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8">
                          <path d="M5 11 11 5M6 5h5v5" />
                        </svg>
                      </a>
                    </div>
                  )}

                  {/* 2. IB / SUB-IB PARTNER REGISTRATION PORTAL BOX */}
                  {(activeTab === 'all' || activeTab === 'ib') && (
                    <div className="space-y-3 rounded-2xl border border-[#00e676]/35 bg-[#00e676]/[0.06] p-4">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-[11px] font-bold tracking-wider text-[#00e676] uppercase">
                          🤝 {t.ib.subIbCardLabel}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleCopy(`${broker.id}-ib`, ibUrl)}
                          className="cursor-pointer rounded-lg border border-tint/15 bg-tint/[0.06] px-2.5 py-1 font-mono text-[11px] font-semibold text-soft transition hover:text-strong"
                        >
                          {copiedKey === `${broker.id}-ib` ? `✓ ${t.ib.copiedBtn}` : t.ib.copyLinkBtn}
                        </button>
                      </div>

                      <div className="truncate rounded-xl border border-line bg-bg/70 px-3 py-2 font-mono text-xs text-soft">
                        {ibUrl}
                      </div>

                      <a
                        href={ibUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-[#00e676]/50 bg-[#00e676]/20 px-5 py-3 font-display text-sm font-bold text-[#00e676] transition hover:bg-[#00e676]/30"
                      >
                        <span>{t.ib.registerSubIbCta} ({broker.name})</span>
                        <svg className="h-4 w-4" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8">
                          <path d="M5 11 11 5M6 5h5v5" />
                        </svg>
                      </a>
                    </div>
                  )}
                </div>

                {/* Card Footer: Link to Full Broker Review */}
                <div className="relative mt-6 border-t border-line pt-4">
                  <Link
                    to={lp(`/${broker.slug}`)}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-accent hover:underline"
                  >
                    <span>{t.ib.viewReviewBtn} ({broker.name})</span>
                    <span>→</span>
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Comparison Matrix Table */}
      <section className="mx-auto mt-16 max-w-[1240px] px-5 sm:mt-20 sm:px-8">
        <div className="glass overflow-hidden p-6 sm:p-8" style={{ borderRadius: 26 }}>
          <h2 className="font-display text-xl font-bold text-strong sm:text-2xl">
            {t.ib.matrixTitle}
          </h2>
          <div className="mt-5 overflow-x-auto">
            <table className="w-full min-w-[760px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-line text-xs font-semibold tracking-wider text-muted uppercase">
                  <th className="pb-3.5 pr-4">{t.ib.colBroker}</th>
                  <th className="pb-3.5 pr-4">{t.ib.colLicenses}</th>
                  <th className="pb-3.5 pr-4">{t.ib.colSpread}</th>
                  <th className="pb-3.5 pr-4">{t.ib.colPlatforms}</th>
                  <th className="pb-3.5 pr-4">{t.ib.colPartnerCode}</th>
                  <th className="pb-3.5 text-right">{t.ib.colActions}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {partnerBrokers.map((b) => (
                  <tr key={b.id}>
                    <td className="py-4 pr-4">
                      <div className="flex items-center gap-3">
                        <BrokerBadge
                          name={b.name}
                          shortCode={b.shortCode}
                          bg={b.brandBg}
                          fg={b.brandFg}
                          logoUrl={b.logoUrl}
                          size={42}
                          radius={10}
                        />
                        <div>
                          <strong className="block font-display text-base text-strong">{b.name}</strong>
                          <span className="text-xs text-muted">Trustpilot ★ {b.tpScore?.toFixed(1)}</span>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 pr-4 text-xs text-soft">{b.licenses.join(', ')}</td>
                    <td className="num py-4 pr-4 font-semibold text-strong">{b.spreadFrom}</td>
                    <td className="py-4 pr-4 text-xs text-soft">{b.platforms.join(', ')}</td>
                    <td className="py-4 pr-4">
                      <code className="rounded-lg border border-accent/30 bg-brand/10 px-2.5 py-1 font-mono text-xs font-bold text-accent">
                        {b.partnerCode}
                      </code>
                    </td>
                    <td className="py-4 text-right">
                      <div className="inline-flex flex-wrap justify-end gap-2">
                        <a
                          href={b.traderRefUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="rounded-full bg-brand px-3.5 py-1.5 font-display text-xs font-semibold text-white transition hover:opacity-90"
                        >
                          Trader ↗
                        </a>
                        <a
                          href={b.ibRefUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="rounded-full border border-[#00e676]/45 bg-[#00e676]/15 px-3.5 py-1.5 font-display text-xs font-bold text-[#00e676] transition hover:bg-[#00e676]/25"
                        >
                          Sub-IB ↗
                        </a>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Benefits & 3-Step Onboarding */}
      <section className="mx-auto mt-16 max-w-[1240px] space-y-14 px-5 sm:mt-20 sm:px-8">
        <div>
          <div className="max-w-2xl">
            <h2 className="text-grad tight text-2xl font-bold sm:text-3xl">{t.ib.whyTitle}</h2>
            <p className="mt-2 text-sm text-muted sm:text-base">{t.ib.whySubtitle}</p>
          </div>
          <div className="mt-6 grid gap-5 md:grid-cols-3">
            {t.ib.benefits.map((bf, idx) => (
              <div key={bf.title} className="glass spot p-6">
                <span className="text-num font-display text-3xl font-extrabold">0{idx + 1}</span>
                <h3 className="mt-4 font-display text-lg font-bold text-strong">{bf.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{bf.desc}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="glass p-6 sm:p-10" style={{ borderRadius: 28 }}>
          <h2 className="font-display text-xl font-bold text-strong sm:text-2xl">
            {t.ib.stepsTitle}
          </h2>
          <div className="mt-6 grid gap-6 md:grid-cols-3">
            {t.ib.steps.map((st) => (
              <div key={st.num} className="rounded-2xl border border-line bg-tint/[0.02] p-5">
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-brand/20 font-mono text-xs font-bold text-accent">
                  {st.num}
                </span>
                <h3 className="mt-3 font-display text-base font-bold text-strong">{st.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{st.desc}</p>
              </div>
            ))}
          </div>

          <div className="mt-7 flex flex-col items-start justify-between gap-4 rounded-2xl border border-[#1877F2]/35 bg-[#1877F2]/10 p-5 sm:flex-row sm:items-center">
            <div>
              <strong className="block font-display text-base text-strong">
                Cộng Đồng Facebook Group Hỗ Trợ Đối Tác IB &amp; Nhận License cTrader VIP
              </strong>
              <span className="text-xs text-soft sm:text-sm">
                Sau khi mở tài khoản hoặc đăng ký Sub-IB, tham gia Group Facebook chính thức để nhận hỗ trợ kích hoạt cây IB &amp; License cBot/Tool miễn phí.
              </span>
            </div>
            <a
              href="https://www.facebook.com/groups/1728973975626329"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex shrink-0 items-center gap-2 rounded-full bg-[#1877F2] px-5 py-2.5 font-display text-sm font-bold text-white transition hover:bg-[#166fe5]"
            >
              <span>Tham gia Group Facebook ↗</span>
            </a>
          </div>
        </div>
      </section>
    </div>
  );
};
