import React from 'react';
import { Link } from 'react-router-dom';
import { SITE_DOMAIN, SITE_EMAIL, SITE_FOUNDER_NAME, SITE_NAME, SITE_ORIGIN } from '../config/site';
import { useI18n } from '../i18n/I18nContext';

export type LegalDocKey =
  | 'privacy'
  | 'terms'
  | 'affiliate-disclosure'
  | 'cookie-policy'
  | 'disclaimer'
  | 'gdpr';

interface LegalSection {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
}

interface LegalDocContent {
  badge: string;
  title: string;
  summary: string;
  updatedAt: string;
  sections: LegalSection[];
}

const LEGAL_NAV: { key: LegalDocKey; path: string; en: string; vi: string }[] = [
  { key: 'privacy', path: '/privacy', en: 'Privacy Policy', vi: 'Chính sách bảo mật' },
  { key: 'terms', path: '/terms', en: 'Terms of Service', vi: 'Điều khoản sử dụng' },
  { key: 'affiliate-disclosure', path: '/affiliate-disclosure', en: 'Affiliate & IB Disclosure', vi: 'Công bố Affiliate & IB' },
  { key: 'cookie-policy', path: '/cookie-policy', en: 'Cookie Policy', vi: 'Chính sách Cookie' },
  { key: 'disclaimer', path: '/disclaimer', en: 'Risk Disclaimer', vi: 'Cảnh báo rủi ro' },
  { key: 'gdpr', path: '/gdpr', en: 'GDPR & Data Rights', vi: 'Quyền dữ liệu GDPR' },
];

function getLegalContent(docKey: LegalDocKey, isVi: boolean): LegalDocContent {
  const updatedAt = 'December 26, 2026';

  switch (docKey) {
    case 'privacy':
      return {
        badge: isVi ? 'Pháp lý & Bảo mật' : 'Legal & Privacy',
        title: isVi ? 'Chính sách Bảo mật (Privacy Policy)' : 'Privacy Policy',
        summary: isVi
          ? `Chính sách này giải thích cách ${SITE_NAME} (${SITE_DOMAIN}) thu thập, sử dụng và bảo vệ dữ liệu cá nhân của bạn khi sử dụng website, tài khoản đăng nhập Supabase và công cụ giao dịch.`
          : `This Privacy Policy explains how ${SITE_NAME} (${SITE_DOMAIN}) collects, uses, and protects your personal information when you browse our website, sign in via Supabase Authentication, or use our trading tools.`,
        updatedAt,
        sections: [
          {
            heading: isVi ? '1. Dữ liệu chúng tôi thu thập' : '1. Information We Collect',
            paragraphs: [
              isVi
                ? 'Bạn có thể đọc bài viết, xem bảng xếp hạng sàn và dùng Macro Terminal mà không cần tạo tài khoản. Khi bạn tự nguyện đăng ký hoặc đăng nhập (qua Email hoặc Google OAuth), chúng tôi chỉ lưu các thông tin hồ sơ tối thiểu cần thiết để vận hành tài khoản.'
                : 'You can read our educational content, inspect broker rankings, and view the Macro Terminal without creating an account. If you voluntarily sign up or sign in (via Email/Password or Google OAuth), we collect only the minimal profile data required to operate your account.',
            ],
            bullets: [
              isVi
                ? 'Thông tin tài khoản Supabase Auth: địa chỉ email, tên hiển thị, ảnh đại diện (nếu đăng nhập Google) và vai trò tài khoản.'
                : 'Account data via Supabase Auth: email address, display name, avatar URL (when signing in with Google), and account role.',
              isVi
                ? 'Dữ liệu kỹ thuật & nhật ký truy cập: loại trình duyệt, ngôn ngữ hiển thị, giao diện Sáng/Tối lưu cục bộ trong trình duyệt.'
                : 'Technical & preference data: browser type, selected UI language, and light/dark theme preferences stored locally in your browser.',
              isVi
                ? 'Dữ liệu xác thực bản quyền cTrader Algo (khi dùng License Server): mã sản phẩm, số tài khoản cTrader, tên sàn và môi trường Demo/Live.'
                : 'cTrader Algo licensing data (when validating a license key): product ID, cTrader account number, broker name, and Demo/Live environment.',
            ],
          },
          {
            heading: isVi ? '2. Quảng cáo Google AdSense & Bên thứ ba' : '2. Google AdSense & Third-Party Services',
            paragraphs: [
              isVi
                ? `${SITE_DOMAIN} sử dụng Google AdSense để hiển thị quảng cáo hỗ trợ duy trì nội dung giáo dục miễn phí. Google và các đối tác có thể sử dụng cookie để hiển thị quảng cáo phù hợp dựa trên lượt truy cập trước đó của bạn.`
                : `${SITE_DOMAIN} uses Google AdSense to display advertisements that support free educational content. Google and its partners may use cookies to serve ads based on your prior visits to this website or other sites on the Internet.`,
              isVi
                ? 'Bạn có thể tùy chỉnh hoặc tắt quảng cáo cá nhân hóa bất kỳ lúc nào tại Google Ad Settings (adssettings.google.com) hoặc qua hộp thoại quản lý đồng ý Cookie (CMP) trên website.'
                : 'You may opt out of personalized advertising at any time via Google Ad Settings (adssettings.google.com) or through our Consent Management Platform (CMP) banner.',
            ],
          },
          {
            heading: isVi ? '3. Lưu trữ, Bảo mật & Quyền của bạn' : '3. Data Storage, Security & Your Rights',
            paragraphs: [
              isVi
                ? 'Dữ liệu người dùng được bảo vệ bằng mã hóa HTTPS/TLS, xác thực OAuth/JWT và phân quyền Row-Level Security (RLS) trên Supabase Postgres. Chúng tôi KHÔNG bán dữ liệu cá nhân của bạn cho bất kỳ bên thứ ba nào.'
                : 'User data is protected with HTTPS/TLS encryption, OAuth/JWT authentication, and strict Postgres Row-Level Security (RLS) on Supabase. We NEVER sell or rent your personal information to third parties.',
              isVi
                ? `Để yêu cầu xem, chỉnh sửa hoặc xóa hoàn toàn dữ liệu tài khoản, vui lòng gửi email tới ${SITE_EMAIL}. Chúng tôi xử lý mọi yêu cầu trong vòng 7 ngày làm việc.`
                : `To request access, correction, or permanent deletion of your account data, email ${SITE_EMAIL}. We fulfill all verified privacy requests within 7 business days.`,
            ],
          },
        ],
      };

    case 'terms':
      return {
        badge: isVi ? 'Điều khoản hoạt động' : 'Terms & Conditions',
        title: isVi ? 'Điều khoản Sử dụng (Terms of Service)' : 'Terms of Service',
        summary: isVi
          ? `Khi truy cập và sử dụng ${SITE_DOMAIN}, bạn đồng ý tuân thủ các điều khoản dưới đây liên quan đến nội dung giáo dục, dữ liệu thị trường và phần mềm cTrader Algo.`
          : `By accessing or using ${SITE_DOMAIN}, you agree to be bound by these Terms of Service governing our educational materials, macro data tools, broker rankings, and cTrader Algo software.`,
        updatedAt,
        sections: [
          {
            heading: isVi ? '1. Phạm vi dịch vụ & Không phải tư vấn đầu tư' : '1. Educational Scope & No Investment Advice',
            paragraphs: [
              isVi
                ? `${SITE_NAME} cung cấp tài liệu học thuật về Forex, chứng khoán, bảng tổng hợp dữ liệu đánh giá sàn công khai (Trustpilot & FPA), công cụ quan sát vĩ mô (Macro Terminal) và phần mềm hỗ trợ giao dịch cTrader.`
                : `${SITE_NAME} provides financial education, aggregated public broker data (Trustpilot & FPA), macro rate-spread visualization tools, and cTrader Automate software.`,
              isVi
                ? 'Mọi nội dung trên website chỉ nhằm mục đích thông tin và giáo dục, TUYỆT ĐỐI KHÔNG phải lời khuyên đầu tư, khuyến nghị mua/bán hay quản lý tài khoản ủy thác.'
                : 'All content on this website is strictly for informational and educational purposes and does NOT constitute financial advice, investment recommendations, or portfolio management.',
            ],
          },
          {
            heading: isVi ? '2. Bản quyền phần mềm cTrader Algo & License Key' : '2. cTrader Algo Software & License Keys',
            paragraphs: [
              isVi
                ? 'Các gói cBot, Indicator và Tool tải về từ TAKEPROFIT Algo Store được cấp phép sử dụng cho cá nhân theo đúng số tài khoản và thời hạn ghi trong License Key ECDSA P-256.'
                : 'cBots, Indicators, and Risk Tools downloaded from the TAKEPROFIT Algo Store are licensed for personal use strictly within the account bindings and expiry terms encoded in your ECDSA P-256 License Key.',
            ],
            bullets: [
              isVi
                ? 'Không được phép dịch ngược (reverse-engineer), bẻ khóa, bán lại hoặc phân phối lại file .algo đã biên dịch.'
                : 'You may not reverse-engineer, crack, resell, or redistribute compiled .algo packages.',
              isVi
                ? 'Quy tắc an toàn giao dịch: khi License hết hạn, phần mềm chỉ dừng mở lệnh mới và không đóng cưỡng bức các lệnh đang mở; tuy nhiên trader vẫn tự chịu hoàn toàn trách nhiệm giám sát tài khoản giao dịch của mình.'
                : 'Trading safety rule: upon license expiration, our software pauses new order entries without force-closing open positions; however, you remain solely responsible for monitoring all live trading positions.',
            ],
          },
          {
            heading: isVi ? '3. Giới hạn trách nhiệm' : '3. Limitation of Liability',
            paragraphs: [
              isVi
                ? `${SITE_NAME} và Nhà sáng lập ${SITE_FOUNDER_NAME} không chịu trách nhiệm đối với bất kỳ tổn thất tài chính, trượt giá, gián đoạn dữ liệu API bên thứ ba hoặc rủi ro phát sinh từ quyết định giao dịch của bạn trên thị trường tài chính.`
                : `Neither ${SITE_NAME} nor Founder ${SITE_FOUNDER_NAME} shall be liable for any financial losses, slippage, third-party data feed interruptions, or trading outcomes resulting from your use of this website or software.`,
            ],
          },
        ],
      };

    case 'affiliate-disclosure':
      return {
        badge: isVi ? 'Minh bạch tài chính' : 'FTC & Financial Transparency',
        title: isVi ? 'Công bố Liên kết Affiliate & Đối tác IB' : 'Affiliate & IB Partner Disclosure',
        summary: isVi
          ? `Chúng tôi công khai minh bạch cách ${SITE_DOMAIN} tạo doanh thu từ liên kết giới thiệu (Affiliate / Introducing Broker - IB) và cam kết không để hoa hồng làm sai lệch điểm xếp hạng sàn.`
          : `We believe in radical transparency. This page discloses how ${SITE_DOMAIN} earns commissions through Affiliate and Introducing Broker (IB) partnerships and how we protect editorial independence.`,
        updatedAt,
        sections: [
          {
            heading: isVi ? '1. Cách hoạt động của liên kết Affiliate / IB' : '1. How Affiliate & IB Links Work',
            paragraphs: [
              isVi
                ? `Một số nút mở tài khoản giao dịch ("Open Trader Account") hoặc đăng ký đối tác ("Register as IB") trên ${SITE_DOMAIN} — bao gồm các đường dẫn chuyển tiếp nội bộ /go/icmarkets, /go/icmarkets-ib, /go/fxpro, /go/fxpro-ib — là liên kết giới thiệu đối tác (Affiliate / IB).`
                : `Certain outbound account-opening buttons ("Open Trader Account") and partner links ("Register as IB") on ${SITE_DOMAIN} — including our branded redirect paths /go/icmarkets, /go/icmarkets-ib, /go/fxpro, and /go/fxpro-ib — are Affiliate / Introducing Broker (IB) referral links.`,
              isVi
                ? 'Khi bạn mở tài khoản và giao dịch qua các liên kết này, TAKEPROFIT có thể nhận một phần hoa hồng chia sẻ phí giao dịch từ sàn môi giới mà KHÔNG làm tăng bất kỳ chi phí spread hay phí hoa hồng nào của bạn.'
                : 'When you register and trade through these links, TAKEPROFIT may earn a commission from the broker at ZERO extra cost to you. Your spreads, commissions, and execution conditions remain identical to direct registration.',
            ],
          },
          {
            heading: isVi ? '2. Độc lập biên tập & Xếp hạng bằng dữ liệu công khai' : '2. Editorial Independence & Data-Driven Rankings',
            paragraphs: [
              isVi
                ? 'Điểm xếp hạng sàn trên trang /brokers được tính theo công thức minh bạch từ dữ liệu đánh giá cộng đồng công khai trên Trustpilot và Forex Peace Army (FPA), kết hợp kiểm tra giấy phép quản lý (FCA, ASIC, CySEC...).'
                : 'Broker rankings on /brokers are calculated transparently from publicly verifiable trader ratings on Trustpilot and Forex Peace Army (FPA), combined with regulatory license checks (FCA, ASIC, CySEC, etc.).',
            ],
            bullets: [
              isVi
                ? 'Chúng tôi KHÔNG nhận tiền để sửa điểm số hoặc che giấu cảnh báo rủi ro của bất kỳ sàn nào.'
                : 'We NEVER accept payment to alter broker scores or suppress Trustpilot/FPA warnings.',
              isVi
                ? 'Mọi liên kết đối tác ra ngoài đều được gắn rõ thuộc tính rel="sponsored nofollow" và ghi chú Affiliate / IB.'
                : 'Outbound partner links are marked with rel="sponsored nofollow" and labeled clearly as Affiliate / IB links.',
              isVi
                ? 'Doanh thu từ IB và Google AdSense giúp duy trì miễn phí khóa Forex 101, Macro Terminal và cấp bản quyền VIP cTrader Algo cho thành viên.'
                : 'IB commissions and Google AdSense revenue fund our free Forex 101 curriculum, live Macro Terminal, and complimentary VIP cTrader Algo licenses for IB clients.',
            ],
          },
        ],
      };

    case 'cookie-policy':
      return {
        badge: isVi ? 'Cookie & Quyền riêng tư' : 'Cookies & Consent',
        title: isVi ? 'Chính sách Cookie (Cookie Policy)' : 'Cookie Policy',
        summary: isVi
          ? `Tìm hiểu các loại cookie và bộ nhớ trình duyệt (localStorage) mà ${SITE_DOMAIN} sử dụng để duy trì đăng nhập, lưu giao diện và hiển thị quảng cáo Google AdSense.`
          : `Learn what cookies and browser storage technologies ${SITE_DOMAIN} uses for authentication, UI preferences, and Google AdSense advertising.`,
        updatedAt,
        sections: [
          {
            heading: isVi ? '1. Phân loại Cookie sử dụng trên TAKEPROFIT' : '1. Types of Cookies We Use',
            paragraphs: [
              isVi
                ? 'Chúng tôi chỉ sử dụng các cookie cần thiết cho vận hành kỹ thuật và cookie quảng cáo/đo lường khi có sự đồng ý hợp lệ của bạn.'
                : 'We use strictly necessary functional storage and, subject to your consent choices, third-party advertising cookies.',
            ],
            bullets: [
              isVi
                ? 'Cookie thiết yếu (Strictly Necessary): Phiên đăng nhập Supabase Auth, tùy chọn giao diện Sáng/Tối (sinvest-theme) và lựa chọn ngôn ngữ.'
                : 'Strictly Necessary Cookies & Local Storage: Supabase authentication session tokens, light/dark theme preference, and selected UI language.',
              isVi
                ? 'Cookie quảng cáo (Google AdSense): Cho phép Google phân phối quảng cáo phù hợp, giới hạn tần suất hiển thị và đo lường hiệu quả.'
                : 'Advertising Cookies (Google AdSense): Used by Google to serve relevant ads, cap ad frequency, and measure performance.',
              isVi
                ? 'Cookie chuyển hướng đối tác (IB): Khi bạn tự nguyện bấm vào liên kết /go/* tới IC Markets hoặc FxPro, sàn đối tác có thể đặt cookie ghi nhận nguồn giới thiệu.'
                : 'Affiliate / IB Referral Cookies: When you click a /go/* partner link to IC Markets or FxPro, the broker may set a referral tracking cookie.',
            ],
          },
          {
            heading: isVi ? '2. Cách quản lý hoặc tắt Cookie' : '2. How to Manage or Disable Cookies',
            paragraphs: [
              isVi
                ? 'Bạn có thể xóa hoặc chặn cookie trực tiếp trong cài đặt trình duyệt (Chrome, Edge, Safari, Firefox) hoặc điều chỉnh lựa chọn đồng ý thông qua biểu ngữ CMP trên website. Lưu ý rằng việc tắt cookie thiết yếu có thể khiến bạn không duy trì được trạng thái đăng nhập.'
                : 'You can clear or block cookies in your browser settings (Chrome, Edge, Safari, Firefox) or adjust your consent preferences via our on-site Consent Management Platform (CMP). Disabling essential cookies may affect account sign-in persistence.',
            ],
          },
        ],
      };

    case 'disclaimer':
      return {
        badge: isVi ? 'Cảnh báo rủi ro cao' : 'High-Risk Warning',
        title: isVi ? 'Cảnh báo Rủi ro & Miễn trừ Trách nhiệm' : 'Risk Disclaimer & Non-Advice Notice',
        summary: isVi
          ? 'Giao dịch Ngoại hối (Forex), Vàng (XAU/USD) và Hợp đồng chênh lệch (CFD) sử dụng đòn bẩy có mức độ rủi ro rất cao và có thể không phù hợp với mọi nhà đầu tư.'
          : 'Trading Foreign Exchange (Forex), Spot Gold (XAU/USD), and Contracts for Difference (CFDs) on margin carries a high level of risk and may not be suitable for all investors.',
        updatedAt,
        sections: [
          {
            heading: isVi ? '1. Rủi ro đòn bẩy Forex & CFD' : '1. High-Risk Forex & CFD Leverage Warning',
            paragraphs: [
              isVi
                ? 'Đòn bẩy tài chính có thể khuếch đại cả lợi nhuận lẫn thua lỗ. Bạn có thể mất một phần hoặc toàn bộ số vốn đầu tư ban đầu. Đừng bao giờ giao dịch bằng số tiền bạn không thể chấp nhận mất.'
                : 'The high degree of leverage can work against you as well as for you. Before deciding to trade Forex or CFDs, carefully consider your investment objectives, level of experience, and risk appetite. Never invest money you cannot afford to lose.',
            ],
          },
          {
            heading: isVi ? '2. Không phải lời khuyên đầu tư' : '2. Not Financial or Investment Advice',
            paragraphs: [
              isVi
                ? `Mọi bài phân tích, chỉ số Fair Value trên Macro Rate Spread Terminal, bài học Forex 101 và nhận xét trên ${SITE_DOMAIN} chỉ mang tính chất giáo dục và tham khảo kỹ thuật — KHÔNG phải lời khuyên đầu tư cá nhân hóa hay lời mời chào giao dịch.`
                : `All research articles, Macro Rate Spread Terminal fair-value models, Forex 101 lessons, and commentary on ${SITE_DOMAIN} are strictly for educational and informational purposes and do NOT constitute personalized investment advice.`,
            ],
          },
          {
            heading: isVi ? '3. Lưu ý về kết quả Backtest & Bot giao dịch tự động' : '3. Hypothetical Backtest & Algorithmic Trading Notice',
            paragraphs: [
              isVi
                ? 'Kết quả kiểm thử lịch sử (backtest PDF) của các cBot / Indicator có những giới hạn cố hữu và KHÔNG đảm bảo hiệu suất lợi nhuận trong tương lai. Luôn kiểm thử kỹ trên tài khoản Demo trước khi cân nhắc sử dụng trên tài khoản Live.'
                : 'Historical backtest results (including PDF backtest reports) have inherent limitations and do NOT guarantee future live trading performance. Always test any cBot or Indicator thoroughly on a Demo account before considering live deployment.',
            ],
          },
        ],
      };

    case 'gdpr':
      return {
        badge: isVi ? 'Tuân thủ EU / UK GDPR' : 'EU & UK Data Compliance',
        title: isVi ? 'Tuân thủ GDPR & Quyền Dữ liệu Người dùng' : 'GDPR Compliance & Data Subject Rights',
        summary: isVi
          ? `${SITE_NAME} tôn trọng quyền riêng tư của người dùng tại Liên minh Châu Âu (EEA), Vương quốc Anh và toàn cầu theo Quy định Bảo vệ Dữ liệu Chung (GDPR).`
          : `${SITE_NAME} respects the privacy rights of visitors in the European Economic Area (EEA), the United Kingdom, and worldwide in accordance with the General Data Protection Regulation (GDPR).`,
        updatedAt,
        sections: [
          {
            heading: isVi ? '1. Các quyền dữ liệu của bạn theo GDPR' : '1. Your Rights Under GDPR',
            paragraphs: [
              isVi
                ? 'Nếu bạn là công dân hoặc cư trú tại khu vực EEA/UK (hoặc bất kỳ quốc gia nào), bạn luôn có toàn quyền kiểm soát dữ liệu cá nhân của mình:'
                : 'Regardless of where you reside, we extend core GDPR data subject rights to all TAKEPROFIT users:',
            ],
            bullets: [
              isVi ? 'Quyền truy cập (Right of Access): Yêu cầu bản sao dữ liệu hồ sơ tài khoản của bạn.' : 'Right of Access: Request a copy of the personal profile data we hold about you.',
              isVi ? 'Quyền chỉnh sửa (Right to Rectification): Cập nhật thông tin tên hoặc email không chính xác.' : 'Right to Rectification: Correct inaccurate or incomplete account details.',
              isVi ? 'Quyền xóa dữ liệu (Right to Erasure): Yêu cầu xóa vĩnh viễn tài khoản Supabase Auth và hồ sơ liên quan.' : 'Right to Erasure ("Right to be Forgotten"): Request permanent deletion of your Supabase account and profile.',
              isVi ? 'Quyền rút lại đồng ý Cookie/Quảng cáo bất kỳ lúc nào qua cài đặt CMP.' : 'Right to Withdraw Consent: Opt out of personalized AdSense cookies at any time via our CMP controls.',
            ],
          },
          {
            heading: isVi ? '2. Đầu mối liên hệ bảo vệ dữ liệu (Data Controller)' : '2. Data Controller Contact',
            paragraphs: [
              isVi
                ? `Đơn vị vận hành: ${SITE_NAME} (${SITE_ORIGIN}). Mọi yêu cầu liên quan đến GDPR, quyền riêng tư hoặc xóa tài khoản vui lòng gửi trực tiếp tới ${SITE_EMAIL} với tiêu đề "GDPR Request".`
                : `Data Controller: ${SITE_NAME} (${SITE_ORIGIN}). For any GDPR inquiry, data export, or account deletion request, contact ${SITE_EMAIL} with subject line "GDPR Request".`,
            ],
          },
        ],
      };
  }
}

export const LegalPage: React.FC<{ docKey: LegalDocKey }> = ({ docKey }) => {
  const { locale, lp } = useI18n();
  const isVi = locale === 'vi';
  const content = getLegalContent(docKey, isVi);

  return (
    <div className="relative overflow-hidden pb-20">
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-[420px] [mask-image:linear-gradient(to_bottom,#000_55%,transparent)]"
        aria-hidden="true"
      >
        <div className="aurora" />
        <div className="grid-bg" />
      </div>

      <section className="relative mx-auto max-w-[1040px] px-5 pt-28 sm:px-8 sm:pt-36">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="mb-6 flex items-center gap-2 font-mono text-xs text-muted">
          <Link to={lp('/')} className="transition hover:text-strong">
            {isVi ? 'Trang chủ' : 'Home'}
          </Link>
          <span>/</span>
          <span className="font-semibold text-accent">{content.title}</span>
        </nav>

        {/* Legal Document Switcher Pills */}
        <div className="mb-8 flex flex-wrap gap-2">
          {LEGAL_NAV.map((item) => {
            const active = item.key === docKey;
            return (
              <Link
                key={item.key}
                to={lp(item.path)}
                className={`rounded-full border px-3.5 py-1.5 font-display text-xs font-semibold transition ${
                  active
                    ? 'border-transparent bg-inverse text-on-inverse'
                    : 'border-line bg-card/70 text-soft hover:border-tint/25 hover:text-strong'
                }`}
              >
                {isVi ? item.vi : item.en}
              </Link>
            );
          })}
        </div>

        {/* Main Legal Document Card */}
        <article className="glass p-6 sm:p-10" style={{ borderRadius: 28 }}>
          <div className="border-b border-line pb-6">
            <span className="inline-flex items-center gap-2 rounded-full border border-accent/30 bg-brand/15 px-3 py-1 font-mono text-[11px] font-bold text-accent uppercase">
              {content.badge}
            </span>
            <h1 className="text-grad tight mt-4 font-display text-3xl font-extrabold leading-tight sm:text-4xl">
              {content.title}
            </h1>
            <p className="mt-3 text-base leading-relaxed text-soft">{content.summary}</p>
            <p className="mt-4 font-mono text-xs text-muted">
              {isVi ? 'Cập nhật gần nhất:' : 'Last updated:'} <strong className="text-strong">{content.updatedAt}</strong> ·{' '}
              {isVi ? 'Liên hệ:' : 'Contact:'}{' '}
              <a href={`mailto:${SITE_EMAIL}`} className="text-accent hover:underline">
                {SITE_EMAIL}
              </a>
            </p>
          </div>

          <div className="mt-8 space-y-8">
            {content.sections.map((sec) => (
              <section key={sec.heading} className="space-y-3">
                <h2 className="font-display text-xl font-bold text-strong">{sec.heading}</h2>
                {sec.paragraphs.map((p, idx) => (
                  <p key={idx} className="text-sm leading-relaxed text-soft sm:text-[0.96rem]">
                    {p}
                  </p>
                ))}
                {sec.bullets && sec.bullets.length > 0 && (
                  <ul className="space-y-2 pt-1 text-sm leading-relaxed text-soft sm:text-[0.95rem]">
                    {sec.bullets.map((b, i) => (
                      <li key={i} className="flex items-start gap-2.5">
                        <span className="mt-1 text-accent">•</span>
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            ))}
          </div>
        </article>
      </section>
    </div>
  );
};
