import React, { useState } from 'react';
import {
  SITE_EMAIL,
  SITE_FB_GROUP_URL,
  SITE_TG_CHANNEL_URL,
  SITE_TG_GROUP_URL,
  SITE_FOUNDER_AVATAR,
  SITE_FOUNDER_FB_URL,
  SITE_FOUNDER_NAME,
  SITE_ORIGIN,
} from '../config/site';
import { useI18n } from '../i18n/I18nContext';

const CORE_VALUES_EN = [
  {
    num: '01',
    title: 'By Traders — For Traders',
    desc: 'TAKEPROFIT is engineered from active institutional and retail market experience. Every framework, spread model, and tool is built for real execution.',
  },
  {
    num: '02',
    title: 'Community Value First',
    desc: 'We prioritize long-term trader survival and edge, publishing only actionable research, transparent broker data, and verifiable quantitative models.',
  },
  {
    num: '03',
    title: 'Radical Broker Transparency',
    desc: 'Every broker score is cross-verified from public Trustpilot & FPA trader reviews and Tier-1 regulatory registries — never fabricated for commissions.',
  },
  {
    num: '04',
    title: 'Clarity & Precision',
    desc: 'We translate complex bond-yield differentials, central bank rate cycles, and Smart Money structure into clear, repeatable trading workflows.',
  },
  {
    num: '05',
    title: 'Continuous Quantitative Refinement',
    desc: 'Markets evolve across monetary regimes, and our data feeds, cTrader Algo SDKs, and educational modules are continuously audited and upgraded.',
  },
  {
    num: '06',
    title: 'Sustainable Algo & Macro Ecosystem',
    desc: 'Connecting disciplined traders and IB networks with Tier-1 ECN liquidity, cryptographic cTrader tools, and live macro intelligence.',
  },
];

const CORE_VALUES_VI = [
  {
    num: '01',
    title: 'Be Trader - For Traders',
    desc: 'TAKEPROFIT được xây dựng từ trải nghiệm giao dịch thực chiến. Chúng tôi là trader, và mọi công cụ đều phục vụ trực tiếp cho trader.',
  },
  {
    num: '02',
    title: 'Tạo giá trị cho cộng đồng',
    desc: 'Luôn xem lợi ích bền vững của cộng đồng là ưu tiên hàng đầu, chỉ chia sẻ nội dung và công cụ định lượng mang lại giá trị thực tiễn.',
  },
  {
    num: '03',
    title: 'Thẳng thắn & trung thực',
    desc: 'Cung cấp thông tin về các sàn (broker) một cách khách quan từ dữ liệu công khai Trustpilot & FPA. TUYỆT ĐỐI KHÔNG tô hồng vì hoa hồng.',
  },
  {
    num: '04',
    title: 'Đơn giản & thực tế',
    desc: 'Hệ thống hóa kiến thức vĩ mô lãi suất và kỹ thuật tài chính bằng ngôn ngữ trực quan để người mới bắt đầu từ số 0 cũng tiếp cận được.',
  },
  {
    num: '05',
    title: 'Lắng nghe & hoàn thiện',
    desc: 'Liên tục cập nhật dữ liệu, thuật toán cTrader và lắng nghe góp ý để nền tảng ngày càng chuẩn xác hơn.',
  },
  {
    num: '06',
    title: 'Phát triển cùng cộng đồng',
    desc: 'Xây dựng cộng đồng TAKEPROFIT văn minh, giao dịch có kỷ luật bằng dữ liệu vĩ mô & công nghệ tự động hóa.',
  },
];

export const AboutPage: React.FC = () => {
  const { locale } = useI18n();
  const isVi = locale === 'vi';
  const [sent, setSent] = useState(false);

  const coreValues = isVi ? CORE_VALUES_VI : CORE_VALUES_EN;

  const founderBio = isVi
    ? 'Nhà sáng lập nền tảng TAKEPROFIT (takeprofit.cloud) — kết hợp phân tích định lượng vĩ mô chênh lệch lãi suất liên thị trường (Multi-Asset Macro & Rate Spread), dữ liệu xếp hạng sàn độc lập và hệ sinh thái phần mềm giao dịch thuật toán cTrader Automate.'
    : 'Founder of TAKEPROFIT (takeprofit.cloud) — uniting institutional Multi-Asset Macro & Bond Yield Spread valuation, independent data-driven Forex broker rankings, and ECDSA P-256 protected cTrader Automate trading systems.';

  const founderHighlights = isVi
    ? [
        'Sáng lập & Kiến trúc sư trưởng nền tảng TAKEPROFIT (takeprofit.cloud)',
        'Chuyên sâu giao dịch Vĩ mô Lãi suất Trái phiếu (Macro Rate Spread) & XAU/USD, GBP/USD, EUR/USD',
        'Phát triển hệ thống cBot, Indicator & Giải pháp bảo vệ bản quyền cTrader Algo (ECDSA P-256)',
        'Đối tác IB Chiến lược Chính thức tại IC Markets & FxPro',
      ]
    : [
        'Founder & Lead Quantitative Architect of TAKEPROFIT (takeprofit.cloud)',
        'Specialist in Multi-Asset Sovereign Yield Spreads (2Y/10Y TIPS) across GBP/USD, EUR/USD & XAU/USD',
        'Creator of Institutional cTrader cBots, Indicators & ECDSA P-256 Cryptographic Licensing Engine',
        'Official Strategic IB for IC Markets & FxPro',
      ];

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div
          className="pointer-events-none absolute inset-0 [mask-image:linear-gradient(to_bottom,#000_55%,transparent)]"
          aria-hidden="true"
        >
          <div className="aurora" />
          <div className="grid-bg" />
        </div>

        <div className="relative mx-auto max-w-[1240px] px-5 pb-16 pt-36 text-center sm:px-8 sm:pb-24 sm:pt-44">
          <span
            className="inline-flex items-center gap-2.5 rounded-full border border-tint/[0.12] bg-tint/[0.03] py-1.5 pl-1.5 pr-4 text-[0.82rem] text-soft backdrop-blur"
            data-hero=""
          >
            <b className="rounded-full bg-brand/15 px-2.5 py-0.5 text-[0.75rem] font-semibold text-accent">
              {isVi ? 'Từ 2019' : 'Est. 2019'}
            </b>
            {isVi ? 'Về TAKEPROFIT' : 'About TAKEPROFIT'}
          </span>

          <h1
            className="text-grad tight mx-auto mt-7 max-w-4xl text-[min(2.6rem,9vw)] font-bold leading-[1.1] sm:text-6xl lg:text-[4.4rem]"
            data-hero=""
            style={{ '--d': '80ms' } as React.CSSProperties}
          >
            {isVi ? (
              <>
                Những trader <br />
                <span className="text-aurora accent-line">viết cho trader.</span>
              </>
            ) : (
              <>
                Built by a trader, <br />
                <span className="text-aurora accent-line">engineered for traders.</span>
              </>
            )}
          </h1>

          <p
            className="mx-auto mt-6 max-w-2xl text-[1.08rem] leading-relaxed text-muted sm:text-lg"
            data-hero=""
            style={{ '--d': '160ms' } as React.CSSProperties}
          >
            {isVi
              ? 'Kết hợp tư duy vĩ mô định lượng, dữ liệu xếp hạng sàn minh bạch và công nghệ giao dịch tự động cTrader cho cộng đồng nhà đầu tư toàn cầu.'
              : 'Bridging sovereign yield-spread macro research, verifiable broker transparency, and algorithmic cTrader infrastructure in one unified terminal.'}
          </p>
        </div>
      </section>

      {/* Story Card */}
      <section className="mx-auto max-w-[1240px] px-5 sm:px-8">
        <div
          className="glass grid gap-10 p-8 sm:p-12 lg:grid-cols-[1fr_1.4fr] lg:gap-16"
          style={{ borderRadius: 28 }}
          data-reveal=""
        >
          <h2 className="text-grad tight text-3xl font-bold leading-tight sm:text-4xl">
            {isVi ? (
              <>
                Ghi lại hành trình,
                <br />
                để không ai phải đi một mình.
              </>
            ) : (
              <>
                Data over noise,
                <br />
                discipline over guesswork.
              </>
            )}
          </h2>
          <div className="space-y-5 text-[1.05rem] leading-relaxed text-muted">
            <p>
              {isVi
                ? 'TAKEPROFIT ra đời từ năm 2019 với mục tiêu xây dựng một nền tảng tri thức & phân tích định lượng thực chất — ghi lại những hệ thống giao dịch vĩ mô, quản trị rủi ro và kiểm chứng dữ liệu sàn độc lập.'
                : 'Founded in 2019, TAKEPROFIT was built to replace retail trading guesswork with institutional-grade tools: cross-market bond rate spread modeling, structured Price Action & SMC education, and unmanipulated broker rankings.'}
            </p>
            <p>
              {isVi
                ? 'Dù bạn là người mới bắt đầu với Forex 101, nhà giao dịch định lượng trên cTrader hay Đối tác IB phát triển cộng đồng, TAKEPROFIT luôn đồng hành cùng bạn bằng dữ liệu minh bạch.'
                : 'Whether you are mastering fundamentals in Forex 101, running automated cBots on Raw ECN liquidity, or scaling a global IB network, TAKEPROFIT equips you with verified data at every step.'}
            </p>
            <div className="mt-6 flex flex-wrap gap-2.5">
              <a
                href={SITE_FB_GROUP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-primary !py-2.5 !text-sm"
              >
                {isVi ? 'Group Facebook TAKEPROFIT ↗' : 'Official Facebook Group ↗'}
              </a>
              <a
                href={SITE_TG_GROUP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full border border-[#26A5E4]/45 bg-[#26A5E4]/15 px-4 py-2.5 font-display text-sm font-bold text-[#38bdf8] transition hover:bg-[#26A5E4]/25"
              >
                Telegram Group ↗
              </a>
              <a
                href={SITE_TG_CHANNEL_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full border border-[#00e676]/45 bg-[#00e676]/15 px-4 py-2.5 font-display text-sm font-bold text-[#00e676] transition hover:bg-[#00e676]/25"
              >
                Telegram Channel ↗
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* 6 Core Values */}
      <section className="relative mt-24 sm:mt-32">
        <div className="aurora aurora-soft" />
        <div className="relative mx-auto max-w-[1240px] px-5 sm:px-8">
          <div className="mb-10 flex flex-col items-center text-center" data-reveal="">
            <p className="inline-flex items-center gap-2 text-[0.8rem] font-medium text-soft">
              <span className="h-1.5 w-1.5 rounded-full bg-gradient-to-r from-accent to-cobalt shadow-[0_0_10px_rgb(124_200_255/0.8)]" />
              {isVi ? 'Triết lý' : 'Philosophy'}
            </p>
            <h2 className="text-grad tight mt-3 text-[min(2.1rem,8vw)] font-bold leading-[1.08] sm:text-[min(2.8rem,6.5vw)]">
              {isVi ? 'Giá trị cốt lõi' : 'Core Principles'}
            </h2>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {coreValues.map((v, idx) => (
              <div
                key={v.num}
                className="glass glass-hover spot p-7"
                data-reveal=""
                style={{ '--d': `${(idx % 3) * 70}ms` } as React.CSSProperties}
              >
                <span className="text-num font-display text-4xl font-bold">{v.num}</span>
                <h3 className="mt-6 text-xl font-semibold text-strong">{v.title}</h3>
                <p className="mt-3 text-[0.94rem] leading-relaxed text-muted">{v.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Sole Founder Spotlight: NGUYEN DAT */}
      <section className="mx-auto mt-24 max-w-[1240px] px-5 sm:mt-32 sm:px-8">
        <div className="mb-10 flex flex-col items-center text-center" data-reveal="">
          <p className="inline-flex items-center gap-2 text-[0.8rem] font-medium text-soft">
            <span className="h-1.5 w-1.5 rounded-full bg-gradient-to-r from-accent to-cobalt shadow-[0_0_10px_rgb(124_200_255/0.8)]" />
            {isVi ? 'Nhà sáng lập' : 'Founder'}
          </p>
          <h2 className="text-grad tight mt-3 text-[min(2.1rem,8vw)] font-bold leading-[1.08] sm:text-[min(2.8rem,6.5vw)]">
            {isVi ? 'Người sáng lập TAKEPROFIT' : 'Founder of TAKEPROFIT'}
          </h2>
        </div>

        <div
          className="glass spot mx-auto max-w-4xl overflow-hidden p-7 sm:p-10"
          style={{ borderRadius: 28 }}
          data-reveal=""
        >
          <div className="grid items-center gap-8 md:grid-cols-[240px_1fr] md:gap-10">
            <div className="mx-auto flex flex-col items-center">
              <a
                href={SITE_FOUNDER_FB_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="group relative block h-52 w-52 overflow-hidden rounded-3xl bg-white shadow-[0_20px_50px_-15px_rgba(0,229,255,0.35)] ring-2 ring-accent/40 transition-transform duration-300 hover:scale-[1.02] sm:h-56 sm:w-56"
              >
                <img
                  src={SITE_FOUNDER_AVATAR}
                  alt={SITE_FOUNDER_NAME}
                  className="h-full w-full object-cover object-top"
                />
              </a>
            </div>

            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="inline-block rounded-full bg-brand/15 px-3 py-1 text-xs font-bold text-accent">
                  Founder &amp; Quantitative Architect — TAKEPROFIT
                </span>
              </div>
              <h3 className="mt-3 font-display text-3xl font-extrabold text-strong sm:text-4xl">
                {SITE_FOUNDER_NAME}
              </h3>
              <p className="mt-3 text-[0.96rem] leading-relaxed text-muted">{founderBio}</p>

              <ul className="mt-6 space-y-2.5 border-t border-line pt-5">
                {founderHighlights.map((h) => (
                  <li key={h} className="flex items-start gap-3 text-[0.93rem] text-soft">
                    <svg
                      className="mt-0.5 h-5 w-5 shrink-0 text-[#00e676]"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      viewBox="0 0 24 24"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
                    </svg>
                    <span>{h}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-7 flex flex-wrap gap-3">
                <a
                  href={SITE_FOUNDER_FB_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-[#1877F2] px-5 py-2.5 font-display text-sm font-bold text-white shadow-lg shadow-[#1877F2]/25 transition hover:bg-[#166fe5]"
                >
                  <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M9.101 23.691v-7.98H6.627v-3.667h2.474v-1.58c0-4.085 1.848-5.978 5.858-5.978.401 0 .955.042 1.468.103a8.68 8.68 0 0 1 1.141.195v3.325a8.623 8.623 0 0 0-.653-.036 26.805 26.805 0 0 0-.733-.009c-.707 0-1.259.096-1.675.309a1.686 1.686 0 0 0-.679.622c-.258.42-.374.995-.374 1.752v1.297h3.919l-.386 2.103-.287 1.564h-3.246v8.245C19.396 23.238 24 18.179 24 12.044c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.628 3.874 10.35 9.101 11.647Z" />
                  </svg>
                  <span>{isVi ? 'Facebook cá nhân ↗' : 'Founder Facebook Profile ↗'}</span>
                </a>
                <a
                  href={SITE_FB_GROUP_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-ghost !py-2.5 !text-sm"
                >
                  {isVi ? 'Tham gia Group Cộng đồng ↗' : 'Join Official Community Group ↗'}
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section id="lien-he" className="mx-auto mt-24 max-w-[1240px] px-5 sm:mt-32 sm:px-8">
        <div className="glass grid gap-10 p-7 sm:p-10 lg:grid-cols-[1fr_1.2fr]">
          <div>
            <p className="tag">{isVi ? 'Liên hệ & Hợp tác' : 'Contact & Partnerships'}</p>
            <h2 className="mt-2 font-display text-2xl font-bold text-strong sm:text-3xl">
              {isVi ? 'Kết nối với TAKEPROFIT' : 'Connect with TAKEPROFIT'}
            </h2>
            <p className="mt-3 leading-relaxed text-muted">
              {isVi
                ? 'Cần hỗ trợ kích hoạt cTrader Algo License, hợp tác Đối tác IB hoặc đóng góp hiệu đính dữ liệu sàn? Hãy gửi tin nhắn trực tiếp cho chúng tôi.'
                : 'Questions regarding cTrader Algo licensing, official IC Markets & FxPro IB registration, or broker data verification? Reach out directly below.'}
            </p>
            <div className="mt-6 space-y-3 text-sm text-soft">
              <p>
                📧 Email: <strong className="text-strong">{SITE_EMAIL}</strong>
              </p>
              <p>
                🌐 Official Website: <strong className="text-strong">{SITE_ORIGIN}</strong>
              </p>
              <p>
                👤 {isVi ? 'Nhà sáng lập:' : 'Founder:'}{' '}
                <a
                  href={SITE_FOUNDER_FB_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-bold text-accent hover:underline"
                >
                  {SITE_FOUNDER_NAME} (Facebook ↗)
                </a>
              </p>
              <p>
                👥 {isVi ? 'Cộng đồng:' : 'Community:'}{' '}
                <a
                  href={SITE_FB_GROUP_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-bold text-accent hover:underline"
                >
                  {isVi ? 'Group Facebook TAKEPROFIT Chính Thức ↗' : 'Official TAKEPROFIT Facebook Group ↗'}
                </a>
                {' · '}
                <a
                  href={SITE_TG_GROUP_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-bold text-[#38bdf8] hover:underline"
                >
                  Telegram Group ↗
                </a>
                {' · '}
                <a
                  href={SITE_TG_CHANNEL_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-bold text-[#00e676] hover:underline"
                >
                  Telegram Channel ↗
                </a>
              </p>
            </div>
          </div>

          {sent ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-success/30 bg-success/10 p-8 text-center">
              <p className="font-display text-xl font-bold text-success">
                {isVi ? '✓ Đã gửi tin nhắn thành công!' : '✓ Message Sent Successfully!'}
              </p>
              <p className="mt-2 text-sm text-soft">
                {isVi
                  ? 'Cảm ơn bạn đã liên hệ TAKEPROFIT. Chúng tôi sẽ phản hồi qua email sớm nhất.'
                  : 'Thank you for reaching out to TAKEPROFIT. We will reply via email shortly.'}
              </p>
              <button
                type="button"
                onClick={() => setSent(false)}
                className="btn btn-ghost mt-5 !py-2 !text-sm"
              >
                {isVi ? 'Gửi tin nhắn khác' : 'Send another message'}
              </button>
            </div>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setSent(true);
              }}
              className="space-y-4"
            >
              <div className="grid gap-4 sm:grid-cols-2">
                <input
                  type="text"
                  required
                  placeholder={isVi ? 'Tên của bạn' : 'Your Name'}
                  className="rounded-2xl border border-tint/12 bg-tint/[0.03] px-4 py-3 text-sm text-strong outline-none focus:border-accent"
                />
                <input
                  type="email"
                  required
                  placeholder={isVi ? 'Email liên hệ' : 'Your Email'}
                  className="rounded-2xl border border-tint/12 bg-tint/[0.03] px-4 py-3 text-sm text-strong outline-none focus:border-accent"
                />
              </div>
              <textarea
                rows={4}
                required
                placeholder={
                  isVi
                    ? 'Nội dung góp ý, câu hỏi hoặc đề xuất hợp tác...'
                    : 'How can we help? (IB program, cTrader license, broker review...)'
                }
                className="w-full rounded-2xl border border-tint/12 bg-tint/[0.03] px-4 py-3 text-sm text-strong outline-none focus:border-accent"
              />
              <button type="submit" className="btn btn-primary !py-2.5 !text-sm">
                {isVi ? 'Gửi tin nhắn tới TAKEPROFIT' : 'Send Message to TAKEPROFIT'}
              </button>
            </form>
          )}
        </div>
      </section>
    </>
  );
};
