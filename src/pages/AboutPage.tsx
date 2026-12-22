import React, { useState } from 'react';

const CORE_VALUES = [
  {
    num: '01',
    title: 'Be Trader - For Traders',
    desc: 'TAKEPROFIT được xây dựng bởi đội ngũ founder là những trader chuyên nghiệp. Chúng tôi là trader, và những gì chúng tôi xây dựng đều dành cho trader.',
  },
  {
    num: '02',
    title: 'Tạo giá trị cho cộng đồng',
    desc: 'Chúng tôi luôn xem lợi ích của cộng đồng là ưu tiên hàng đầu, chỉ chia sẻ những nội dung thực sự mang lại giá trị thực tiễn.',
  },
  {
    num: '03',
    title: 'Thẳng thắn & trung thực',
    desc: 'Cung cấp thông tin về các sàn (broker) một cách khách quan, trung thực từ dữ liệu công khai. TUYỆT ĐỐI KHÔNG tô hồng hay che giấu để chạy theo hoa hồng.',
  },
  {
    num: '04',
    title: 'Đơn giản & thực tế',
    desc: 'Đơn giản hóa kiến thức, thuật ngữ tài chính bằng ngôn ngữ dễ hiểu, sắp xếp rõ ràng để người mới bắt đầu từ số 0 cũng tiếp cận được.',
  },
  {
    num: '05',
    title: 'Lắng nghe & hoàn thiện',
    desc: 'Luôn lắng nghe góp ý của bạn đọc để nội dung ngày càng chuẩn xác hơn, hữu ích hơn cho cộng đồng nhà đầu tư Việt.',
  },
  {
    num: '06',
    title: 'Phát triển cùng cộng đồng',
    desc: 'Hướng đến sự phát triển bền vững, xây dựng cộng đồng TAKEPROFIT văn minh, thực chiến bằng dữ liệu vĩ mô & công nghệ.',
  },
];

const SOLE_FOUNDER = {
  name: 'Nguyễn Minh Đạt',
  role: 'Founder & Quantitative Architect — TAKEPROFIT',
  avatarUrl: '/founder-avatar.jpg',
  fbUrl: 'https://www.facebook.com/profile.php?id=61592223457328',
  groupUrl: 'https://www.facebook.com/groups/1728973975626329',
  bio: 'Nhà sáng lập nền tảng TAKEPROFIT (takeprofit.cloud) — kết hợp phân tích định lượng vĩ mô chênh lệch lãi suất liên thị trường (Multi-Asset Macro & Rate Spread), dữ liệu xếp hạng sàn độc lập và hệ sinh thái phần mềm giao dịch thuật toán cTrader Automate.',
  highlights: [
    'Sáng lập & Kiến trúc sư trưởng nền tảng TAKEPROFIT (takeprofit.cloud)',
    'Chuyên sâu giao dịch Vĩ mô Lãi suất Trái phiếu (Macro Rate Spread) & XAU/USD, GBP/USD, EUR/USD',
    'Phát triển hệ thống cBot, Indicator & Giải pháp bảo vệ bản quyền cTrader Algo (ECDSA P-256)',
    'Đối tác Chiến lược Chính thức IC Markets (Camp 84126) & FxPro (Partner 256f5243B)',
  ],
};

export const AboutPage: React.FC = () => {
  const [sent, setSent] = useState(false);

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
              Từ 2019
            </b>
            Về TAKEPROFIT
          </span>

          <h1
            className="text-grad tight mx-auto mt-7 max-w-4xl text-[min(2.6rem,9vw)] font-bold leading-[1.1] sm:text-6xl lg:text-[4.4rem]"
            data-hero=""
            style={{ '--d': '80ms' } as React.CSSProperties}
          >
            Những trader <br />
            <span className="text-aurora accent-line">viết cho trader.</span>
          </h1>

          <p
            className="mx-auto mt-6 max-w-2xl text-[1.08rem] leading-relaxed text-muted sm:text-lg"
            data-hero=""
            style={{ '--d': '160ms' } as React.CSSProperties}
          >
            Chúng tôi là những người bạn đã cùng nhau trải qua những giai đoạn khốc liệt nhất trên thị trường, và có chung một niềm đam mê với giao dịch tài chính.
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
            Ghi lại hành trình,
            <br />
            để không ai phải đi một mình.
          </h2>
          <div className="space-y-5 text-[1.05rem] leading-relaxed text-muted">
            <p>
              TAKEPROFIT ra đời năm 2019 sau một quãng thời gian dài ấp ủ. Chúng tôi muốn làm nên một nền tảng tri thức & phân tích định lượng thực chất cho cộng đồng trader Việt — ghi lại những hệ thống giao dịch và kinh nghiệm mà mình đã trải qua, cả những lần chiến thắng lẫn những bài học phải trả giá đắt.
            </p>
            <p>
              Đi trên con đường này, chúng ta dù chưa từng biết nhau thì vẫn là những người đồng hành, để thấy rằng mình không đơn độc trên hành trình đầu tư.
            </p>
            <a
              href="https://www.facebook.com/groups/1728973975626329"
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-primary !mt-6"
            >
              Tham gia Group Facebook TAKEPROFIT ↗
            </a>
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
              Triết lý
            </p>
            <h2 className="text-grad tight mt-3 text-[min(2.1rem,8vw)] font-bold leading-[1.08] sm:text-[min(2.8rem,6.5vw)]">
              Giá trị cốt lõi
            </h2>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {CORE_VALUES.map((v, idx) => (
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

      {/* Sole Founder Spotlight */}
      <section className="mx-auto mt-24 max-w-[1240px] px-5 sm:mt-32 sm:px-8">
        <div className="mb-10 flex flex-col items-center text-center" data-reveal="">
          <p className="inline-flex items-center gap-2 text-[0.8rem] font-medium text-soft">
            <span className="h-1.5 w-1.5 rounded-full bg-gradient-to-r from-accent to-cobalt shadow-[0_0_10px_rgb(124_200_255/0.8)]" />
            Nhà sáng lập
          </p>
          <h2 className="text-grad tight mt-3 text-[min(2.1rem,8vw)] font-bold leading-[1.08] sm:text-[min(2.8rem,6.5vw)]">
            Người sáng lập TAKEPROFIT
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
                href={SOLE_FOUNDER.fbUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group relative block h-52 w-52 overflow-hidden rounded-3xl bg-white shadow-[0_20px_50px_-15px_rgba(0,229,255,0.35)] ring-2 ring-accent/40 transition-transform duration-300 hover:scale-[1.02] sm:h-56 sm:w-56"
              >
                <img
                  src={SOLE_FOUNDER.avatarUrl}
                  alt={SOLE_FOUNDER.name}
                  className="h-full w-full object-cover object-top"
                />
              </a>
            </div>

            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="inline-block rounded-full bg-brand/15 px-3 py-1 text-xs font-bold text-accent">
                  {SOLE_FOUNDER.role}
                </span>
              </div>
              <h3 className="mt-3 font-display text-3xl font-extrabold text-strong sm:text-4xl">
                {SOLE_FOUNDER.name}
              </h3>
              <p className="mt-3 text-[0.96rem] leading-relaxed text-muted">
                {SOLE_FOUNDER.bio}
              </p>

              <ul className="mt-6 space-y-2.5 border-t border-line pt-5">
                {SOLE_FOUNDER.highlights.map((h) => (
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
                  href={SOLE_FOUNDER.fbUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-[#1877F2] px-5 py-2.5 font-display text-sm font-bold text-white shadow-lg shadow-[#1877F2]/25 transition hover:bg-[#166fe5]"
                >
                  <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M9.101 23.691v-7.98H6.627v-3.667h2.474v-1.58c0-4.085 1.848-5.978 5.858-5.978.401 0 .955.042 1.468.103a8.68 8.68 0 0 1 1.141.195v3.325a8.623 8.623 0 0 0-.653-.036 26.805 26.805 0 0 0-.733-.009c-.707 0-1.259.096-1.675.309a1.686 1.686 0 0 0-.679.622c-.258.42-.374.995-.374 1.752v1.297h3.919l-.386 2.103-.287 1.564h-3.246v8.245C19.396 23.238 24 18.179 24 12.044c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.628 3.874 10.35 9.101 11.647Z" />
                  </svg>
                  <span>Facebook cá nhân ↗</span>
                </a>
                <a
                  href={SOLE_FOUNDER.groupUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-ghost !py-2.5 !text-sm"
                >
                  Tham gia Group Cộng đồng ↗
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
            <p className="tag">Liên hệ &amp; Góp ý</p>
            <h2 className="mt-2 font-display text-2xl font-bold text-strong sm:text-3xl">
              Kết nối với đội ngũ TAKEPROFIT
            </h2>
            <p className="mt-3 leading-relaxed text-muted">
              Bạn phát hiện thông tin giấy phép sàn thay đổi, muốn đóng góp hiệu đính bài viết hoặc trao đổi hợp tác truyền thông minh bạch? Hãy gửi tin nhắn cho chúng tôi.
            </p>
            <div className="mt-6 space-y-3 text-sm text-soft">
              <p>📧 Email: <strong className="text-strong">contact@takeprofit.cloud</strong></p>
              <p>🌐 Website chính thức: <strong className="text-strong">https://takeprofit.cloud</strong></p>
              <p>💬 Zalo hỗ trợ: <strong className="text-strong">0888.91.91.98</strong></p>
              <p>
                👤 Nhà sáng lập:{' '}
                <a
                  href="https://www.facebook.com/profile.php?id=61592223457328"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-bold text-accent hover:underline"
                >
                  Nguyễn Minh Đạt (Facebook ↗)
                </a>
              </p>
              <p>
                👥 Cộng đồng:{' '}
                <a
                  href="https://www.facebook.com/groups/1728973975626329"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-bold text-accent hover:underline"
                >
                  Group Facebook TAKEPROFIT Chính Thức ↗
                </a>
              </p>
            </div>
          </div>

          {sent ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-success/30 bg-success/10 p-8 text-center">
              <p className="font-display text-xl font-bold text-success">✓ Đã gửi tin nhắn thành công!</p>
              <p className="mt-2 text-sm text-soft">
                Cảm ơn bạn đã đóng góp cho TAKEPROFIT. Ban biên tập sẽ phản hồi qua email sớm nhất.
              </p>
              <button
                type="button"
                onClick={() => setSent(false)}
                className="btn btn-ghost mt-5 !py-2 !text-sm"
              >
                Gửi tin nhắn khác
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
                  placeholder="Tên của bạn"
                  className="rounded-2xl border border-tint/12 bg-tint/[0.03] px-4 py-3 text-sm text-strong outline-none focus:border-accent"
                />
                <input
                  type="email"
                  required
                  placeholder="Email liên hệ"
                  className="rounded-2xl border border-tint/12 bg-tint/[0.03] px-4 py-3 text-sm text-strong outline-none focus:border-accent"
                />
              </div>
              <textarea
                rows={4}
                required
                placeholder="Nội dung góp ý, câu hỏi hoặc đề xuất hợp tác..."
                className="w-full rounded-2xl border border-tint/12 bg-tint/[0.03] px-4 py-3 text-sm text-strong outline-none focus:border-accent"
              />
              <button type="submit" className="btn btn-primary !py-2.5 !text-sm">
                Gửi tin nhắn tới TAKEPROFIT
              </button>
            </form>
          )}
        </div>
      </section>
    </>
  );
};
