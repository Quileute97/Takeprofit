export type LocaleCode = 'vi' | 'en' | 'zh' | 'ja' | 'ko' | 'th';

export interface LocaleMeta {
  code: LocaleCode;
  label: string;
  shortLabel: string;
  flag: string;
  hreflang: string;
  ogLocale: string;
  htmlLang: string;
}

export const DEFAULT_LOCALE: LocaleCode = 'en';

export const SUPPORTED_LOCALES: LocaleMeta[] = [
  {
    code: 'en',
    label: 'English',
    shortLabel: 'EN',
    flag: '🇬🇧',
    hreflang: 'en',
    ogLocale: 'en_US',
    htmlLang: 'en',
  },
  {
    code: 'vi',
    label: 'Tiếng Việt',
    shortLabel: 'VI',
    flag: '🇻🇳',
    hreflang: 'vi-VN',
    ogLocale: 'vi_VN',
    htmlLang: 'vi',
  },
  {
    code: 'zh',
    label: '简体中文',
    shortLabel: '中文',
    flag: '🇨🇳',
    hreflang: 'zh-CN',
    ogLocale: 'zh_CN',
    htmlLang: 'zh-Hans',
  },
  {
    code: 'ja',
    label: '日本語',
    shortLabel: '日本語',
    flag: '🇯🇵',
    hreflang: 'ja-JP',
    ogLocale: 'ja_JP',
    htmlLang: 'ja',
  },
  {
    code: 'ko',
    label: '한국어',
    shortLabel: '한국어',
    flag: '🇰🇷',
    hreflang: 'ko-KR',
    ogLocale: 'ko_KR',
    htmlLang: 'ko',
  },
  {
    code: 'th',
    label: 'ภาษาไทย',
    shortLabel: 'ไทย',
    flag: '🇹🇭',
    hreflang: 'th-TH',
    ogLocale: 'th_TH',
    htmlLang: 'th',
  },
];

export const NON_DEFAULT_LOCALE_CODES: Exclude<LocaleCode, 'en'>[] = ['vi', 'zh', 'ja', 'ko', 'th'];

export function parsePathnameLocale(pathname: string): {
  locale: LocaleCode;
  basePath: string;
} {
  const clean = pathname || '/';
  const match = clean.match(/^\/(vi|en|zh|ja|ko|th)(?:\/(.*))?$/i);
  if (match) {
    const code = match[1].toLowerCase() as LocaleCode;
    const rest = match[2] ? `/${match[2].replace(/\/+$/, '')}` : '/';
    return { locale: code, basePath: rest || '/' };
  }
  const normalized = clean === '/' ? '/' : clean.replace(/\/+$/, '');
  return { locale: 'en', basePath: normalized || '/' };
}

export function buildLocalizedPath(basePath: string, locale: LocaleCode): string {
  const cleanBase = !basePath || basePath === '/' ? '/' : basePath.startsWith('/') ? basePath : `/${basePath}`;
  const stripped = cleanBase === '/' ? '/' : cleanBase.replace(/\/+$/, '');
  if (locale === 'en') return stripped;
  return stripped === '/' ? `/${locale}` : `/${locale}${stripped}`;
}

export interface UiDictionary {
  nav: {
    knowledge: string;
    brokers: string;
    ibPartners: string;
    promos: string;
    macroTerminal: string;
    books: string;
    about: string;
    search: string;
    joinCommunity: string;
    viewAllKnowledge: string;
    viewFullRanking: string;
    brokerRankingTitle: string;
    brokerRankingDesc: string;
    allBrokerReviewsTitle: string;
    allBrokerReviewsDesc: string;
    ibMenuTitle: string;
    ibMenuDesc: string;
  };
  footer: {
    tagline: string;
    topicsCol: string;
    brokersCol: string;
    platformCol: string;
    copyright: string;
    disclaimer: string;
  };
  home: {
    heroPillBadge: string;
    heroPillText: string;
    heroTitle1: string;
    heroTitle2: string;
    heroDesc: string;
    ctaStartCourse: string;
    ctaBrokerRank: string;
    ctaIbPartner: string;
    articlesStatLabel: string;
    brokersStatLabel: string;
    marqueeCaption: string;
    partnerSectionTag: string;
    partnerSectionTitle: string;
    partnerSectionDesc: string;
    openTraderBtn: string;
    registerIbBtn: string;
    viewIbHubBtn: string;
    rankingSectionTag: string;
    rankingSectionTitle1: string;
    rankingSectionTitle2: string;
    rankingSectionDesc: string;
  };
  ib: {
    badge: string;
    heroTitle1: string;
    heroTitle2: string;
    heroDesc: string;
    tabAll: string;
    tabTrader: string;
    tabSubIb: string;
    traderCardLabel: string;
    subIbCardLabel: string;
    openTraderCta: string;
    registerSubIbCta: string;
    copyLinkBtn: string;
    copiedBtn: string;
    partnerIdLabel: string;
    viewReviewBtn: string;
    whyTitle: string;
    whySubtitle: string;
    benefits: { title: string; desc: string }[];
    stepsTitle: string;
    steps: { num: string; title: string; desc: string }[];
    matrixTitle: string;
    colBroker: string;
    colLicenses: string;
    colSpread: string;
    colPlatforms: string;
    colPartnerCode: string;
    colActions: string;
  };
  brokersPage: {
    heroBadge: string;
    heroUpdated: string;
    heroTitle1: string;
    heroTitle2: string;
    heroDesc: string;
    partnerSpotlightBadge: string;
    partnerSpotlightTitle: string;
    tableTitle: string;
    sortOverall: string;
    sortTp: string;
    sortFpa: string;
    searchPlaceholder: string;
    reviewBtn: string;
  };
  seo: {
    homeTitle: string;
    homeDesc: string;
    macroTitle: string;
    macroDesc: string;
    brokersTitle: string;
    brokersDesc: string;
    ibTitle: string;
    ibDesc: string;
    courseTitle: string;
    courseDesc: string;
    booksTitle: string;
    booksDesc: string;
  };
}

export const TRANSLATIONS: Record<LocaleCode, UiDictionary> = {
  vi: {
    nav: {
      knowledge: 'Kiến thức',
      brokers: 'Sàn forex',
      ibPartners: 'Đối tác IB',
      promos: 'Ưu đãi',
      macroTerminal: 'Macro Terminal',
      books: 'Review sách',
      about: 'Giới thiệu',
      search: 'Tìm kiếm',
      joinCommunity: 'Đối tác IB',
      viewAllKnowledge: 'Xem tất cả mục Kiến thức',
      viewFullRanking: 'Xem bảng xếp hạng đầy đủ',
      brokerRankingTitle: 'Bảng xếp hạng sàn',
      brokerRankingDesc: '56 sàn, xếp theo Trustpilot và FPA',
      allBrokerReviewsTitle: 'Tất cả đánh giá sàn',
      allBrokerReviewsDesc: 'Giấy phép, phí, nạp rút từng sàn',
      ibMenuTitle: 'Đăng ký Tài khoản & Đối tác IB',
      ibMenuDesc: 'Link chuẩn IC Markets (84126) & FxPro (256f5243B)',
    },
    footer: {
      tagline:
        'Nền tảng kiến thức giao dịch, xếp hạng sàn minh bạch, kết nối Đối tác IB/Sub-IB & phân tích vĩ mô định lượng tại takeprofit.cloud.',
      topicsCol: 'Chủ đề',
      brokersCol: 'Sàn & Đối tác IB',
      platformCol: 'TAKEPROFIT',
      copyright: '© 2019–2026 TAKEPROFIT (takeprofit.cloud). Bảo lưu mọi quyền.',
      disclaimer:
        'Giao dịch forex và CFD có rủi ro cao, bạn có thể mất toàn bộ vốn. Nội dung trên TAKEPROFIT (takeprofit.cloud) chỉ nhằm chia sẻ kiến thức & dữ liệu tham khảo, không phải lời khuyên đầu tư.',
    },
    home: {
      heroPillBadge: 'Miễn phí 100%',
      heroPillText: 'Kiến thức thực chiến · Dữ liệu sàn minh bạch · Macro Terminal',
      heroTitle1: 'Học forex có hệ thống,',
      heroTitle2: 'chọn sàn bằng dữ liệu.',
      heroDesc:
        'Hệ thống kiến thức giao dịch từ gốc, bảng xếp hạng 56 sàn đối chiếu Trustpilot & FPA, chương trình Đối tác IB chính thức và trạm phân tích vĩ mô lãi suất.',
      ctaStartCourse: 'Học Forex từ con số 0',
      ctaBrokerRank: 'Xem bảng xếp hạng sàn',
      ctaIbPartner: 'Mở TK & Đối tác IB',
      articlesStatLabel: 'Bài viết trên TAKEPROFIT',
      brokersStatLabel: 'Sàn được xếp hạng từ dữ liệu thật',
      marqueeCaption: 'Hệ thống Logo chuẩn & đánh giá chi tiết các sàn Forex hàng đầu thế giới',
      partnerSectionTag: 'Đối tác Chiến lược & Chương trình IB',
      partnerSectionTitle: 'Link Mở Tài Khoản Trader & Đăng Ký Sub-IB Chính Thức',
      partnerSectionDesc:
        'Mở tài khoản trực tiếp hoặc đăng ký hợp tác Sub-IB tại 2 sàn thanh khoản hàng đầu thế giới (IC Markets & FxPro) qua mã đối tác chính thức của TAKEPROFIT.',
      openTraderBtn: 'Mở TK Trader',
      registerIbBtn: 'Đăng ký Sub-IB',
      viewIbHubBtn: 'Xem chuyên mục Đối tác IB',
      rankingSectionTag: 'Xếp hạng sàn',
      rankingSectionTitle1: 'Chọn sàn bằng dữ liệu,',
      rankingSectionTitle2: 'không bằng quảng cáo.',
      rankingSectionDesc:
        'TAKEPROFIT KHÔNG tự chấm điểm. Thứ hạng tổng hợp từ đánh giá công khai của trader trên Trustpilot và Forex Peace Army, bấm vào là kiểm chứng được tận nguồn.',
    },
    ib: {
      badge: 'OFFICIAL PARTNER & SUB-IB PROGRAM',
      heroTitle1: 'Mở Tài Khoản Giao Dịch &',
      heroTitle2: 'Hợp Tác Đối Tác IB / Sub-IB.',
      heroDesc:
        'Kết nối trực tiếp cùng hệ thống đối tác chiến lược TAKEPROFIT tại IC Markets (Camp 84126) và FxPro (Partner 256f5243B). Khớp lệnh Raw ECN chuẩn quốc tế, cơ chế hoa hồng Sub-IB minh bạch theo thời gian thực.',
      tabAll: 'Tất cả (Trader & Sub-IB)',
      tabTrader: 'Dành cho Trader (Mở TK Live)',
      tabSubIb: 'Dành cho Đối tác IB / Sub-IB',
      traderCardLabel: 'LINK MỞ TÀI KHOẢN TRADER LIVE',
      subIbCardLabel: 'LINK ĐĂNG KÝ ĐỐI TÁC IB / SUB-IB',
      openTraderCta: 'Mở Tài Khoản Trader Ngay',
      registerSubIbCta: 'Đăng Ký Làm Sub-IB',
      copyLinkBtn: 'Sao chép link',
      copiedBtn: 'Đã chép!',
      partnerIdLabel: 'Mã Đối Tác:',
      viewReviewBtn: 'Xem bài đánh giá chi tiết sàn',
      whyTitle: 'Quyền lợi khi mở tài khoản & làm Sub-IB qua TAKEPROFIT',
      whySubtitle: 'Hạ tầng thanh khoản Tier-1 kết hợp công cụ phân tích vĩ mô & hỗ trợ trực tiếp',
      benefits: [
        {
          title: 'Link Chính Chủ & Định Danh Minh Bạch',
          desc: 'Liên kết trực tiếp về cổng đăng ký chính thức của IC Markets (Camp 84126) và FxPro (256f5243B), đảm bảo 100% quyền lợi bảo vệ quỹ khách hàng.',
        },
        {
          title: 'Cơ Chế Hoa Hồng Sub-IB Tự Động',
          desc: 'Theo dõi khối lượng giao dịch (Lot), cây khách hàng đa tầng và nhận chiết khấu hoa hồng IB/Sub-IB tự động trên Dashboard chính hãng.',
        },
        {
          title: 'Tối Ưu Cho Scalping, EA & cTrader',
          desc: 'Spread Raw từ 0.0 pip, thanh khoản sâu liên ngân hàng, hỗ trợ đầy đủ MT4, MT5, cTrader và TradingView cho cả Trader cá nhân lẫn đội nhóm.',
        },
      ],
      stepsTitle: 'Quy trình 3 bước kích hoạt Tài khoản & Cây Sub-IB',
      steps: [
        {
          num: '01',
          title: 'Chọn đúng cổng Trader hoặc Sub-IB',
          desc: 'Bấm vào nút Mở Tài Khoản Trader (nếu giao dịch cá nhân) hoặc Đăng Ký Sub-IB (nếu phát triển cộng đồng khách hàng) tại sàn IC Markets hoặc FxPro.',
        },
        {
          num: '02',
          title: 'Hoàn tất định danh KYC chính hãng',
          desc: 'Xác thực hồ sơ trực tiếp trên trang chủ IC Markets / FxPro và kiểm tra mã đối tác (84126 hoặc 256f5243B) đã được gắn tự động.',
        },
        {
          num: '03',
          title: 'Kích hoạt giao dịch hoặc lấy Link IB riêng',
          desc: 'Nạp rút tức thì qua VietQR / Internet Banking hoặc nhận link giới thiệu Sub-IB riêng trong Portal đối tác để bắt đầu nhận hoa hồng.',
        },
      ],
      matrixTitle: 'Bảng Đối Chiếu Thông Số Đối Tác IC Markets & FxPro',
      colBroker: 'Sàn Môi Giới',
      colLicenses: 'Giấy Phép Pháp Lý',
      colSpread: 'Spread / Phí Raw',
      colPlatforms: 'Nền Tảng Hỗ Trợ',
      colPartnerCode: 'Mã Partner',
      colActions: 'Cổng Đăng Ký Chính Thức',
    },
    brokersPage: {
      heroBadge: '49 sàn',
      heroUpdated: 'Cập nhật 12/2026',
      heroTitle1: 'Xếp hạng sàn theo',
      heroTitle2: 'đánh giá của trader thật.',
      heroDesc:
        'TAKEPROFIT không tự chấm điểm. Điểm lấy từ Trustpilot và Forex Peace Army, tổng hợp 290.705 đánh giá công khai kèm Logo chuẩn & link mở tài khoản chính thức.',
      partnerSpotlightBadge: 'ĐỐI TÁC CHIẾN LƯỢC & SUB-IB CHÍNH THỨC',
      partnerSpotlightTitle: 'Mở Tài Khoản Trader & Đăng Ký Đối Tác IB Uy Tín Hàng Đầu',
      tableTitle: 'Bảng xếp hạng',
      sortOverall: 'Tổng hợp',
      sortTp: 'Trustpilot',
      sortFpa: 'FPA',
      searchPlaceholder: 'Tìm tên sàn, giấy phép FCA, ASIC...',
      reviewBtn: 'Đánh giá',
    },
    seo: {
      homeTitle: 'TAKEPROFIT (takeprofit.cloud) — Học Forex, Xếp hạng Sàn, Đối tác IB & Macro Terminal',
      homeDesc:
        'Nền tảng kiến thức Forex, xếp hạng 56 sàn minh bạch từ Trustpilot & FPA, chương trình Đối tác Sub-IB IC Markets & FxPro và Macro Rate Spread Terminal.',
      macroTitle: 'Multi-Asset Macro & Rate Spread Terminal (2020–2026) | TAKEPROFIT',
      macroDesc:
        'Trạm phân tích vĩ mô & chênh lệch lãi suất 5 khung H4–Q1 cho GBP/USD, EUR/USD, XAU/USD: Nến OHLC, Fair Value Band, Z-Score & Twelve Data Live.',
      brokersTitle: 'Bảng Xếp Hạng 56 Sàn Forex Uy Tín Từ Dữ Liệu Trustpilot & FPA | TAKEPROFIT',
      brokersDesc:
        'Xếp hạng minh bạch 56 sàn Forex dựa trên 290.705 đánh giá thật từ Trustpilot & FPA kèm logo chuẩn và cổng đăng ký IC Markets, FxPro.',
      ibTitle: 'Đăng Ký Đối Tác IB / Sub-IB & Mở Tài Khoản IC Markets, FxPro | TAKEPROFIT',
      ibDesc:
        'Chuyên mục Đối tác IB & Mở tài khoản chính thức trên takeprofit.cloud: IC Markets (Camp 84126) và FxPro (Partner 256f5243B) cho Trader & Sub-IB.',
      courseTitle: 'Khóa Học Forex 101 Miễn Phí Cho Người Mới (9 Chương · 39 Bài) | TAKEPROFIT',
      courseDesc:
        'Lộ trình học giao dịch Forex bài bản từ con số 0: Pip, Lot, Quản lý vốn, Phân tích kỹ thuật & Tâm lý giao dịch.',
      booksTitle: 'Review Sách Tài Chính, Chứng Khoán & Giao Dịch Kinh Điển | TAKEPROFIT',
      booksDesc:
        'Tuyển tập review sách đầu tư và giao dịch tài chính hay nhất kèm bài học cốt lõi cho trader.',
    },
  },

  en: {
    nav: {
      knowledge: 'Academy',
      brokers: 'Brokers',
      ibPartners: 'IB Partners',
      promos: 'Promos',
      macroTerminal: 'Macro Terminal',
      books: 'Books',
      about: 'About',
      search: 'Search',
      joinCommunity: 'IB Partners',
      viewAllKnowledge: 'Explore all Academy topics',
      viewFullRanking: 'View full broker rankings',
      brokerRankingTitle: 'Broker Rankings',
      brokerRankingDesc: '56 brokers ranked by Trustpilot & FPA data',
      allBrokerReviewsTitle: 'In-Depth Broker Reviews',
      allBrokerReviewsDesc: 'Tier-1 regulation, spreads, fees & withdrawals',
      ibMenuTitle: 'Official Trader & Sub-IB Registration',
      ibMenuDesc: 'Direct IC Markets (84126) & FxPro (256f5243B) portals',
    },
    footer: {
      tagline:
        'Data-driven Forex education, transparent broker rankings, official Sub-IB partnerships & institutional Macro Rate Spread Terminal at takeprofit.cloud.',
      topicsCol: 'Academy',
      brokersCol: 'Brokers & IB Program',
      platformCol: 'TAKEPROFIT',
      copyright: '© 2019–2026 TAKEPROFIT (takeprofit.cloud). All rights reserved.',
      disclaimer:
        'Trading Forex and CFDs carries high risk and may result in the loss of your invested capital. All content on TAKEPROFIT (takeprofit.cloud) is for educational and informational purposes only and does not constitute investment advice.',
    },
    home: {
      heroPillBadge: '100% Free',
      heroPillText: 'Systematic Trading Education · Verified Broker Data · Macro Terminal',
      heroTitle1: 'Master Forex systematically,',
      heroTitle2: 'choose brokers with data.',
      heroDesc:
        'Structured trading curriculum, transparent rankings of 56 brokers cross-verified via Trustpilot & FPA, official Sub-IB partner portals, and live Multi-Asset Macro Rate Spread Terminal.',
      ctaStartCourse: 'Start Forex 101 Course',
      ctaBrokerRank: 'Explore Broker Rankings',
      ctaIbPartner: 'Trader & Sub-IB Links',
      articlesStatLabel: 'Research Articles Published',
      brokersStatLabel: 'Brokers Ranked by Verified Reviews',
      marqueeCaption: 'Official Brand Logos & Verified Profiles of Leading Global Forex Brokers',
      partnerSectionTag: 'Official Broker & Sub-IB Program',
      partnerSectionTitle: 'Direct Trader Account & Sub-IB Partner Registration',
      partnerSectionDesc:
        'Open a live Raw ECN trading account or register as an official Sub-IB partner with world-leading brokers IC Markets and FxPro via TAKEPROFIT verified partner codes.',
      openTraderBtn: 'Open Trader Account',
      registerIbBtn: 'Register as Sub-IB',
      viewIbHubBtn: 'Explore IB Partner Hub',
      rankingSectionTag: 'Data-Driven Rankings',
      rankingSectionTitle1: 'Choose brokers by data,',
      rankingSectionTitle2: 'never by hype.',
      rankingSectionDesc:
        'TAKEPROFIT never invents scores. Every broker rating is aggregated transparently from verified public trader reviews on Trustpilot and Forex Peace Army.',
    },
    ib: {
      badge: 'OFFICIAL PARTNER & SUB-IB HUB',
      heroTitle1: 'Open Live Trading Accounts &',
      heroTitle2: 'Join Our Sub-IB Partner Network.',
      heroDesc:
        'Connect directly to TAKEPROFIT official liquidity partners at IC Markets (Camp 84126) and FxPro (Partner 256f5243B). Institutional Raw ECN execution with transparent multi-tier Sub-IB rebates.',
      tabAll: 'All (Trader & Sub-IB)',
      tabTrader: 'For Traders (Live Account)',
      tabSubIb: 'For IB / Sub-IB Partners',
      traderCardLabel: 'OFFICIAL LIVE TRADER REGISTRATION',
      subIbCardLabel: 'OFFICIAL IB / SUB-IB PARTNER PORTAL',
      openTraderCta: 'Open Live Trader Account',
      registerSubIbCta: 'Register as Sub-IB Partner',
      copyLinkBtn: 'Copy Link',
      copiedBtn: 'Copied!',
      partnerIdLabel: 'Partner ID:',
      viewReviewBtn: 'Read full broker review',
      whyTitle: 'Why Register Trader & Sub-IB Accounts via TAKEPROFIT',
      whySubtitle: 'Tier-1 regulated liquidity paired with quantitative macro tools & dedicated partner tracking',
      benefits: [
        {
          title: 'Verified Direct Official Links',
          desc: 'Direct registration on official IC Markets (Camp 84126) and FxPro (256f5243B) servers with full segregated client fund protection.',
        },
        {
          title: 'Automated Real-Time Sub-IB Rebates',
          desc: 'Track lot volume, client trees, and automated daily/weekly IB commission settlements directly inside official partner portals.',
        },
        {
          title: 'Built for Scalpers, EAs & cTrader',
          desc: 'Raw spreads from 0.0 pips, deep interbank liquidity, and full MT4, MT5, cTrader & TradingView connectivity.',
        },
      ],
      stepsTitle: '3 Steps to Activate Your Live Account or Sub-IB Tree',
      steps: [
        {
          num: '01',
          title: 'Select Trader or Sub-IB Portal',
          desc: 'Click Open Live Trader Account for personal trading, or Register as Sub-IB Partner to earn rebates from referred clients.',
        },
        {
          num: '02',
          title: 'Complete Official Broker KYC',
          desc: 'Verify your identity directly on IC Markets or FxPro with partner code 84126 or 256f5243B pre-attached.',
        },
        {
          num: '03',
          title: 'Trade Live or Share Your IB Link',
          desc: 'Fund instantly and trade Raw spreads, or generate your own Sub-IB tracking links inside the partner dashboard.',
        },
      ],
      matrixTitle: 'IC Markets vs. FxPro Partner Specification Matrix',
      colBroker: 'Broker',
      colLicenses: 'Regulation',
      colSpread: 'Raw Spread / Fee',
      colPlatforms: 'Platforms',
      colPartnerCode: 'Partner Code',
      colActions: 'Official Registration Links',
    },
    brokersPage: {
      heroBadge: '49 Brokers',
      heroUpdated: 'Updated Dec 2026',
      heroTitle1: 'Forex Brokers Ranked by',
      heroTitle2: 'Verified Trader Reviews.',
      heroDesc:
        'TAKEPROFIT aggregates 290,705+ real public reviews from Trustpilot and Forex Peace Army with official broker logos and direct registration links.',
      partnerSpotlightBadge: 'FEATURED OFFICIAL TRADER & SUB-IB PARTNERS',
      partnerSpotlightTitle: 'Direct Trader & Sub-IB Registration with Tier-1 Regulated Brokers',
      tableTitle: 'Broker Leaderboard',
      sortOverall: 'Overall',
      sortTp: 'Trustpilot',
      sortFpa: 'FPA',
      searchPlaceholder: 'Search broker name, FCA, ASIC...',
      reviewBtn: 'Review',
    },
    seo: {
      homeTitle: 'TAKEPROFIT (takeprofit.cloud) — Forex Academy, Broker Rankings, IB Hub & Macro Terminal',
      homeDesc:
        'Global Forex education, 56 data-ranked brokers via Trustpilot & FPA, official IC Markets & FxPro Sub-IB portals, and live Multi-Asset Macro Rate Spread Terminal.',
      macroTitle: 'Multi-Asset Macro & Rate Spread Terminal (2020–2026) | TAKEPROFIT',
      macroDesc:
        'Institutional H4–Q1 macro yield spread & OHLC terminal for GBP/USD, EUR/USD & XAU/USD with Fair Value bands, Z-Score & live Twelve Data feed.',
      brokersTitle: 'Top 56 Regulated Forex Brokers Ranked by Trustpilot & FPA Data | TAKEPROFIT',
      brokersDesc:
        'Compare 56 Forex brokers across 290,705 verified trader reviews, Tier-1 licenses (FCA, ASIC, CySEC), spreads, and official IC Markets & FxPro portals.',
      ibTitle: 'Official Sub-IB Partner Program & Trader Registration (IC Markets & FxPro) | TAKEPROFIT',
      ibDesc:
        'Register live trading accounts or become an official Sub-IB partner with IC Markets (Camp 84126) and FxPro (Partner 256f5243B) on takeprofit.cloud.',
      courseTitle: 'Free Forex 101 Trading Course for Beginners (9 Chapters · 39 Lessons) | TAKEPROFIT',
      courseDesc:
        'Complete step-by-step Forex trading course covering pips, lots, risk management, technical analysis, and trading psychology.',
      booksTitle: 'Best Trading & Investing Book Reviews for Traders | TAKEPROFIT',
      booksDesc:
        'Curated reviews and actionable takeaways from classic books on trading psychology, technical analysis, and macro investing.',
    },
  },

  zh: {
    nav: {
      knowledge: '交易学院',
      brokers: '外汇平台',
      ibPartners: 'IB代理合作',
      promos: '优惠活动',
      macroTerminal: '宏观利差终端',
      books: '经典书评',
      about: '关于我们',
      search: '搜索',
      joinCommunity: 'IB代理合作',
      viewAllKnowledge: '查看全部交易知识',
      viewFullRanking: '查看完整平台排行榜',
      brokerRankingTitle: '外汇平台排行榜',
      brokerRankingDesc: '基于 Trustpilot 与 FPA 真实评分排名',
      allBrokerReviewsTitle: '深度平台评测',
      allBrokerReviewsDesc: '监管牌照、点差成本与出入金实测',
      ibMenuTitle: '官方交易账户与 Sub-IB 代理注册',
      ibMenuDesc: 'IC Markets (84126) 与 FxPro (256f5243B) 官方通道',
    },
    footer: {
      tagline:
        '数据驱动的外汇交易学院、透明经纪商评级、官方 Sub-IB 代理合作及多资产宏观利差终端 (takeprofit.cloud)。',
      topicsCol: '核心栏目',
      brokersCol: '经纪商与 IB 合作',
      platformCol: 'TAKEPROFIT',
      copyright: '© 2019–2026 TAKEPROFIT (takeprofit.cloud). 保留所有权利。',
      disclaimer:
        '外汇与差价合约 (CFD) 交易具有高风险，可能导致本金亏损。TAKEPROFIT (takeprofit.cloud) 上的所有内容仅供学习与数据参考，不构成任何投资建议。',
    },
    home: {
      heroPillBadge: '100% 免费开放',
      heroPillText: '实战交易体系 · 透明经纪商数据 · 宏观利差终端',
      heroTitle1: '系统化学习外汇交易，',
      heroTitle2: '用真实数据挑选平台。',
      heroDesc:
        '从零构建交易体系，交叉验证 Trustpilot 与 FPA 的 56 家经纪商排名、IC Markets 与 FxPro 官方 Sub-IB 合作通道及实时宏观利差分析终端。',
      ctaStartCourse: '从零开始学外汇',
      ctaBrokerRank: '查看经纪商排名',
      ctaIbPartner: '开户与 IB 代理注册',
      articlesStatLabel: '深度研究文章',
      brokersStatLabel: '真实数据评级平台',
      marqueeCaption: '全球主流受监管外汇经纪商官方标志与深度评测',
      partnerSectionTag: '官方战略合作与 Sub-IB 计划',
      partnerSectionTitle: '交易员真实开户与 Sub-IB 代理官方注册通道',
      partnerSectionDesc:
        '通过 TAKEPROFIT 官方合作伙伴代码直连全球顶级流动性经纪商 IC Markets 与 FxPro，支持个人交易开户与多级 Sub-IB 返佣合作。',
      openTraderBtn: '开设交易账户',
      registerIbBtn: '注册 Sub-IB 代理',
      viewIbHubBtn: '进入 IB 代理专区',
      rankingSectionTag: '客观数据排名',
      rankingSectionTitle1: '用客观数据选平台，',
      rankingSectionTitle2: '拒绝虚假营销。',
      rankingSectionDesc:
        'TAKEPROFIT 绝不主观打分。所有排名均汇总自 Trustpilot 与 Forex Peace Army 上的真实交易者公开评价。',
    },
    ib: {
      badge: 'OFFICIAL PARTNER & SUB-IB PROGRAM',
      heroTitle1: '官方直连交易开户 &',
      heroTitle2: 'Sub-IB 代理返佣合作专区',
      heroDesc:
        '直连 IC Markets (优惠码 84126) 与 FxPro (合作伙伴 256f5243B) 官方服务器。享受 0.0 点差 ECN 深度流动性与透明实时结算的 Sub-IB 代理佣金体系。',
      tabAll: '全部通道 (交易员 & Sub-IB)',
      tabTrader: '交易员开户通道',
      tabSubIb: 'IB / Sub-IB 代理注册',
      traderCardLabel: '交易员真实账户官方注册链接',
      subIbCardLabel: 'IB / SUB-IB 合作伙伴官方注册链接',
      openTraderCta: '立即开设真实交易账户',
      registerSubIbCta: '立即注册成为 Sub-IB',
      copyLinkBtn: '复制链接',
      copiedBtn: '已复制!',
      partnerIdLabel: '合作编码:',
      viewReviewBtn: '查看平台深度评测',
      whyTitle: '通过 TAKEPROFIT 开户及申请 Sub-IB 的核心优势',
      whySubtitle: '顶级监管流动性平台结合专业宏观量化终端支持',
      benefits: [
        {
          title: '100% 官方直连安全保障',
          desc: '所有链接直接跳转 IC Markets (84126) 与 FxPro (256f5243B) 官方网站，资金隔离存放于顶级银行。',
        },
        {
          title: '实时透明的多级 Sub-IB 佣金报表',
          desc: '在官方合作伙伴后台实时追踪客户交易手数与多级代理返佣自动结算。',
        },
        {
          title: '专为高频剥头皮、EA 与 cTrader 打造',
          desc: 'Raw ECN 原始点差低至 0.0 pip，全面支持 MT4、MT5、cTrader 与 TradingView。',
        },
      ],
      stepsTitle: '三步快速激活真实交易账户或 Sub-IB 代理权限',
      steps: [
        {
          num: '01',
          title: '选择交易员或 Sub-IB 专属入口',
          desc: '个人交易请选择“开设真实交易账户”，发展客户团队请选择“注册成为 Sub-IB”。',
        },
        {
          num: '02',
          title: '完成官方 KYC 身份认证',
          desc: '在 IC Markets 或 FxPro 官网提交认证资料，系统已自动绑定合作编码 (84126 / 256f5243B)。',
        },
        {
          num: '03',
          title: '入金交易或获取专属推广链接',
          desc: '快速入金开启低成本交易，或在代理后台生成您的专属 Sub-IB 推广链接赚取返佣。',
        },
      ],
      matrixTitle: 'IC Markets 与 FxPro 官方合作参数对比',
      colBroker: '经纪商',
      colLicenses: '核心监管牌照',
      colSpread: '最低点差',
      colPlatforms: '交易软件',
      colPartnerCode: '合作伙伴码',
      colActions: '官方注册通道',
    },
    brokersPage: {
      heroBadge: '49 家平台',
      heroUpdated: '2026年12月更新',
      heroTitle1: '外汇经纪商权威排名：',
      heroTitle2: '源自全球真实交易者口碑。',
      heroDesc:
        '汇总 Trustpilot 与 Forex Peace Army 共 290,705 条公开评价，配备官方标准 Logo 与直连开户通道。',
      partnerSpotlightBadge: '官方战略合作交易与 SUB-IB 通道',
      partnerSpotlightTitle: '顶级监管经纪商真实开户与 Sub-IB 合作伙伴直通车',
      tableTitle: '经纪商综合排行榜',
      sortOverall: '综合评分',
      sortTp: 'Trustpilot',
      sortFpa: 'FPA',
      searchPlaceholder: '搜索平台名称、FCA、ASIC...',
      reviewBtn: '评测',
    },
    seo: {
      homeTitle: 'TAKEPROFIT (takeprofit.cloud) — 外汇交易学院、经纪商排名、IB代理与宏观利差终端',
      homeDesc:
        '专业外汇交易知识库、基于 Trustpilot 与 FPA 的 56 家经纪商透明排名、IC Markets 与 FxPro 官方 Sub-IB 合作及实时宏观利差分析终端。',
      macroTitle: '多资产宏观与国债利差量化终端 (2020–2026) | TAKEPROFIT',
      macroDesc:
        '覆盖 GBP/USD、EUR/USD、XAU/USD 五大周期 (H4–Q1) K线、公允价值通道、Z-Score 与 Twelve Data 实时行情。',
      brokersTitle: '2026 全球 56 家受监管外汇经纪商权威排行榜 | TAKEPROFIT',
      brokersDesc:
        '基于 29 万+ Trustpilot 与 FPA 真实交易者评价对比全球外汇平台监管牌照、点差与出入金体验。',
      ibTitle: 'IC Markets 与 FxPro 官方开户及 Sub-IB 代理合作专区 | TAKEPROFIT',
      ibDesc:
        '在 takeprofit.cloud 直连 IC Markets (84126) 与 FxPro (256f5243B) 官方交易开户及 Sub-IB 代理注册通道。',
      courseTitle: 'Forex 101 零基础免费外汇交易课程 (9章39课) | TAKEPROFIT',
      courseDesc: '从零掌握外汇点值、仓位风控、价格行为与交易心理学。',
      booksTitle: '经典金融投资与交易书籍深度书评 | TAKEPROFIT',
      booksDesc: '精选华尔街经典交易著作书评与实战核心要点总结。',
    },
  },

  ja: {
    nav: {
      knowledge: '学習アカデミー',
      brokers: '海外FX業者',
      ibPartners: 'IBパートナー',
      promos: 'キャンペーン',
      macroTerminal: 'マクロ金利端末',
      books: '投資書籍',
      about: '運営情報',
      search: '検索',
      joinCommunity: 'IBパートナー',
      viewAllKnowledge: 'すべての学習カテゴリーを見る',
      viewFullRanking: 'FX業者ランキング一覧を見る',
      brokerRankingTitle: 'FXブローカー総合ランキング',
      brokerRankingDesc: 'Trustpilot・FPAの実データに基づく56社比較',
      allBrokerReviewsTitle: 'ブローカー詳細レビュー',
      allBrokerReviewsDesc: '金融ライセンス・スプレッド・入出金を徹底検証',
      ibMenuTitle: '公式口座開設 & Sub-IBパートナー登録',
      ibMenuDesc: 'IC Markets (84126) / FxPro (256f5243B) 公式リンク',
    },
    footer: {
      tagline:
        'データに基づくFX教育、透明性の高いブローカー評価、公式Sub-IBパートナーシップ、およびマクロ金利差分析ターミナル (takeprofit.cloud)。',
      topicsCol: 'カテゴリー',
      brokersCol: 'FX業者 & IBプログラム',
      platformCol: 'TAKEPROFIT',
      copyright: '© 2019–2026 TAKEPROFIT (takeprofit.cloud). All rights reserved.',
      disclaimer:
        'FXおよびCFD取引には高いリスクが伴い、投資元本を失う可能性があります。当サイトの情報は教育・情報提供のみを目的としており、投資助言ではありません。',
    },
    home: {
      heroPillBadge: '完全無料',
      heroPillText: '体系的なFX学習 · 透明なブローカーデータ · マクロ金利端末',
      heroTitle1: 'FXを体系的に学び、',
      heroTitle2: '客観データで業者を選ぶ。',
      heroDesc:
        '基礎から学べるFX講座、TrustpilotとFPAに基づく56社の透明なランキング、IC Markets・FxPro公式Sub-IB登録、リアルタイムマクロ金利差ターミナルを提供。',
      ctaStartCourse: 'ゼロから学ぶForex 101',
      ctaBrokerRank: '業者ランキングを見る',
      ctaIbPartner: '口座開設 & Sub-IB登録',
      articlesStatLabel: '専門解説記事数',
      brokersStatLabel: '実データ検証済みブローカー',
      marqueeCaption: '世界の主要FXブローカー公式ロゴおよび詳細レビュー',
      partnerSectionTag: '公式パートナー & Sub-IBプログラム',
      partnerSectionTitle: 'トレーダー口座開設 & Sub-IBパートナー公式登録',
      partnerSectionDesc:
        'TAKEPROFIT公式パートナーコード経由で、世界トップクラスのECNブローカー IC Markets と FxPro の取引口座開設およびSub-IB提携が可能です。',
      openTraderBtn: '取引口座を開設',
      registerIbBtn: 'Sub-IBパートナー登録',
      viewIbHubBtn: 'IBパートナー専用ページへ',
      rankingSectionTag: 'データ駆動ランキング',
      rankingSectionTitle1: '広告ではなく、',
      rankingSectionTitle2: '検証可能なデータで選ぶ。',
      rankingSectionDesc:
        'TAKEPROFITは独自の主観スコアをつけません。TrustpilotとForex Peace Armyの公開レビューから客観的に算出しています。',
    },
    ib: {
      badge: 'OFFICIAL PARTNER & SUB-IB HUB',
      heroTitle1: '公式ライブ口座開設 &',
      heroTitle2: 'IB / Sub-IBパートナー提携',
      heroDesc:
        'IC Markets (Camp 84126) および FxPro (Partner 256f5243B) の公式ポータルへ直接接続。最小0.0pipsのRaw ECN環境と透明なリアルタイムSub-IB報酬システム。',
      tabAll: 'すべて表示 (Trader & Sub-IB)',
      tabTrader: 'トレーダー向け (ライブ口座)',
      tabSubIb: 'IB / Sub-IBパートナー向け',
      traderCardLabel: 'トレーダー用ライブ口座 公式開設リンク',
      subIbCardLabel: 'IB / SUB-IBパートナー 公式登録リンク',
      openTraderCta: 'ライブ取引口座を開設する',
      registerSubIbCta: 'Sub-IBとして登録する',
      copyLinkBtn: 'リンクをコピー',
      copiedBtn: 'コピー完了!',
      partnerIdLabel: 'パートナーID:',
      viewReviewBtn: 'ブローカー詳細レビューを見る',
      whyTitle: 'TAKEPROFIT経由で口座開設・Sub-IB提携するメリット',
      whySubtitle: 'Tier-1規制ブローカーの流動性とマクロ分析ツールをフル活用',
      benefits: [
        {
          title: '100% 公式サーバー直結リンク',
          desc: 'IC Markets (84126) と FxPro (256f5243B) の公式サイトへ直接遷移し、分別管理による資金保護が適用されます。',
        },
        {
          title: '自動集計されるSub-IBリベート報酬',
          desc: '取引ロット数や紹介ツリー、継続的なIB報酬を公式パートナーダッシュボードでリアルタイム確認可能。',
        },
        {
          title: 'スキャルピング・EA・cTraderに最適',
          desc: '0.0pipsからの極狭スプレッド、MT4・MT5・cTrader・TradingViewに完全対応。',
        },
      ],
      stepsTitle: '口座開設・Sub-IB有効化の3ステップ',
      steps: [
        {
          num: '01',
          title: 'Trader口座またはSub-IB窓口を選択',
          desc: '自己取引なら「ライブ取引口座を開設」、紹介パートナーなら「Sub-IB登録」をクリックします。',
        },
        {
          num: '02',
          title: '公式サイトで本人確認(KYC)を完了',
          desc: 'パートナーID (84126 / 256f5243B) が自動反映された状態でアカウント認証を完了します。',
        },
        {
          num: '03',
          title: '取引開始または紹介リンク発行',
          desc: '即時入金してトレードを開始、またはパートナー管理画面から専用IBリンクを発行して報酬を獲得します。',
        },
      ],
      matrixTitle: 'IC Markets & FxPro 公式パートナー仕様比較',
      colBroker: 'ブローカー',
      colLicenses: '金融ライセンス',
      colSpread: '最小スプレッド',
      colPlatforms: '対応ツール',
      colPartnerCode: 'パートナーID',
      colActions: '公式登録リンク',
    },
    brokersPage: {
      heroBadge: '49社比較',
      heroUpdated: '2026年12月更新',
      heroTitle1: '実際のトレーダー評価に基づく',
      heroTitle2: 'FXブローカー客観ランキング',
      heroDesc:
        'TrustpilotおよびForex Peace Armyの公開レビュー290,705件を集計。公式ロゴ・詳細検証・口座開設リンク掲載。',
      partnerSpotlightBadge: '公式推奨ブローカー & SUB-IBパートナー',
      partnerSpotlightTitle: '世界基準のECNブローカーで口座開設・Sub-IB登録',
      tableTitle: '総合ランキング一覧',
      sortOverall: '総合スコア',
      sortTp: 'Trustpilot',
      sortFpa: 'FPA',
      searchPlaceholder: '業者名、FCA、ASICで検索...',
      reviewBtn: '詳細',
    },
    seo: {
      homeTitle: 'TAKEPROFIT (takeprofit.cloud) — FX学習・業者ランキング・IB提携・マクロ金利ターミナル',
      homeDesc:
        '体系的なFX学習、TrustpilotとFPAに基づく56社ランキング、IC Markets・FxPro公式Sub-IB登録、リアルタイムマクロ金利差ターミナル。',
      macroTitle: 'マルチアセット・マクロ金利差ターミナル (2020–2026) | TAKEPROFIT',
      macroDesc:
        'GBP/USD・EUR/USD・XAU/USDの5時間軸OHLCローソク足、理論値バンド、Zスコア、Twelve Dataリアルタイム配信。',
      brokersTitle: '海外FXブローカー56社客観ランキング (Trustpilot & FPA集計) | TAKEPROFIT',
      brokersDesc:
        '29万件以上の実レビューからFX56社の信頼性・金融ライセンス・スプレッドを徹底比較。',
      ibTitle: 'IC Markets & FxPro 公式口座開設・Sub-IBパートナー登録 | TAKEPROFIT',
      ibDesc:
        'IC Markets (Camp 84126) および FxPro (Partner 256f5243B) の公式ライブ口座開設・Sub-IB登録ハブ。',
      courseTitle: '初心者向け無料FX講座 Forex 101 (全9章・39レッスン) | TAKEPROFIT',
      courseDesc: 'ゼロから学ぶFXの基礎、資金管理、テクニカル分析、トレード心理学。',
      booksTitle: 'トレーダー必読の投資・金融名著レビュー | TAKEPROFIT',
      booksDesc: '投資心理学やテクニカル分析の名著から実践エッセンスを解説。',
    },
  },

  ko: {
    nav: {
      knowledge: '트레이딩 아카데미',
      brokers: '해외 브로커',
      ibPartners: 'IB 파트너',
      promos: '프로모션',
      macroTerminal: '매크로 터미널',
      books: '투자 도서',
      about: '소개',
      search: '검색',
      joinCommunity: 'IB 파트너',
      viewAllKnowledge: '전체 교육 카테고리 보기',
      viewFullRanking: '전체 브로커 순위 보기',
      brokerRankingTitle: '외환 브로커 데이터 순위',
      brokerRankingDesc: 'Trustpilot 및 FPA 실제 리뷰 기반 56개사 평가',
      allBrokerReviewsTitle: '브로커 심층 리뷰',
      allBrokerReviewsDesc: '금융 라이선스, 스프레드 및 입출금 검증',
      ibMenuTitle: '공식 트레이더 계좌 & Sub-IB 파트너 등록',
      ibMenuDesc: 'IC Markets (84126) & FxPro (256f5243B) 공식 링크',
    },
    footer: {
      tagline:
        '데이터 기반 외환 교육, 투명한 브로커 검증, 공식 Sub-IB 파트너십 및 멀티에셋 매크로 금리차 터미널 (takeprofit.cloud).',
      topicsCol: '아카데미',
      brokersCol: '브로커 & IB 파트너',
      platformCol: 'TAKEPROFIT',
      copyright: '© 2019–2026 TAKEPROFIT (takeprofit.cloud). All rights reserved.',
      disclaimer:
        '외환 및 CFD 거래는 높은 위험을 수반하며 원금 손실이 발생할 수 있습니다. TAKEPROFIT의 모든 콘텐츠는 교육 및 정보 제공 목적이며 투자 자문이 아닙니다.',
    },
    home: {
      heroPillBadge: '100% 무료',
      heroPillText: '체계적인 실전 교육 · 검증된 브로커 데이터 · 매크로 터미널',
      heroTitle1: '체계적으로 배우는 외환 거래,',
      heroTitle2: '데이터로 검증하는 브로커.',
      heroDesc:
        '기초부터 배우는 트레이딩 커리큘럼, Trustpilot·FPA 기반 56개 브로커 순위, IC Markets·FxPro 공식 Sub-IB 파트너 등록 및 실시간 매크로 금리차 터미널.',
      ctaStartCourse: 'Forex 101 무료 수강',
      ctaBrokerRank: '브로커 순위 보기',
      ctaIbPartner: '계좌 개설 & Sub-IB 등록',
      articlesStatLabel: '전문 리서치 아티클',
      brokersStatLabel: '실제 리뷰 검증 브로커',
      marqueeCaption: '글로벌 주요 규제 외환 브로커 공식 로고 및 심층 분석',
      partnerSectionTag: '공식 파트너 & Sub-IB 프로그램',
      partnerSectionTitle: '트레이더 실계좌 개설 & Sub-IB 파트너 공식 등록',
      partnerSectionDesc:
        'TAKEPROFIT 공식 파트너 코드를 통해 글로벌 ECN 브로커 IC Markets 및 FxPro의 라이브 거래 계좌와 Sub-IB 파트너십을 즉시 개설하세요.',
      openTraderBtn: '트레이더 계좌 개설',
      registerIbBtn: 'Sub-IB 파트너 등록',
      viewIbHubBtn: 'IB 파트너 센터 이동',
      rankingSectionTag: '객관적 데이터 순위',
      rankingSectionTitle1: '광고가 아닌,',
      rankingSectionTitle2: '투명한 데이터로 선택하세요.',
      rankingSectionDesc:
        'TAKEPROFIT은 임의로 점수를 매기지 않습니다. Trustpilot과 Forex Peace Army의 공개 리뷰 데이터를 합산합니다.',
    },
    ib: {
      badge: 'OFFICIAL PARTNER & SUB-IB HUB',
      heroTitle1: '공식 라이브 거래 계좌 개설 &',
      heroTitle2: 'IB / Sub-IB 파트너십 프로그램',
      heroDesc:
        'IC Markets (Camp 84126) 및 FxPro (Partner 256f5243B) 공식 포털 직결. 0.0핍 Raw ECN 유동성과 투명한 실시간 다단계 Sub-IB 커미션 정산.',
      tabAll: '전체 보기 (Trader & Sub-IB)',
      tabTrader: '트레이더 전용 (실계좌 개설)',
      tabSubIb: 'IB / Sub-IB 파트너 등록',
      traderCardLabel: '트레이더 라이브 계좌 공식 등록 링크',
      subIbCardLabel: 'IB / SUB-IB 파트너 공식 등록 링크',
      openTraderCta: '라이브 트레이더 계좌 개설',
      registerSubIbCta: 'Sub-IB 파트너 등록하기',
      copyLinkBtn: '링크 복사',
      copiedBtn: '복사됨!',
      partnerIdLabel: '파트너 코드:',
      viewReviewBtn: '브로커 상세 리뷰 보기',
      whyTitle: 'TAKEPROFIT 공식 파트너 링크 혜택',
      whySubtitle: 'Tier-1 글로벌 규제 유동성과 퀀트 매크로 분석 도구의 결합',
      benefits: [
        {
          title: '100% 공식 본사 직결 링크',
          desc: 'IC Markets (84126) 및 FxPro (256f5243B) 공식 등록 서버로 직접 연결되어 고객 예탁금 분리 보관이 적용됩니다.',
        },
        {
          title: '실시간 자동 Sub-IB 리베이트 정산',
          desc: '공식 파트너 대시보드에서 거래 랏(Lot) 수와 하위 고객 트리를 실시간으로 확인하고 커미션을 정산받습니다.',
        },
        {
          title: '스캘핑, EA 및 cTrader 최적화',
          desc: '0.0핍부터 시작하는 Raw 스프레드와 MT4, MT5, cTrader, TradingView 완벽 지원.',
        },
      ],
      stepsTitle: '실계좌 및 Sub-IB 활성화 3단계 가이드',
      steps: [
        {
          num: '01',
          title: '트레이더 또는 Sub-IB 포털 선택',
          desc: '개인 거래는 트레이더 계좌 개설을, 파트너 수익 창출은 Sub-IB 등록 버튼을 선택합니다.',
        },
        {
          num: '02',
          title: '공식 브로커 KYC 인증 완료',
          desc: '파트너 코드(84126 / 256f5243B)가 자동 적용된 공식 페이지에서 본인 인증을 완료합니다.',
        },
        {
          num: '03',
          title: '즉시 거래 시작 또는 전용 IB 링크 발급',
          desc: '입금 후 저비용 Raw 스프레드로 거래하거나 파트너 포털에서 전용 추천 링크를 발급받으세요.',
        },
      ],
      matrixTitle: 'IC Markets & FxPro 공식 파트너 스펙 비교',
      colBroker: '브로커',
      colLicenses: '규제 라이선스',
      colSpread: '최소 스프레드',
      colPlatforms: '지원 플랫폼',
      colPartnerCode: '파트너 코드',
      colActions: '공식 가입 링크',
    },
    brokersPage: {
      heroBadge: '49개 브로커',
      heroUpdated: '2026년 12월 업데이트',
      heroTitle1: '실제 트레이더 리뷰로 검증한',
      heroTitle2: '글로벌 외환 브로커 순위',
      heroDesc:
        'Trustpilot 및 Forex Peace Army의 공개 리뷰 290,705건을 종합하여 공식 로고 및 직결 가입 링크를 제공합니다.',
      partnerSpotlightBadge: '공식 추천 브로커 & SUB-IB 파트너',
      partnerSpotlightTitle: '글로벌 Tier-1 규제 브로커 실계좌 및 Sub-IB 공식 가입',
      tableTitle: '브로커 종합 리더보드',
      sortOverall: '종합 점수',
      sortTp: 'Trustpilot',
      sortFpa: 'FPA',
      searchPlaceholder: '브로커명, FCA, ASIC 검색...',
      reviewBtn: '리뷰',
    },
    seo: {
      homeTitle: 'TAKEPROFIT (takeprofit.cloud) — 외환 아카데미, 브로커 순위, IB 파트너 & 매크로 터미널',
      homeDesc:
        '체계적인 외환 교육, Trustpilot·FPA 기반 56개 브로커 순위, IC Markets·FxPro 공식 Sub-IB 등록 및 실시간 매크로 금리차 터미널.',
      macroTitle: '멀티에셋 매크로 & 금리 스프레드 터미널 (2020–2026) | TAKEPROFIT',
      macroDesc:
        'GBP/USD, EUR/USD, XAU/USD 5개 타임프레임 OHLC 캔들, 적정가치 밴드, Z-Score 및 Twelve Data 실시간 시세.',
      brokersTitle: '신뢰할 수 있는 56개 글로벌 외환 브로커 데이터 순위 | TAKEPROFIT',
      brokersDesc:
        '29만 건 이상의 실제 트레이더 리뷰와 FCA·ASIC·CySEC 라이선스 비교 분석.',
      ibTitle: 'IC Markets & FxPro 공식 계좌 개설 및 Sub-IB 파트너 센터 | TAKEPROFIT',
      ibDesc:
        'takeprofit.cloud 공식 IC Markets (Camp 84126) 및 FxPro (Partner 256f5243B) 트레이더·Sub-IB 가입 허브.',
      courseTitle: '초보자를 위한 무료 Forex 101 외환 강의 (9장 39강) | TAKEPROFIT',
      courseDesc: '기초 개념부터 리스크 관리, 기술적 분석, 트레이딩 심리까지 완벽 마스터.',
      booksTitle: '트레이더 필독 금융 및 투자 명저 리뷰 | TAKEPROFIT',
      booksDesc: '검증된 투자 고전 도서 핵심 요약 및 실전 인사이트.',
    },
  },

  th: {
    nav: {
      knowledge: 'คลังความรู้',
      brokers: 'จัดอันดับโบรกเกอร์',
      ibPartners: 'พาร์ทเนอร์ IB',
      promos: 'โปรโมชั่น',
      macroTerminal: 'Macro Terminal',
      books: 'รีวิวหนังสือ',
      about: 'เกี่ยวกับเรา',
      search: 'ค้นหา',
      joinCommunity: 'พาร์ทเนอร์ IB',
      viewAllKnowledge: 'ดูหมวดหมู่ความรู้ทั้งหมด',
      viewFullRanking: 'ดูตารางจัดอันดับโบรกเกอร์ทั้งหมด',
      brokerRankingTitle: 'จัดอันดับโบรกเกอร์ Forex',
      brokerRankingDesc: 'เปรียบเทียบ 56 โบรกเกอร์จากข้อมูล Trustpilot & FPA',
      allBrokerReviewsTitle: 'รีวิวโบรกเกอร์เชิงลึก',
      allBrokerReviewsDesc: 'ตรวจสอบใบอนุญาต ค่าสเปรด และการฝากถอน',
      ibMenuTitle: 'เปิดบัญชีเทรด & สมัครพาร์ทเนอร์ Sub-IB',
      ibMenuDesc: 'ลิงก์ทางการ IC Markets (84126) & FxPro (256f5243B)',
    },
    footer: {
      tagline:
        'แพลตฟอร์มความรู้การเทรด Forex การจัดอันดับโบรกเกอร์ที่โปร่งใส โปรแกรมพาร์ทเนอร์ Sub-IB และเทอร์มินัลวิเคราะห์เศรษฐกิจมหภาคที่ takeprofit.cloud',
      topicsCol: 'หมวดหมู่ความรู้',
      brokersCol: 'โบรกเกอร์ & พาร์ทเนอร์ IB',
      platformCol: 'TAKEPROFIT',
      copyright: '© 2019–2026 TAKEPROFIT (takeprofit.cloud) สงวนลิขสิทธิ์ทั้งหมด',
      disclaimer:
        'การซื้อขาย Forex และ CFD มีความเสี่ยงสูง คุณอาจสูญเสียเงินลงทุนทั้งหมด เนื้อหาบน TAKEPROFIT จัดทำขึ้นเพื่อการศึกษาและข้อมูลอ้างอิงเท่านั้น ไม่ใช่คำแนะนำในการลงทุน',
    },
    home: {
      heroPillBadge: 'เรียนฟรี 100%',
      heroPillText: 'ความรู้เทรดเชิงระบบ · ข้อมูลโบรกเกอร์โปร่งใส · Macro Terminal',
      heroTitle1: 'เรียนรู้ Forex อย่างเป็นระบบ',
      heroTitle2: 'เลือกโบรกเกอร์ด้วยข้อมูลจริง',
      heroDesc:
        'หลักสูตรการเทรดตั้งแต่พื้นฐาน ตารางจัดอันดับ 56 โบรกเกอร์จาก Trustpilot & FPA ลิงก์สมัครเทรดเดอร์และ Sub-IB อย่างเป็นทางการ พร้อม Macro Rate Spread Terminal',
      ctaStartCourse: 'เริ่มเรียน Forex 101 ฟรี',
      ctaBrokerRank: 'ดูอันดับโบรกเกอร์',
      ctaIbPartner: 'เปิดบัญชี & สมัคร Sub-IB',
      articlesStatLabel: 'บทความวิจัยเชิงลึก',
      brokersStatLabel: 'โบรกเกอร์ที่จัดอันดับจากรีวิวจริง',
      marqueeCaption: 'โลโก้ทางการและรีวิวเชิงลึกของโบรกเกอร์ Forex ชั้นนำระดับโลก',
      partnerSectionTag: 'พาร์ทเนอร์อย่างเป็นทางการ & โปรแกรม Sub-IB',
      partnerSectionTitle: 'ลิงก์เปิดบัญชีเทรดเดอร์ & สมัคร Sub-IB อย่างเป็นทางการ',
      partnerSectionDesc:
        'เปิดบัญชีเทรด Raw ECN หรือสมัครเป็นพาร์ทเนอร์ Sub-IB กับโบรกเกอร์ระดับโลก IC Markets และ FxPro ผ่านรหัสพาร์ทเนอร์ทางการของ TAKEPROFIT',
      openTraderBtn: 'เปิดบัญชีเทรดเดอร์',
      registerIbBtn: 'สมัครพาร์ทเนอร์ Sub-IB',
      viewIbHubBtn: 'เข้าสู่หน้าพาร์ทเนอร์ IB',
      rankingSectionTag: 'จัดอันดับด้วยข้อมูล',
      rankingSectionTitle1: 'เลือกโบรกเกอร์ด้วยข้อมูล',
      rankingSectionTitle2: 'ไม่ใช่แค่คำโฆษณา',
      rankingSectionDesc:
        'TAKEPROFIT ไม่ได้ให้คะแนนเอง ทุกอันดับคำนวณอย่างโปร่งใสจากรีวิวของเทรดเดอร์จริงบน Trustpilot และ Forex Peace Army',
    },
    ib: {
      badge: 'OFFICIAL PARTNER & SUB-IB HUB',
      heroTitle1: 'เปิดบัญชีเทรดจริง &',
      heroTitle2: 'ร่วมเป็นพาร์ทเนอร์ IB / Sub-IB',
      heroDesc:
        'เชื่อมต่อโดยตรงกับพาร์ทเนอร์สภาพคล่องระดับโลก IC Markets (Camp 84126) และ FxPro (Partner 256f5243B) สเปรดเริ่มต้น 0.0 pip พร้อมระบบค่าคอมมิชชั่น Sub-IB แบบเรียลไทม์',
      tabAll: 'ทั้งหมด (เทรดเดอร์ & Sub-IB)',
      tabTrader: 'สำหรับเทรดเดอร์ (เปิดบัญชี Live)',
      tabSubIb: 'สำหรับพาร์ทเนอร์ IB / Sub-IB',
      traderCardLabel: 'ลิงก์ทางการสำหรับเปิดบัญชีเทรดเดอร์',
      subIbCardLabel: 'ลิงก์ทางการสำหรับสมัครพาร์ทเนอร์ IB / SUB-IB',
      openTraderCta: 'เปิดบัญชีเทรดจริงทันที',
      registerSubIbCta: 'สมัครเป็นพาร์ทเนอร์ Sub-IB',
      copyLinkBtn: 'คัดลอกลิงก์',
      copiedBtn: 'คัดลอกแล้ว!',
      partnerIdLabel: 'รหัสพาร์ทเนอร์:',
      viewReviewBtn: 'อ่านรีวิวโบรกเกอร์ฉบับเต็ม',
      whyTitle: 'สิทธิประโยชน์เมื่อเปิดบัญชี & สมัคร Sub-IB ผ่าน TAKEPROFIT',
      whySubtitle: 'สภาพคล่องระดับ Tier-1 พร้อมเครื่องมือวิเคราะห์เศรษฐกิจมหภาคระดับสถาบัน',
      benefits: [
        {
          title: 'ลิงก์ตรงสู่เว็บไซต์หลักอย่างเป็นทางการ 100%',
          desc: 'ลงทะเบียนบนเซิร์ฟเวอร์หลักของ IC Markets (84126) และ FxPro (256f5243B) พร้อมการคุ้มครองเงินทุนลูกค้าแยกบัญชี',
        },
        {
          title: 'ระบบคำนวณรีเบต Sub-IB อัตโนมัติโปร่งใส',
          desc: 'ตรวจสอบปริมาณการเทรด (Lot) โครงสร้างทีม และรับค่าคอมมิชชั่น IB อัตโนมัติผ่านแดชบอร์ดพาร์ทเนอร์',
        },
        {
          title: 'รองรับ Scalping, EA และ cTrader เต็มรูปแบบ',
          desc: 'Raw Spread เริ่มต้น 0.0 pip สภาพคล่องสูง รองรับ MT4, MT5, cTrader และ TradingView',
        },
      ],
      stepsTitle: '3 ขั้นตอนเปิดใช้งานบัญชีเทรดหรือระบบ Sub-IB',
      steps: [
        {
          num: '01',
          title: 'เลือกช่องทางเทรดเดอร์หรือพาร์ทเนอร์ Sub-IB',
          desc: 'กดปุ่มเปิดบัญชีเทรดจริงสำหรับการเทรดส่วนตัว หรือกดสมัคร Sub-IB เพื่อสร้างรายได้จากการแนะนำลูกค้า',
        },
        {
          num: '02',
          title: 'ยืนยันตัวตน (KYC) กับทางโบรกเกอร์',
          desc: 'อัปโหลดเอกสารยืนยันตัวตนบนเว็บหลักโดยรหัสพาร์ทเนอร์ (84126 / 256f5243B) จะถูกผูกให้อัตโนมัติ',
        },
        {
          num: '03',
          title: 'เริ่มเทรดหรือรับลิงก์แนะนำ Sub-IB ของคุณ',
          desc: 'ฝากถอนรวดเร็วพร้อมเทรดสเปรดต่ำ หรือรับลิงก์แนะนำเฉพาะของคุณในพอร์ทัลพาร์ทเนอร์ทันที',
        },
      ],
      matrixTitle: 'ตารางเปรียบเทียบข้อมูลพาร์ทเนอร์ IC Markets และ FxPro',
      colBroker: 'โบรกเกอร์',
      colLicenses: 'ใบอนุญาตกำกับดูแล',
      colSpread: 'สเปรดขั้นต่ำ',
      colPlatforms: 'แพลตฟอร์ม',
      colPartnerCode: 'รหัสพาร์ทเนอร์',
      colActions: 'ลิงก์ลงทะเบียนทางการ',
    },
    brokersPage: {
      heroBadge: '49 โบรกเกอร์',
      heroUpdated: 'อัปเดต ธ.ค. 2026',
      heroTitle1: 'จัดอันดับโบรกเกอร์ Forex จาก',
      heroTitle2: 'รีวิวของเทรดเดอร์ตัวจริง',
      heroDesc:
        'รวบรวมรีวิวสาธารณะกว่า 290,705 รายการจาก Trustpilot และ Forex Peace Army พร้อมโลโก้ทางการและลิงก์สมัครโดยตรง',
      partnerSpotlightBadge: 'โบรกเกอร์แนะนำ & พาร์ทเนอร์ SUB-IB ทางการ',
      partnerSpotlightTitle: 'เปิดบัญชีเทรดและสมัคร Sub-IB กับโบรกเกอร์ระดับ Tier-1',
      tableTitle: 'ตารางจัดอันดับโบรกเกอร์',
      sortOverall: 'คะแนนรวม',
      sortTp: 'Trustpilot',
      sortFpa: 'FPA',
      searchPlaceholder: 'ค้นหาชื่อโบรกเกอร์, FCA, ASIC...',
      reviewBtn: 'รีวิว',
    },
    seo: {
      homeTitle: 'TAKEPROFIT (takeprofit.cloud) — ความรู้ Forex, จัดอันดับโบรกเกอร์, พาร์ทเนอร์ IB & Macro Terminal',
      homeDesc:
        'เรียนรู้ Forex อย่างเป็นระบบ จัดอันดับ 56 โบรกเกอร์จาก Trustpilot & FPA สมัครพาร์ทเนอร์ Sub-IB IC Markets & FxPro และเทอร์มินัลวิเคราะห์อัตราดอกเบี้ย',
      macroTitle: 'Multi-Asset Macro & Rate Spread Terminal (2020–2026) | TAKEPROFIT',
      macroDesc:
        'เทอร์มินัลวิเคราะห์กราฟแท่งเทียน OHLC 5 ไทม์เฟรม Fair Value Band, Z-Score และราคาเรียลไทม์ Twelve Data สำหรับ GBP/USD, EUR/USD, XAU/USD',
      brokersTitle: 'จัดอันดับ 56 โบรกเกอร์ Forex ชั้นนำจากข้อมูล Trustpilot & FPA | TAKEPROFIT',
      brokersDesc:
        'เปรียบเทียบโบรกเกอร์ Forex 56 แห่งจากรีวิวจริงกว่า 290,705 รายการ พร้อมตรวจสอบใบอนุญาต FCA, ASIC, CySEC',
      ibTitle: 'สมัครพาร์ทเนอร์ Sub-IB & เปิดบัญชีเทรด IC Markets, FxPro อย่างเป็นทางการ | TAKEPROFIT',
      ibDesc:
        'ศูนย์รวมลิงก์เปิดบัญชีเทรดเดอร์และสมัครพาร์ทเนอร์ Sub-IB อย่างเป็นทางการของ IC Markets (Camp 84126) และ FxPro (Partner 256f5243B)',
      courseTitle: 'คอร์สเรียน Forex 101 ฟรีสำหรับมือใหม่ (9 บท · 39 บทเรียน) | TAKEPROFIT',
      courseDesc: 'ปูพื้นฐานการเทรด Forex ตั้งแต่เริ่มต้น การบริหารความเสี่ยง และการวิเคราะห์กราฟเทคนิค',
      booksTitle: 'รีวิวหนังสือการเงิน การลงทุน และจิตวิทยาการเทรดระดับโลก | TAKEPROFIT',
      booksDesc: 'สรุปแก่นสำคัญจากหนังสือการเทรดและการลงทุนระดับตำนานสำหรับเทรดเดอร์',
    },
  },
};
