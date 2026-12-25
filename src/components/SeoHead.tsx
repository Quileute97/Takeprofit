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
import { findMergedArticleBySlug, getAllAlgoBots, getAllBrokers } from '../data/cmsStore';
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
  'kien-thuc-forex': {
    name: 'Forex Trading Academy',
    title: 'Forex Trading Academy — Price Action, SMC & Risk Management | TAKEPROFIT',
    desc: 'In-depth Forex trading tutorials covering candlestick patterns, Smart Money Concepts (BOS/CHoCH), liquidity sweeps, backtesting, and position sizing.',
  },
  'kien-thuc-chung-khoan': {
    name: 'Equities & Stock Investing',
    title: 'Stock Market & Equity Valuation Guides (P/E, ROE, Macro) | TAKEPROFIT',
    desc: 'Fundamental equity analysis, financial statement valuation, market cycles, and portfolio construction guides for long-term investors.',
  },
  'huong-dan-mo-tai-khoan-forex': {
    name: 'Broker Account Setup & KYC Guides',
    title: 'How to Open & Verify Regulated Forex Trading Accounts | TAKEPROFIT',
    desc: 'Step-by-step account registration, KYC verification, deposit, and fast withdrawal guides for Tier-1 regulated Forex brokers.',
  },
  'danh-gia-chi-tiet-cac-san-forex': {
    name: 'In-Depth Forex Broker Reviews',
    title: 'Verified Forex Broker Reviews — Regulation, Spreads & Fees | TAKEPROFIT',
    desc: 'Independent data-backed broker reviews cross-verified against FCA, ASIC, CySEC licenses, raw ECN spreads, and 290,000+ Trustpilot & FPA trader ratings.',
  },
  'ngoi-den-huyen-thoai': {
    name: 'Wall Street & Macro Legends',
    title: 'Legendary Traders & Macro Hedge Fund Profiles | TAKEPROFIT',
    desc: 'Trading philosophies, risk frameworks, and timeless lessons from the greatest macro and quantitative traders in financial history.',
  },
  'bai-viet': {
    name: 'Trading Psychology & Market Insights',
    title: 'Trading Psychology, Prop-Firm Risk & Execution Insights | TAKEPROFIT',
    desc: 'Real-world trading psychology, prop-firm drawdown management, algorithmic trading discipline, and institutional execution notes.',
  },
  'tong-hop-khuyen-mai-forex': {
    name: 'Broker Rebates & Promotions',
    title: 'Official Forex Broker Promotions, Cashback & Rebates | TAKEPROFIT',
    desc: 'Verified trading fee rebates, deposit programs, and partner incentives from regulated global Forex brokers.',
  },
  'khoa-hoc-forex-cho-nguoi-moi-bat-dau': {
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
  '/chuyen-muc/review-sach': '/books',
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

  if (basePath === '/') {
    title = dict.homeTitle;
    description = dict.homeDesc;
  } else if (basePath === '/macro-terminal' || basePath === '/terminal') {
    title = dict.macroTitle;
    description = dict.macroDesc;
    breadcrumbName = 'Macro & Rate Spread Terminal';
    extraSchema = {
      '@context': 'https://schema.org',
      '@type': 'WebApplication',
      name: 'TAKEPROFIT Multi-Asset Macro & Rate Spread Terminal',
      url: canonicalUrl,
      inLanguage: locale,
      applicationCategory: 'FinanceApplication',
      operatingSystem: 'Web',
      description,
    };
  } else if (
    basePath.startsWith('/algo-bots/') ||
    basePath.startsWith('/bots/') ||
    basePath.startsWith('/algo-trade/')
  ) {
    const botSlug = basePath.split('/').pop() || '';
    const bot = getAllAlgoBots().find((b) => b.slug === botSlug || b.id === botSlug);
    if (bot) {
      title = `${bot.name} (${bot.platform} ${bot.version}) — Free ${bot.trialDays}D Trial | ${SITE_NAME}`;
      description = `${bot.tagline} ${bot.description}`.slice(0, 165);
      ogType = 'article';
      breadcrumbName = bot.name;
      extraSchema = {
        '@context': 'https://schema.org',
        '@type': 'SoftwareApplication',
        name: bot.name,
        softwareVersion: bot.version,
        applicationCategory: 'FinanceApplication',
        operatingSystem: bot.platform,
        url: canonicalUrl,
        inLanguage: locale,
        description: bot.description,
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'USD',
          availability: 'https://schema.org/InStock',
        },
      };
    } else {
      title = `Algo & Bot Product | ${SITE_NAME}`;
      breadcrumbName = 'Algo & Bots';
    }
  } else if (
    basePath === '/algo-bots' ||
    basePath === '/algo-trade' ||
    basePath === '/bots' ||
    basePath === '/chuyen-muc/algo-trade'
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
    basePath === '/chuyen-muc/doi-tac-ib'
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
  } else if (basePath === '/chuyen-muc/review-sach' || basePath === '/books') {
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
      ? 'Kho lưu trữ 704 bài nghiên cứu chuyên sâu về Price Action, SMC, quản trị vốn thi quỹ và đánh giá sàn Forex trên takeprofit.cloud.'
      : 'Explore 704+ research articles on Price Action, Smart Money Concepts (SMC), prop-firm risk management, macro rate spreads, and regulated broker reviews.';
    breadcrumbName = 'Research Blog';
  } else if (basePath === '/tim-kiem' || basePath === '/search') {
    title = isVi
      ? `Tìm Kiếm Bài Viết, Sàn Forex & Công Cụ Vĩ Mô | ${SITE_NAME}`
      : `Search 700+ Forex Guides, Broker Reviews & Macro Tools | ${SITE_NAME}`;
    description = isVi
      ? 'Tra cứu nhanh kiến thức giao dịch Forex, bảng xếp hạng 56 sàn và thuật ngữ tài chính trên TAKEPROFIT.'
      : 'Instant search across 704 Forex tutorials, 56 verified broker profiles, Forex 101 lessons, and quantitative macro tools on takeprofit.cloud.';
    breadcrumbName = TRANSLATIONS[locale].nav.search;
  } else if (basePath.startsWith('/chuyen-muc/')) {
    const catSlug = basePath.replace('/chuyen-muc/', '');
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
        : `${broker.name} Broker Review (${broker.overallScore.toFixed(1)}/5.0) — Spreads, Regulation & Trustpilot Score | ${SITE_NAME}`;
      description = isVi
        ? `${broker.summary} (${broker.licenses.join(', ')}) — ${SITE_DOMAIN}.`
        : `${broker.name} data-driven review on ${SITE_DOMAIN}: overall score ${broker.overallScore.toFixed(1)}/5.0, regulated under ${broker.licenses.join(', ')}, spreads from ${broker.spreadFrom}, platforms ${broker.platforms.join(', ')}.`;
      ogType = 'article';
      breadcrumbName = broker.name;
      extraSchema = {
        '@context': 'https://schema.org',
        '@type': 'Review',
        name: title,
        inLanguage: locale,
        reviewBody: description,
        mainEntityOfPage: canonicalUrl,
        itemReviewed: {
          '@type': 'FinancialService',
          name: broker.name,
          aggregateRating: {
            '@type': 'AggregateRating',
            ratingValue: broker.overallScore.toFixed(1),
            bestRating: '5',
            worstRating: '1',
            ratingCount: Math.max(10, (broker.tpReviews || 0) + (broker.fpaReviews || 0) || 120),
          },
        },
        author: { '@type': 'Person', name: SITE_FOUNDER_NAME, url: SITE_FOUNDER_FB_URL },
        publisher: { '@type': 'Organization', name: SITE_NAME, url: SITE_ORIGIN },
      };
    } else {
      const article = findMergedArticleBySlug(slug);
      if (article) {
        title = `${article.title} | ${SITE_NAME}`;
        description = article.excerpt;
        ogType = 'article';
        breadcrumbName = article.title;
        extraSchema = {
          '@context': 'https://schema.org',
          '@type': 'Article',
          headline: article.title,
          inLanguage: locale,
          description: article.excerpt,
          mainEntityOfPage: canonicalUrl,
          author: { '@type': 'Person', name: SITE_FOUNDER_NAME, url: SITE_FOUNDER_FB_URL },
          publisher: { '@type': 'Organization', name: SITE_NAME, url: SITE_ORIGIN },
        };
        if (article.faqs && article.faqs.length > 0) {
          extraSchema = {
            '@context': 'https://schema.org',
            '@graph': [
              extraSchema,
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
          };
        }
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
        }
      }
    }
  }

  return {
    canonicalUrl,
    title,
    description,
    ogType,
    breadcrumbName,
    extraSchema,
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

    const isPrivateRoute =
      basePath === '/admin' ||
      basePath.startsWith('/admin/') ||
      basePath === '/login' ||
      basePath === '/signup' ||
      basePath === '/auth' ||
      basePath === '/auth/callback';

    document.documentElement.setAttribute('lang', activeLocaleMeta.htmlLang);
    document.title = seo.title;
    upsertMeta('name', 'description', seo.description);
    upsertMeta(
      'name',
      'robots',
      isPrivateRoute
        ? 'noindex, nofollow'
        : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1'
    );
    upsertMeta('name', 'application-name', SITE_NAME);
    upsertMeta('name', 'apple-mobile-web-app-title', SITE_NAME);

    // Self-referencing canonical per Google International SEO spec
    upsertLink('canonical', seo.canonicalUrl);

    // Full bidirectional hreflang cluster across all 6 languages + English x-default
    SUPPORTED_LOCALES.forEach((loc) => {
      const altUrl = buildCanonicalUrl(buildLocalizedPath(basePath, loc.code));
      upsertLink('alternate', altUrl, loc.hreflang);
    });
    upsertLink(
      'alternate',
      buildCanonicalUrl(buildLocalizedPath(basePath, DEFAULT_LOCALE)),
      'x-default'
    );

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
