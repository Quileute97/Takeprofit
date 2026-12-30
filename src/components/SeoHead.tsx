import React, { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import {
  SITE_DOMAIN,
  SITE_FOUNDER_AVATAR,
  SITE_FOUNDER_FB_URL,
  SITE_FOUNDER_NAME,
  SITE_NAME,
  SITE_OG_IMAGE,
  SITE_ORIGIN,
  buildCanonicalUrl,
} from '../config/site';
import { CATEGORIES } from '../data/articles';
import { findMergedArticleBySlug, getAllAlgoBots, getAllBrokers, getResolvedBotSeoDetails } from '../data/cmsStore';
import { FOREX_101_CHAPTERS } from '../data/course';
import {
  DEFAULT_LOCALE,
  SUPPORTED_LOCALES,
  TRANSLATIONS,
  buildLocalizedPath,
  parsePathnameLocale,
  type LocaleCode,
} from '../i18n/translations';

const EN_CATEGORY_SEO: Record<string, { title: string; desc: string; name: string }> = {
  'forex-academy': {
    name: 'Forex Trading Academy',
    title: 'Forex Trading Academy — Price Action, SMC & Risk Management | TAKEPROFIT',
    desc: 'In-depth Forex trading tutorials covering candlestick patterns, Smart Money Concepts (BOS/CHoCH), liquidity sweeps, backtesting, and position sizing.',
  },
  'stock-investing': {
    name: 'Equities & Stock Investing',
    title: 'Stock Market & Equity Valuation Guides (P/E, ROE, Macro) | TAKEPROFIT',
    desc: 'Fundamental equity analysis, financial statement valuation, market cycles, and portfolio construction guides for long-term investors.',
  },
  'account-guides': {
    name: 'Broker Account Setup & KYC Guides',
    title: 'How to Open & Verify Regulated Forex Trading Accounts | TAKEPROFIT',
    desc: 'Step-by-step account registration, KYC verification, deposit, and fast withdrawal guides for Tier-1 regulated Forex brokers.',
  },
  'broker-reviews': {
    name: 'In-Depth Forex Broker Reviews',
    title: 'Verified Forex Broker Reviews — Regulation, Spreads & Fees | TAKEPROFIT',
    desc: 'Independent data-backed broker reviews cross-verified against FCA, ASIC, CySEC licenses, raw ECN spreads, and 290,000+ Trustpilot & FPA trader ratings.',
  },
  'market-legends': {
    name: 'Wall Street & Macro Legends',
    title: 'Legendary Traders & Macro Hedge Fund Profiles | TAKEPROFIT',
    desc: 'Trading philosophies, risk frameworks, and timeless lessons from the greatest macro and quantitative traders in financial history.',
  },
  'trading-insights': {
    name: 'Trading Psychology & Market Insights',
    title: 'Trading Psychology, Prop-Firm Risk & Execution Insights | TAKEPROFIT',
    desc: 'Real-world trading psychology, prop-firm drawdown management, algorithmic trading discipline, and institutional execution notes.',
  },
  'forex-promotions': {
    name: 'Broker Rebates & Promotions',
    title: 'Official Forex Broker Promotions, Cashback & Rebates | TAKEPROFIT',
    desc: 'Verified trading fee rebates, deposit programs, and partner incentives from regulated global Forex brokers.',
  },
  'trading-platforms': {
    name: 'Trading Platforms (cTrader & MT5)',
    title: 'Trading Platforms Review 2026 — cTrader, MT5 & ECN Execution | TAKEPROFIT',
    desc: 'Institutional reviews and setup guides for cTrader (.NET 6), MetaTrader 5, Level II Depth of Market, and automated algorithmic trading platforms.',
  },
  'forex-101-course': {
    name: 'Forex 101 Beginner Course',
    title: 'Free Forex 101 Course for Beginners (9 Chapters · 39 Lessons) | TAKEPROFIT',
    desc: 'Complete structured Forex curriculum from zero: pips, lot sizing, margin, execution platforms, technical analysis, and risk management.',
  },
};

function upsertMeta(attr: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector(`meta[${attr}="${key}"]`) as HTMLMetaElement | null;
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function syncAlternateOgLocales(activeOgLocale: string) {
  document.head
    .querySelectorAll('meta[property="og:locale:alternate"]')
    .forEach((n) => n.remove());
  SUPPORTED_LOCALES.forEach((loc) => {
    if (loc.ogLocale === activeOgLocale) return;
    const el = document.createElement('meta');
    el.setAttribute('property', 'og:locale:alternate');
    el.setAttribute('content', loc.ogLocale);
    document.head.appendChild(el);
  });
}

function upsertLink(rel: string, href: string, hreflang?: string) {
  const selector = hreflang
    ? `link[rel="${rel}"][hreflang="${hreflang}"]`
    : `link[rel="${rel}"]:not([hreflang])`;
  let el = document.head.querySelector(selector) as HTMLLinkElement | null;
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', rel);
    if (hreflang) el.setAttribute('hreflang', hreflang);
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}

const CANONICAL_BASE_PATH_MAP: Record<string, string> = {
  '/gioi-thieu': '/about',
  '/tim-kiem': '/search',
  '/san': '/brokers',
  '/doi-tac-ib': '/ib-partners',
  '/khoa-hoc': '/course',
  '/khoa-hoc/forex-101': '/course',
  '/books': '/books',
};

function normalizeCanonicalBasePath(path: string): string {
  const lower = path.toLowerCase();
  return CANONICAL_BASE_PATH_MAP[lower] || path;
}

function resolveMultilingualSeo(locale: LocaleCode, rawBasePath: string) {
  const basePath = normalizeCanonicalBasePath(rawBasePath);
  const dict = TRANSLATIONS[locale].seo;
  const isVi = locale === 'vi';
  const localizedPath = buildLocalizedPath(basePath, locale);
  const canonicalUrl = buildCanonicalUrl(localizedPath);

  let title = dict.homeTitle;
  let description = dict.homeDesc;
  let ogType: 'website' | 'article' = 'website';
  let breadcrumbName = 'Home';
  let extraSchema: Record<string, unknown> | null = null;
  let isNotFound = false;
  let englishOnlyContent = false;

  if (basePath === '/') {
    title = dict.homeTitle;
    description = dict.homeDesc;
  } else if (basePath === '/news' || basePath === '/forex-news') {
    title = isVi
      ? 'Tin Tức Thị Trường Forex Trực Tiếp & Lịch Kinh Tế FRED | TAKEPROFIT'
      : 'Live Forex News Wire & FRED Economic Calendar (AI Sentiment) | TAKEPROFIT';
    description = isVi
      ? 'Cập nhật trực tiếp 50 bản tin Vĩ mô, Forex, Vàng, Crypto kèm phân tích tâm lý AI và lịch kinh tế FRED / lợi suất trái phiếu Mỹ theo thời gian thực.'
      : 'Real-time Forex, Macro, Gold, Crypto & Equities news wire with AI sentiment insights alongside live FRED economic releases and U.S. Treasury yield snapshots.';
    breadcrumbName = isVi ? 'Tin Tức & Lịch Kinh Tế' : 'Live News & Calendar';
    extraSchema = {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: title,
      url: canonicalUrl,
      inLanguage: locale,
      description,
      isPartOf: { '@id': `${SITE_ORIGIN}/#website` },
    };
  } else if (basePath === '/macro-terminal' || basePath === '/terminal') {
    title = dict.macroTitle;
    description = dict.macroDesc;
    breadcrumbName = isVi ? 'Tín Hiệu Vĩ Mô Tinh Gọn' : 'Simple Macro Signals';
    extraSchema = {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'SoftwareApplication',
          name: isVi ? 'TAKEPROFIT Tín Hiệu Vĩ Mô Tinh Gọn' : 'TAKEPROFIT Simple Macro Signals',
          url: canonicalUrl,
          inLanguage: locale,
          applicationCategory: 'FinanceApplication',
          operatingSystem: 'Web',
          description,
          offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
        },
        {
          '@type': 'FAQPage',
          mainEntity: [
            {
              '@type': 'Question',
              name: isVi
                ? 'Khi nào hệ thống báo WAIT / NO SIGNAL thay vì Buy hoặc Sell?'
                : 'When does Simple Macro Signals show WAIT / NO SIGNAL?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: isVi
                  ? 'Với cặp FX (GBP/USD, EUR/USD), khi chênh lệch lợi suất trái phiếu 2Y nằm trong vùng nhiễu nhỏ hơn ±5 bps (ví dụ -1 bp), hệ thống tự động khóa trạng thái WAIT / NO SIGNAL cho đến khi spread vượt ngưỡng ±10 bps.'
                  : 'For FX pairs (GBP/USD, EUR/USD), whenever the 2Y sovereign yield spread is inside the <5 bps noise zone (such as -1 bp), the signal engine outputs WAIT / NO SIGNAL until the spread breaks ±10 bps.',
              },
            },
            {
              '@type': 'Question',
              name: isVi
                ? 'Điều kiện nào làm vô hiệu hóa (invalidate) một kế hoạch lệnh?'
                : 'What invalidates an active macro signal plan?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: isVi
                  ? 'Tín hiệu bị hủy ngay nếu nến H4 đóng cửa vượt quá mốc Stop Loss, chênh lệch lãi suất 2Y đảo chiều vượt ngưỡng ±10 bps ngược hướng, hoặc có tin kinh tế đỏ (CPI, FOMC, BoE, ECB) sắp công bố.'
                  : 'A signal is invalidated immediately if an H4 candle closes beyond Stop Loss, the 2Y sovereign yield spread flips by more than 10 bps against the bias, or high-impact macro news (CPI, FOMC, BoE, ECB) is imminent.',
              },
            },
            {
              '@type': 'Question',
              name: isVi
                ? 'Cuối tuần khi thị trường đóng cửa thì dữ liệu hiển thị là gì?'
                : 'What data is shown on weekends when the FX market is closed?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: isVi
                  ? 'Khi thị trường FX đóng cửa cuối tuần, bảng tín hiệu chuyển sang hiển thị Giá đóng cửa (Last Close) và Kế hoạch phiên kế tiếp (Next-Session Plan theo UTC+7) thay vì báo giá live.'
                  : 'When FX markets are closed on weekends, the dashboard switches to Last Close pricing and labels all setups as Next-Session Plans (UTC+7) rather than live executable quotes.',
              },
            },
          ],
        },
      ],
    };
  } else if (
    basePath.startsWith('/algo-bots/') ||
    basePath.startsWith('/bots/') ||
    basePath.startsWith('/algo-trade/')
  ) {
    const botSlug = basePath.split('/').pop() || '';
    const bot = getAllAlgoBots().find((b) => b.slug === botSlug || b.id === botSlug);
    if (bot) {
      const details = getResolvedBotSeoDetails(bot, isVi);
      title = `${bot.name} (${bot.platform.split(' ')[0]} ${bot.category}) — Free Download & Backtest | ${SITE_NAME}`;
      description = `${bot.tagline} ${bot.description}`.slice(0, 165);
      ogType = 'article';
      breadcrumbName = bot.name;
      extraSchema = {
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'SoftwareApplication',
            name: bot.name,
            softwareVersion: bot.version,
            applicationCategory: 'FinanceApplication',
            operatingSystem: bot.platform,
            url: canonicalUrl,
            inLanguage: locale,
            description: bot.description,
            dateModified: '2026-12-27',
            author: { '@type': 'Person', name: SITE_FOUNDER_NAME, url: SITE_FOUNDER_FB_URL },
            offers: {
              '@type': 'Offer',
              price: '0',
              priceCurrency: 'USD',
              availability: 'https://schema.org/InStock',
            },
          },
          {
            '@type': 'HowTo',
            name:
              bot.platform === 'MT5' || bot.platform === 'MT4'
                ? isVi
                  ? `Hướng dẫn cài đặt & kích hoạt ${bot.name} trên ${bot.platform}`
                  : `MT5 EA Installation & Activation Guide for ${bot.name}`
                : isVi
                ? `Cách cài đặt ${bot.name} trên cTrader`
                : `How to Install ${bot.name} on cTrader`,
            step:
              bot.platform === 'MT5' || bot.platform === 'MT4'
                ? [
                    {
                      '@type': 'HowToStep',
                      position: 1,
                      name: 'Configure System Settings on MT5',
                      text: 'Open MT5 -> Tools -> Options (Ctrl + O) -> Expert Advisors tab -> enable Allow WebRequest for listed URL and add https://script.google.com and https://script.googleusercontent.com, then click OK.',
                    },
                    {
                      '@type': 'HowToStep',
                      position: 2,
                      name: 'Attach the EA & Activate License',
                      text: 'Drag and drop the EA onto your desired trading chart, load the Setup Parameter file if provided, and enter the License Key assigned to your trading account.',
                    },
                  ]
                : [
                    {
                      '@type': 'HowToStep',
                      position: 1,
                      name: 'Download Free Trial Package',
                      text: `Download ${bot.fileName} from the official Google Drive trial link on takeprofit.cloud.`,
                    },
                    {
                      '@type': 'HowToStep',
                      position: 2,
                      name: 'Import into cTrader Automate',
                      text: `Double-click ${bot.fileName} to import into ${bot.platform} (AccessRights.None — no Full Access warning).`,
                    },
                    {
                      '@type': 'HowToStep',
                      position: 3,
                      name: 'Activate Sandbox or VIP License',
                      text: 'Enter ALG-DEMO-TRIAL14 for instant 14-day testing or activate your ECDSA P-256 VIP license key.',
                    },
                  ],
          },
          {
            '@type': 'FAQPage',
            mainEntity: details.faqs.map((f) => ({
              '@type': 'Question',
              name: f.q,
              acceptedAnswer: { '@type': 'Answer', text: f.a },
            })),
          },
        ],
      };
    } else {
      title = `Algo & Bot Product | ${SITE_NAME}`;
      breadcrumbName = 'Algo & Bots';
    }
  } else if (
    basePath === '/algo-bots' ||
    basePath === '/algo-trade' ||
    basePath === '/bots' ||
    basePath === '/category/algo-trade'
  ) {
    title = isVi
      ? 'Chuyên Mục Algo Trade & Bot Trade cTrader — Tải Dùng Thử Google Drive | TAKEPROFIT'
      : 'Algo Trade & Automated Trading Bots (cTrader cBots & Indicators) — Free Trial Downloads | TAKEPROFIT';
    description = isVi
      ? 'Khám phá hệ sinh thái cBot, Indicator vĩ mô lãi suất và công cụ quản trị rủi ro trên cTrader/MT5 kèm link tải dùng thử Google Drive chính thức.'
      : 'Download free trial builds of institutional cTrader cBots, macro rate-spread indicators, and prop-firm risk tools via Google Drive on takeprofit.cloud.';
    breadcrumbName = 'Algo & Bot Trade';
    extraSchema = {
      '@context': 'https://schema.org',
      '@type': 'SoftwareApplication',
      name: 'TAKEPROFIT Algo Trade & cTrader Bot Suite',
      url: canonicalUrl,
      inLanguage: locale,
      applicationCategory: 'FinanceApplication',
      operatingSystem: 'Windows, cTrader Desktop',
      description,
    };
  } else if (basePath === '/admin' || basePath.startsWith('/admin/')) {
    title = `Admin Management Console | ${SITE_NAME}`;
    description = 'TAKEPROFIT Website Administration Console.';
    breadcrumbName = 'Admin Console';
  } else if (
    basePath === '/ctrader-license' ||
    basePath === '/license' ||
    basePath === '/quan-ly-license'
  ) {
    title = isVi
      ? 'Quản Lý Bản Quyền License Key — cTrader Algo & Tool (ECDSA P-256) | TAKEPROFIT'
      : 'cTrader Algo & Tool Cryptographic License Manager (ECDSA P-256) | TAKEPROFIT';
    description = isVi
      ? 'Hệ thống cấp phát, ký số ECDSA P-256, kiểm tra bản quyền trực tuyến & sinh mã C# tích hợp cTrader Automate cho cBot, Indicator & Trading Tool tại takeprofit.cloud.'
      : 'Cryptographic ECDSA P-256 license key issuance, account & broker binding, live edge heartbeat validation API, and C# SDK generator for cTrader cBots and Indicators.';
    breadcrumbName = 'cTrader License Manager';
    extraSchema = {
      '@context': 'https://schema.org',
      '@type': 'SoftwareApplication',
      name: 'TAKEPROFIT cTrader Algo & Tool License Manager',
      url: canonicalUrl,
      inLanguage: locale,
      applicationCategory: 'DeveloperApplication',
      operatingSystem: 'Windows, Web',
      description,
    };
  } else if (
    basePath === '/doi-tac-ib' ||
    basePath === '/ib' ||
    basePath === '/ib-partners' ||
    basePath === '/category/doi-tac-ib'
  ) {
    title = dict.ibTitle;
    description = dict.ibDesc;
    breadcrumbName = TRANSLATIONS[locale].nav.ibPartners;
    extraSchema = {
      '@context': 'https://schema.org',
      '@type': 'Service',
      name: dict.ibTitle,
      url: canonicalUrl,
      inLanguage: locale,
      provider: {
        '@type': 'Organization',
        name: SITE_NAME,
        url: SITE_ORIGIN,
      },
      description,
    };
  } else if (basePath === '/san' || basePath === '/brokers') {
    title = dict.brokersTitle;
    description = dict.brokersDesc;
    breadcrumbName = TRANSLATIONS[locale].nav.brokers;
    extraSchema = {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: title,
      url: canonicalUrl,
      inLanguage: locale,
      description,
      about: {
        '@type': 'Dataset',
        name: 'TAKEPROFIT Independent Forex Broker Ratings Dataset',
        description:
          'Publicly cross-verified Forex broker scoring compiled from Trustpilot and Forex Peace Army (FPA) trader reviews and Tier-1 regulatory registries.',
        url: canonicalUrl,
        dateModified: '2026-12-26',
        creator: { '@type': 'Organization', name: SITE_NAME, url: SITE_ORIGIN },
      },
    };
  } else if (
    basePath === '/privacy' ||
    basePath === '/terms' ||
    basePath === '/affiliate-disclosure' ||
    basePath === '/cookie-policy' ||
    basePath === '/disclaimer' ||
    basePath === '/gdpr'
  ) {
    const legalTitles: Record<string, { en: string; vi: string; descEn: string; descVi: string }> = {
      '/privacy': {
        en: `Privacy Policy | ${SITE_NAME}`,
        vi: `Chính sách Bảo mật (Privacy Policy) | ${SITE_NAME}`,
        descEn: `Privacy Policy for ${SITE_DOMAIN}: how we protect Supabase account data, Google AdSense cookies, and user privacy rights.`,
        descVi: `Chính sách bảo mật tại ${SITE_DOMAIN}: cách bảo vệ dữ liệu tài khoản, cookie Google AdSense và quyền riêng tư người dùng.`,
      },
      '/terms': {
        en: `Terms of Service | ${SITE_NAME}`,
        vi: `Điều khoản Sử dụng (Terms of Service) | ${SITE_NAME}`,
        descEn: `Terms of Service governing educational content, Macro Terminal tools, and cTrader Algo licensing on ${SITE_DOMAIN}.`,
        descVi: `Điều khoản sử dụng nội dung giáo dục, công cụ Macro Terminal và bản quyền phần mềm cTrader Algo trên ${SITE_DOMAIN}.`,
      },
      '/affiliate-disclosure': {
        en: `Affiliate & IB Partner Disclosure | ${SITE_NAME}`,
        vi: `Công bố Liên kết Affiliate & Đối tác IB | ${SITE_NAME}`,
        descEn: `Transparent disclosure of IC Markets & FxPro Affiliate/IB partnerships and editorial independence on ${SITE_DOMAIN}.`,
        descVi: `Công bố minh bạch về liên kết đối tác Affiliate / IB tại IC Markets & FxPro và nguyên tắc độc lập xếp hạng sàn.`,
      },
      '/cookie-policy': {
        en: `Cookie Policy | ${SITE_NAME}`,
        vi: `Chính sách Cookie (Cookie Policy) | ${SITE_NAME}`,
        descEn: `Information on essential cookies, localStorage preferences, and Google AdSense consent controls on ${SITE_DOMAIN}.`,
        descVi: `Thông tin về cookie thiết yếu, tùy chọn trình duyệt và quản lý đồng ý quảng cáo Google AdSense trên ${SITE_DOMAIN}.`,
      },
      '/disclaimer': {
        en: `Risk Disclaimer & Non-Advice Notice | ${SITE_NAME}`,
        vi: `Cảnh báo Rủi ro & Miễn trừ Trách nhiệm | ${SITE_NAME}`,
        descEn: `High-risk Forex & CFD leverage warning, non-investment advice disclaimer, and backtest limitations on ${SITE_DOMAIN}.`,
        descVi: `Cảnh báo rủi ro đòn bẩy Forex/CFD, tuyên bố không phải lời khuyên đầu tư và giới hạn kết quả backtest.`,
      },
      '/gdpr': {
        en: `GDPR Compliance & Data Rights | ${SITE_NAME}`,
        vi: `Tuân thủ GDPR & Quyền Dữ liệu | ${SITE_NAME}`,
        descEn: `EU/UK GDPR data subject rights, account deletion requests, and Data Controller contact for ${SITE_DOMAIN}.`,
        descVi: `Quyền dữ liệu người dùng theo chuẩn GDPR, yêu cầu xóa tài khoản và đầu mối bảo vệ dữ liệu tại ${SITE_DOMAIN}.`,
      },
    };
    const item = legalTitles[basePath];
    title = isVi ? item.vi : item.en;
    description = isVi ? item.descVi : item.descEn;
    breadcrumbName = title.split(' | ')[0];
  } else if (
    basePath === '/khoa-hoc' ||
    basePath === '/course' ||
    basePath === '/khoa-hoc/forex-101'
  ) {
    title = dict.courseTitle;
    description = dict.courseDesc;
    breadcrumbName = 'Forex 101';
    extraSchema = {
      '@context': 'https://schema.org',
      '@type': 'Course',
      name: dict.courseTitle,
      inLanguage: locale,
      description,
      provider: {
        '@type': 'Organization',
        name: SITE_NAME,
        sameAs: SITE_ORIGIN,
      },
    };
  } else if (basePath === '/books' || basePath === '/books') {
    title = dict.booksTitle;
    description = dict.booksDesc;
    breadcrumbName = TRANSLATIONS[locale].nav.books;
  } else if (
    basePath === '/gioi-thieu' ||
    basePath === '/about' ||
    basePath === '/lien-he' ||
    basePath === '/media-kit'
  ) {
    title = isVi
      ? `Về TAKEPROFIT & Nhà Sáng Lập ${SITE_FOUNDER_NAME} | ${SITE_NAME}`
      : `About TAKEPROFIT & Founder ${SITE_FOUNDER_NAME} — Quantitative Forex & Macro Platform`;
    description = isVi
      ? `Câu chuyện ra đời, 6 giá trị cốt lõi và thông tin Nhà sáng lập ${SITE_FOUNDER_NAME} của nền tảng TAKEPROFIT (takeprofit.cloud).`
      : `Meet Founder ${SITE_FOUNDER_NAME} and explore TAKEPROFIT's mission: quantitative Multi-Asset Macro Rate Spread analysis, transparent broker rankings, and cTrader Algo software.`;
    breadcrumbName = TRANSLATIONS[locale].nav.about;
    extraSchema = {
      '@context': 'https://schema.org',
      '@type': 'AboutPage',
      name: title,
      url: canonicalUrl,
      inLanguage: locale,
      mainEntity: {
        '@type': 'Person',
        name: SITE_FOUNDER_NAME,
        jobTitle: 'Founder & Quantitative Architect',
        url: SITE_FOUNDER_FB_URL,
        image: `${SITE_ORIGIN}${SITE_FOUNDER_AVATAR}`,
        worksFor: {
          '@type': 'Organization',
          name: SITE_NAME,
          url: SITE_ORIGIN,
        },
      },
    };
  } else if (basePath === '/blog') {
    title = isVi
      ? `Tất Cả Bài Viết Phân Tích Forex, SMC & Vĩ Mô | ${SITE_NAME}`
      : `Forex Trading Research, Smart Money Concepts & Macro Blog | ${SITE_NAME}`;
    description = isVi
      ? 'Kho lưu trữ 70+ bài nghiên cứu & bài học chuyên sâu về Price Action, SMC, quản trị vốn thi quỹ và đánh giá sàn Forex trên takeprofit.cloud.'
      : 'Explore 33+ research articles & 39 Forex 101 lessons on Price Action, Smart Money Concepts (SMC), prop-firm risk management, macro rate spreads, and regulated broker reviews.';
    breadcrumbName = 'Research Blog';
  } else if (basePath === '/tim-kiem' || basePath === '/search') {
    title = isVi
      ? `Tìm Kiếm Bài Viết, Sàn Forex & Công Cụ Vĩ Mô | ${SITE_NAME}`
      : `Search Forex Guides, Broker Reviews & Macro Tools | ${SITE_NAME}`;
    description = isVi
      ? 'Tra cứu nhanh kiến thức giao dịch Forex, bảng xếp hạng 20 sàn và thuật ngữ tài chính trên TAKEPROFIT.'
      : 'Instant search across 70+ Forex guides & lessons, 20 verified broker profiles, Forex 101 lessons, and quantitative macro tools on takeprofit.cloud.';
    breadcrumbName = TRANSLATIONS[locale].nav.search;
  } else if (basePath.startsWith('/category/')) {
    const catSlug = basePath.replace('/category/', '');
    const brokerAlias = getAllBrokers().find((b) => b.id === catSlug);
    if (brokerAlias) {
      title = isVi
        ? `${brokerAlias.name} (${brokerAlias.overallScore.toFixed(1)}/5.0) — Đánh giá chi tiết | ${SITE_NAME}`
        : `${brokerAlias.name} Review (${brokerAlias.overallScore.toFixed(1)}/5.0) — Regulation, Spreads & Trustpilot Data | ${SITE_NAME}`;
      description = isVi
        ? brokerAlias.summary
        : `Independent ${brokerAlias.name} review (${brokerAlias.overallScore.toFixed(1)}/5.0): regulated by ${brokerAlias.licenses.join(', ')}, spreads from ${brokerAlias.spreadFrom}, max leverage ${brokerAlias.maxLeverage}, and verified trader ratings.`;
      ogType = 'article';
      breadcrumbName = brokerAlias.name;
    } else {
      const enCat = !isVi ? EN_CATEGORY_SEO[catSlug] : undefined;
      const cat = CATEGORIES[catSlug];
      if (enCat) {
        title = enCat.title;
        description = enCat.desc;
        breadcrumbName = enCat.name;
      } else if (cat) {
        title = `${cat.name} | ${SITE_NAME}`;
        description = cat.longDesc;
        breadcrumbName = cat.name;
      }
    }
  } else {
    const slug = basePath.slice(1);
    const broker = getAllBrokers().find(
      (b) => b.slug === slug || `danh-gia-san-${b.id}` === slug || b.id === slug
    );
    if (broker) {
      title = isVi
        ? `${broker.name} (${broker.overallScore.toFixed(1)}/5.0) — Đánh giá từ Trustpilot & FPA | ${SITE_NAME}`
        : `${broker.name} Broker Review (${broker.overallScore.toFixed(1)}/5.0) — Spreads, Regulation & Trustpilot Data | ${SITE_NAME}`;
      description = isVi
        ? `${broker.summary} (${broker.licenses.join(', ')}) — ${SITE_DOMAIN}.`
        : `${broker.name} data-driven review on ${SITE_DOMAIN}: overall score ${broker.overallScore.toFixed(1)}/5.0, regulated under ${broker.licenses.join(', ')}, spreads from ${broker.spreadFrom}, platforms ${broker.platforms.join(', ')}.`;
      ogType = 'article';
      breadcrumbName = broker.name;
      extraSchema = {
        '@context': 'https://schema.org',
        '@type': 'Article',
        headline: title,
        inLanguage: locale,
        description,
        image: SITE_OG_IMAGE,
        datePublished: '2026-10-01',
        dateModified: '2026-12-26',
        mainEntityOfPage: canonicalUrl,
        about: {
          '@type': 'FinancialService',
          name: broker.name,
        },
        author: { '@type': 'Person', name: SITE_FOUNDER_NAME, url: SITE_FOUNDER_FB_URL },
        publisher: {
          '@type': 'Organization',
          name: SITE_NAME,
          url: SITE_ORIGIN,
          logo: { '@type': 'ImageObject', url: SITE_OG_IMAGE },
        },
      };
    } else {
      const article = findMergedArticleBySlug(slug);
      if (article) {
        title = `${article.title} | ${SITE_NAME}`;
        description = article.excerpt;
        ogType = 'article';
        breadcrumbName = article.title;
        englishOnlyContent = true;
        const baseArticleSchema: Record<string, unknown> = {
          '@context': 'https://schema.org',
          '@type': 'Article',
          headline: article.title,
          inLanguage: 'en',
          description: article.excerpt,
          image: SITE_OG_IMAGE,
          datePublished: '2026-10-16',
          dateModified: '2026-12-26',
          mainEntityOfPage: buildCanonicalUrl(`/${article.slug}`),
          author: { '@type': 'Person', name: SITE_FOUNDER_NAME, url: SITE_FOUNDER_FB_URL },
          publisher: {
            '@type': 'Organization',
            name: SITE_NAME,
            url: SITE_ORIGIN,
            logo: { '@type': 'ImageObject', url: SITE_OG_IMAGE },
          },
        };
        extraSchema =
          article.faqs && article.faqs.length > 0
            ? {
                '@context': 'https://schema.org',
                '@graph': [
                  baseArticleSchema,
                  {
                    '@type': 'FAQPage',
                    mainEntity: article.faqs.map((faq) => ({
                      '@type': 'Question',
                      name: faq.q,
                      acceptedAnswer: {
                        '@type': 'Answer',
                        text: faq.a,
                      },
                    })),
                  },
                ],
              }
            : baseArticleSchema;
      } else {
        const flatLessons = FOREX_101_CHAPTERS.flatMap((ch) =>
          ch.lessons.map((l) => ({ chapter: ch, lesson: l }))
        );
        const foundLesson = flatLessons.find((x) => x.lesson.slug === slug);
        if (foundLesson) {
          title = `${foundLesson.lesson.title} — Lesson #${foundLesson.lesson.number} (Forex 101) | ${SITE_NAME}`;
          description = `${foundLesson.lesson.title} — Chapter ${foundLesson.chapter.number}: ${foundLesson.chapter.title} (${SITE_DOMAIN}).`;
          ogType = 'article';
          breadcrumbName = foundLesson.lesson.title;
          englishOnlyContent = true;
        } else if (
          basePath !== '/login' &&
          basePath !== '/signup' &&
          basePath !== '/auth' &&
          basePath !== '/auth/callback'
        ) {
          isNotFound = true;
          title = `404 — Page Not Found | ${SITE_NAME}`;
          description = 'The requested page could not be found on takeprofit.cloud.';
          breadcrumbName = '404 Not Found';
        }
      }
    }
  }

  const finalCanonicalUrl = englishOnlyContent
    ? buildCanonicalUrl(basePath)
    : canonicalUrl;

  return {
    canonicalUrl: finalCanonicalUrl,
    title,
    description,
    ogType,
    breadcrumbName,
    extraSchema,
    isNotFound,
    englishOnlyContent,
  };
}

export const SeoHead: React.FC = () => {
  const location = useLocation();

  useEffect(() => {
    if (
      typeof window !== 'undefined' &&
      window.location.hostname.toLowerCase() === `www.${SITE_DOMAIN}`
    ) {
      const target = `${SITE_ORIGIN}${window.location.pathname}${window.location.search}${window.location.hash}`;
      window.location.replace(target);
      return;
    }

    const { locale, basePath: rawBasePath } = parsePathnameLocale(location.pathname);
    const basePath = normalizeCanonicalBasePath(rawBasePath);
    const activeLocaleMeta =
      SUPPORTED_LOCALES.find((l) => l.code === locale) ?? SUPPORTED_LOCALES[0];
    const seo = resolveMultilingualSeo(locale, basePath);

    const isSearchRoute = basePath === '/search';
    const isPrivateRoute =
      seo.isNotFound ||
      basePath === '/admin' ||
      basePath.startsWith('/admin/') ||
      basePath === '/login' ||
      basePath === '/signup' ||
      basePath === '/auth' ||
      basePath === '/auth/callback';

    document.documentElement.setAttribute(
      'lang',
      seo.englishOnlyContent ? 'en' : activeLocaleMeta.htmlLang
    );
    document.title = seo.title;
    upsertMeta('name', 'description', seo.description);
    upsertMeta(
      'name',
      'robots',
      isPrivateRoute
        ? 'noindex, nofollow'
        : isSearchRoute
        ? 'noindex, follow'
        : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1'
    );
    upsertMeta('name', 'application-name', SITE_NAME);
    upsertMeta('name', 'apple-mobile-web-app-title', SITE_NAME);

    // Self-referencing canonical per Google International SEO spec
    upsertLink('canonical', seo.canonicalUrl);

    // Clean bidirectional hreflang cluster ONLY for genuinely localized EN + VI pages (prevents brand cannibalization)
    document.head
      .querySelectorAll('link[rel="alternate"][hreflang]')
      .forEach((n) => n.remove());
    if (!seo.isNotFound && !isSearchRoute && !isPrivateRoute) {
      if (seo.englishOnlyContent) {
        upsertLink('alternate', buildCanonicalUrl(basePath), 'en');
        upsertLink('alternate', buildCanonicalUrl(basePath), 'x-default');
      } else {
        upsertLink('alternate', buildCanonicalUrl(buildLocalizedPath(basePath, 'en')), 'en');
        upsertLink('alternate', buildCanonicalUrl(buildLocalizedPath(basePath, 'vi')), 'vi-VN');
        upsertLink('alternate', buildCanonicalUrl(buildLocalizedPath(basePath, DEFAULT_LOCALE)), 'x-default');
      }
    }

    // Multilingual Open Graph (en_US primary default)
    upsertMeta('property', 'og:site_name', SITE_NAME);
    upsertMeta('property', 'og:locale', activeLocaleMeta.ogLocale);
    syncAlternateOgLocales(activeLocaleMeta.ogLocale);
    upsertMeta('property', 'og:type', seo.ogType);
    upsertMeta('property', 'og:title', seo.title);
    upsertMeta('property', 'og:description', seo.description);
    upsertMeta('property', 'og:url', seo.canonicalUrl);
    upsertMeta('property', 'og:image', SITE_OG_IMAGE);
    upsertMeta('property', 'og:image:alt', seo.title);

    // Twitter / X Card
    upsertMeta('name', 'twitter:card', 'summary_large_image');
    upsertMeta('name', 'twitter:domain', SITE_DOMAIN);
    upsertMeta('name', 'twitter:url', seo.canonicalUrl);
    upsertMeta('name', 'twitter:title', seo.title);
    upsertMeta('name', 'twitter:description', seo.description);
    upsertMeta('name', 'twitter:image', SITE_OG_IMAGE);

    // Dynamic Breadcrumb + Entity JSON-LD
    const graph: Record<string, unknown>[] = [];
    if (basePath !== '/') {
      const homeUrl = buildCanonicalUrl(buildLocalizedPath('/', locale));
      graph.push({
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: SITE_NAME,
            item: homeUrl,
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: seo.breadcrumbName,
            item: seo.canonicalUrl,
          },
        ],
      });
    }
    if (seo.extraSchema) {
      graph.push(seo.extraSchema);
    }

    let ldNode = document.getElementById('tp-route-jsonld') as HTMLScriptElement | null;
    if (graph.length > 0) {
      if (!ldNode) {
        ldNode = document.createElement('script');
        ldNode.id = 'tp-route-jsonld';
        ldNode.type = 'application/ld+json';
        document.head.appendChild(ldNode);
      }
      ldNode.textContent = JSON.stringify(graph.length === 1 ? graph[0] : graph);
    } else if (ldNode) {
      ldNode.remove();
    }
  }, [location.pathname]);

  return null;
};
