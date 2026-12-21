import React, { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import {
  SITE_DOMAIN,
  SITE_NAME,
  SITE_OG_IMAGE,
  SITE_ORIGIN,
  buildCanonicalUrl,
} from '../config/site';
import { CATEGORIES, findArticleBySlug } from '../data/articles';
import { BROKERS } from '../data/brokers';
import { FOREX_101_CHAPTERS } from '../data/course';
import {
  SUPPORTED_LOCALES,
  TRANSLATIONS,
  buildLocalizedPath,
  parsePathnameLocale,
  type LocaleCode,
} from '../i18n/translations';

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

function resolveMultilingualSeo(locale: LocaleCode, basePath: string) {
  const dict = TRANSLATIONS[locale].seo;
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
    basePath === '/ctrader-license' ||
    basePath === '/license' ||
    basePath === '/quan-ly-license'
  ) {
    title =
      locale === 'vi'
        ? 'Quản Lý Bản Quyền License Key — cTrader Algo & Tool (ECDSA P-256) | TAKEPROFIT'
        : 'cTrader Algo & Tool Cryptographic License Manager (ECDSA P-256) | TAKEPROFIT';
    description =
      locale === 'vi'
        ? 'Hệ thống cấp phát, ký số ECDSA P-256, kiểm tra bản quyền trực tuyến & sinh mã C# tích hợp cTrader Automate cho cBot, Indicator & Trading Tool tại takeprofit.cloud.'
        : 'Cryptographic ECDSA P-256 license key issuance, account/broker binding, live heartbeat validation API & C# SDK generator for cTrader cBots and Indicators.';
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
  } else if (basePath === '/san') {
    title = dict.brokersTitle;
    description = dict.brokersDesc;
    breadcrumbName = TRANSLATIONS[locale].nav.brokers;
  } else if (basePath === '/khoa-hoc' || basePath === '/khoa-hoc/forex-101') {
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
  } else if (basePath === '/chuyen-muc/review-sach') {
    title = dict.booksTitle;
    description = dict.booksDesc;
    breadcrumbName = TRANSLATIONS[locale].nav.books;
  } else if (basePath.startsWith('/chuyen-muc/')) {
    const catSlug = basePath.replace('/chuyen-muc/', '');
    const brokerAlias = BROKERS.find((b) => b.id === catSlug);
    if (brokerAlias) {
      title = `${brokerAlias.name} (${brokerAlias.overallScore.toFixed(1)}/5.0) — ${
        TRANSLATIONS[locale].brokersPage.reviewBtn
      } | ${SITE_NAME}`;
      description = brokerAlias.summary;
      ogType = 'article';
      breadcrumbName = brokerAlias.name;
    } else {
      const cat = CATEGORIES[catSlug];
      if (cat) {
        title = `${cat.name} | ${SITE_NAME}`;
        description = cat.longDesc;
        breadcrumbName = cat.name;
      }
    }
  } else {
    const slug = basePath.slice(1);
    const broker = BROKERS.find(
      (b) => b.slug === slug || `danh-gia-san-${b.id}` === slug || b.id === slug
    );
    if (broker) {
      title = `${broker.name} (${broker.overallScore.toFixed(1)}/5.0) — Trustpilot & FPA ${
        TRANSLATIONS[locale].brokersPage.reviewBtn
      } | ${SITE_NAME}`;
      description = `${broker.summary} (${broker.licenses.join(', ')}) — ${SITE_DOMAIN}.`;
      ogType = 'article';
      breadcrumbName = broker.name;
      extraSchema = {
        '@context': 'https://schema.org',
        '@type': 'Article',
        headline: title,
        inLanguage: locale,
        description,
        mainEntityOfPage: canonicalUrl,
        author: { '@type': 'Organization', name: SITE_NAME, url: SITE_ORIGIN },
        publisher: { '@type': 'Organization', name: SITE_NAME, url: SITE_ORIGIN },
      };
    } else {
      const article = findArticleBySlug(slug);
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
          author: { '@type': 'Organization', name: article.author, url: SITE_ORIGIN },
          publisher: { '@type': 'Organization', name: SITE_NAME, url: SITE_ORIGIN },
        };
      } else {
        const flatLessons = FOREX_101_CHAPTERS.flatMap((ch) =>
          ch.lessons.map((l) => ({ chapter: ch, lesson: l }))
        );
        const foundLesson = flatLessons.find((x) => x.lesson.slug === slug);
        if (foundLesson) {
          title = `${foundLesson.lesson.title} — #${foundLesson.lesson.number} (Forex 101) | ${SITE_NAME}`;
          description = `${foundLesson.lesson.title} — ${foundLesson.chapter.title} (${SITE_DOMAIN}).`;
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

    const { locale, basePath } = parsePathnameLocale(location.pathname);
    const activeLocaleMeta =
      SUPPORTED_LOCALES.find((l) => l.code === locale) ?? SUPPORTED_LOCALES[0];
    const seo = resolveMultilingualSeo(locale, basePath);

    document.documentElement.setAttribute('lang', activeLocaleMeta.htmlLang);
    document.title = seo.title;
    upsertMeta('name', 'description', seo.description);
    upsertMeta('name', 'application-name', SITE_NAME);
    upsertMeta('name', 'apple-mobile-web-app-title', SITE_NAME);

    // Self-referencing canonical per Google International SEO spec
    upsertLink('canonical', seo.canonicalUrl);

    // Full bidirectional hreflang cluster across all 6 languages + x-default
    SUPPORTED_LOCALES.forEach((loc) => {
      const altUrl = buildCanonicalUrl(buildLocalizedPath(basePath, loc.code));
      upsertLink('alternate', altUrl, loc.hreflang);
    });
    upsertLink('alternate', buildCanonicalUrl(buildLocalizedPath(basePath, 'vi')), 'x-default');

    // Multilingual Open Graph
    upsertMeta('property', 'og:site_name', SITE_NAME);
    upsertMeta('property', 'og:locale', activeLocaleMeta.ogLocale);
    syncAlternateOgLocales(activeLocaleMeta.ogLocale);
    upsertMeta('property', 'og:type', seo.ogType);
    upsertMeta('property', 'og:title', seo.title);
    upsertMeta('property', 'og:description', seo.description);
    upsertMeta('property', 'og:url', seo.canonicalUrl);
    upsertMeta('property', 'og:image', SITE_OG_IMAGE);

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
