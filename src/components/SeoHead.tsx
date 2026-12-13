import React, { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { CATEGORIES, findArticleBySlug } from '../data/articles';
import { BROKERS } from '../data/brokers';
import { FOREX_101_CHAPTERS } from '../data/course';
import {
  SITE_DESCRIPTION,
  SITE_DOMAIN,
  SITE_NAME,
  SITE_OG_IMAGE,
  SITE_ORIGIN,
  SITE_TAGLINE,
  buildCanonicalUrl,
} from '../config/site';

function upsertMeta(attr: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector(`meta[${attr}="${key}"]`) as HTMLMetaElement | null;
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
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

function resolveRouteSeo(pathname: string) {
  const cleanPath = pathname === '/' ? '/' : pathname.replace(/\/+$/, '');
  const canonicalUrl = buildCanonicalUrl(cleanPath);

  let title = `${SITE_NAME} — ${SITE_TAGLINE}`;
  let description = SITE_DESCRIPTION;
  let ogType: 'website' | 'article' = 'website';
  let breadcrumbName = 'Trang chủ';
  let extraSchema: Record<string, unknown> | null = null;

  if (cleanPath === '/') {
    title = `${SITE_NAME} (takeprofit.cloud) — ${SITE_TAGLINE}`;
    description = SITE_DESCRIPTION;
  } else if (cleanPath === '/macro-terminal' || cleanPath === '/terminal') {
    title = `Multi-Asset Macro & Rate Spread Terminal (2020–2026) | ${SITE_NAME}`;
    description =
      'Trạm phân tích vĩ mô & chênh lệch lãi suất 5 khung H4–Q1 cho GBP/USD, EUR/USD, XAU/USD: Nến OHLC, Fair Value Band, Bollinger Spread, Z-Score & Twelve Data Live.';
    breadcrumbName = 'Macro & Rate Spread Terminal';
    extraSchema = {
      '@context': 'https://schema.org',
      '@type': 'WebApplication',
      name: 'TAKEPROFIT Multi-Asset Macro & Rate Spread Terminal',
      url: `${SITE_ORIGIN}/macro-terminal`,
      applicationCategory: 'FinanceApplication',
      operatingSystem: 'Web',
      description,
    };
  } else if (cleanPath === '/san') {
    title = `Bảng Xếp Hạng 56 Sàn Forex Uy Tín Từ Dữ Liệu Trustpilot & FPA | ${SITE_NAME}`;
    description =
      'Xếp hạng minh bạch 56 sàn giao dịch Forex dựa trên 290.705 đánh giá thật từ Trustpilot & Forex Peace Army, kiểm chứng giấy phép FCA, ASIC, CySEC.';
    breadcrumbName = 'Bảng xếp hạng sàn Forex';
  } else if (cleanPath === '/khoa-hoc' || cleanPath === '/khoa-hoc/forex-101') {
    title = `Khóa Học Forex 101 Miễn Phí Cho Người Mới (9 Chương · 39 Bài) | ${SITE_NAME}`;
    description =
      'Lộ trình tự học giao dịch Forex từ con số 0: Pip, Lot, Quản lý vốn, Phân tích kỹ thuật, Tâm lý giao dịch & bài trắc nghiệm tự chấm điểm.';
    breadcrumbName = 'Khóa học Forex 101';
    extraSchema = {
      '@context': 'https://schema.org',
      '@type': 'Course',
      name: 'Khóa học Forex 101 cho người mới bắt đầu',
      description,
      provider: {
        '@type': 'Organization',
        name: SITE_NAME,
        sameAs: SITE_ORIGIN,
      },
    };
  } else if (cleanPath === '/chuyen-muc/review-sach') {
    title = `Review Sách Tài Chính, Chứng Khoán & Giao Dịch Kinh Điển | ${SITE_NAME}`;
    description =
      'Tuyển tập review sách đầu tư, phân tích kỹ thuật và tâm lý giao dịch đáng đọc nhất cho trader Việt kèm tóm tắt bài học cốt lõi.';
    breadcrumbName = 'Review sách';
  } else if (cleanPath === '/blog') {
    title = `Kho Bài Viết Kiến Thức Forex, Chứng Khoán & Đánh Giá Sàn | ${SITE_NAME}`;
    description =
      'Tổng hợp hơn 700 bài viết thực chiến về Price Action, SMC, Quản trị rủi ro, Vĩ mô lãi suất và đánh giá sàn môi giới.';
    breadcrumbName = 'Blog kiến thức';
  } else if (cleanPath === '/tim-kiem') {
    title = `Tìm Kiếm Kiến Thức, Sàn Forex & Bài Học | ${SITE_NAME}`;
    description =
      'Tra cứu tức thì sàn Forex, thuật ngữ giao dịch, bài học Forex 101 và sách đầu tư trên takeprofit.cloud.';
    breadcrumbName = 'Tìm kiếm';
  } else if (
    cleanPath === '/gioi-thieu' ||
    cleanPath === '/lien-he' ||
    cleanPath === '/media-kit'
  ) {
    title = `Giới Thiệu & Liên Hệ Đội Ngũ ${SITE_NAME} (${SITE_DOMAIN})`;
    description =
      'Về đội ngũ sáng lập TAKEPROFIT — Nền tảng tri thức đầu tư, xếp hạng sàn bằng dữ liệu độc lập và công cụ phân tích vĩ mô cho trader Việt.';
    breadcrumbName = 'Giới thiệu';
  } else if (cleanPath.startsWith('/chuyen-muc/')) {
    const catSlug = cleanPath.replace('/chuyen-muc/', '');
    const brokerAlias = BROKERS.find((b) => b.id === catSlug);
    if (brokerAlias) {
      title = `Đánh giá sàn ${brokerAlias.name} (${brokerAlias.overallScore.toFixed(
        1
      )}/5.0): Giấy phép, Phí & Nạp rút | ${SITE_NAME}`;
      description = brokerAlias.summary;
      ogType = 'article';
      breadcrumbName = `Đánh giá sàn ${brokerAlias.name}`;
    } else {
      const cat = CATEGORIES[catSlug];
      if (cat) {
        title = `${cat.name} — Bài Học & Phân Tích Thực Chiến | ${SITE_NAME}`;
        description = cat.longDesc;
        breadcrumbName = cat.name;
      }
    }
  } else {
    const slug = cleanPath.slice(1);
    const broker = BROKERS.find(
      (b) => b.slug === slug || `danh-gia-san-${b.id}` === slug || b.id === slug
    );
    if (broker) {
      title = `Đánh giá sàn ${broker.name} chi tiết (${broker.overallScore.toFixed(
        1
      )}/5.0): Có uy tín không? | ${SITE_NAME}`;
      description = `${broker.summary} Kiểm chứng giấy phép ${broker.licenses.join(
        ', '
      )}, điểm Trustpilot & FPA trên ${SITE_DOMAIN}.`;
      ogType = 'article';
      breadcrumbName = `Sàn ${broker.name}`;
      extraSchema = {
        '@context': 'https://schema.org',
        '@type': 'Article',
        headline: title,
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
          title = `${foundLesson.lesson.title} — Bài ${foundLesson.lesson.number} (Forex 101) | ${SITE_NAME}`;
          description = `Bài học số ${foundLesson.lesson.number} thuộc Chương ${foundLesson.chapter.number} (${foundLesson.chapter.title}) trên ${SITE_DOMAIN}.`;
          ogType = 'article';
          breadcrumbName = foundLesson.lesson.title;
        }
      }
    }
  }

  return {
    cleanPath,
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
    // Redirect www.takeprofit.cloud -> https://takeprofit.cloud cleanly to consolidate canonical authority
    if (
      typeof window !== 'undefined' &&
      window.location.hostname.toLowerCase() === `www.${SITE_DOMAIN}`
    ) {
      const target = `${SITE_ORIGIN}${window.location.pathname}${window.location.search}${window.location.hash}`;
      window.location.replace(target);
      return;
    }

    const seo = resolveRouteSeo(location.pathname);

    document.title = seo.title;
    upsertMeta('name', 'description', seo.description);
    upsertMeta('name', 'application-name', SITE_NAME);
    upsertMeta('name', 'apple-mobile-web-app-title', SITE_NAME);

    // Canonical & hreflang tags pointing strictly to https://takeprofit.cloud
    upsertLink('canonical', seo.canonicalUrl);
    upsertLink('alternate', seo.canonicalUrl, 'vi-VN');
    upsertLink('alternate', seo.canonicalUrl, 'x-default');

    // Open Graph
    upsertMeta('property', 'og:site_name', SITE_NAME);
    upsertMeta('property', 'og:locale', 'vi_VN');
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

    // Dynamic Route Breadcrumb + Entity JSON-LD
    const graph: Record<string, unknown>[] = [];
    if (seo.cleanPath !== '/') {
      graph.push({
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: 'Trang chủ',
            item: `${SITE_ORIGIN}/`,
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
