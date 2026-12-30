import {
  KNOWN_BOT_SLUGS,
  KNOWN_CATEGORY_SLUGS,
  KNOWN_CONTENT_SLUGS,
  KNOWN_ENGLISH_ONLY_SLUGS,
} from './known-routes';
import { CATEGORY_SLUG_REDIRECTS, CONTENT_SLUG_REDIRECTS } from './slug-redirects';

export interface WorkerEnv {
  ASSETS: {
    fetch(request: Request): Promise<Response>;
  };
  LICENSE_PUBLIC_KEY?: string;
  FOREX_NEWS_API_TOKEN?: string;
}

interface SignedLicensePayload {
  v: 1;
  id: string;
  pid: string; // Product ID or '*'
  acc: string; // Comma-separated cTrader account numbers or '*'
  brk: string; // Allowed broker substring or '*'
  env: 'live' | 'demo' | 'both';
  plan: string;
  cust?: string;
  maxDev?: number;
  iat: number; // epoch seconds
  exp: number; // epoch seconds (0 = lifetime)
}

interface ValidateRequestBody {
  product_id?: string;
  license_key?: string;
  account_number?: string;
  broker?: string;
  environment?: string;
  instance_id?: string;
  hwid?: string;
  app_version?: string;
  public_key?: string;
  revoked_ids?: string[];
}

const CORS_HEADERS: Record<string, string> = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-TP-Public-Key, X-Forex-News-Token',
  'Cache-Control': 'no-store',
};

function jsonResponse(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      ...CORS_HEADERS,
    },
  });
}

function base64UrlToUint8Array(b64url: string): Uint8Array {
  const padded = b64url.replace(/-/g, '+').replace(/_/g, '/');
  const padLen = (4 - (padded.length % 4)) % 4;
  const std = padded + '='.repeat(padLen);
  const bin = atob(std);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) {
    bytes[i] = bin.charCodeAt(i);
  }
  return bytes;
}

async function sha256Hex(input: string): Promise<string> {
  const data = new TextEncoder().encode(input);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

async function verifyEcdsaToken(
  token: string,
  spkiBase64Url: string
): Promise<{ ok: true; payload: SignedLicensePayload } | { ok: false; reason: string }> {
  const parts = token.trim().split('.');
  if (parts.length !== 3 || parts[0] !== 'TPLK1') {
    return { ok: false, reason: 'BAD_TOKEN_FORMAT' };
  }

  try {
    const spkiBytes = base64UrlToUint8Array(spkiBase64Url.trim());
    const pubKey = await crypto.subtle.importKey(
      'spki',
      spkiBytes.buffer as ArrayBuffer,
      { name: 'ECDSA', namedCurve: 'P-256' },
      false,
      ['verify']
    );

    const signedData = new TextEncoder().encode(`${parts[0]}.${parts[1]}`);
    const sigBytes = base64UrlToUint8Array(parts[2]);

    const verified = await crypto.subtle.verify(
      { name: 'ECDSA', hash: 'SHA-256' },
      pubKey,
      sigBytes.buffer as ArrayBuffer,
      signedData
    );

    if (!verified) {
      return { ok: false, reason: 'SIGNATURE_MISMATCH' };
    }

    const jsonStr = new TextDecoder().decode(base64UrlToUint8Array(parts[1]));
    const payload = JSON.parse(jsonStr) as SignedLicensePayload;
    if (!payload || payload.v !== 1 || !payload.id || !payload.pid) {
      return { ok: false, reason: 'INVALID_PAYLOAD' };
    }

    return { ok: true, payload };
  } catch {
    return { ok: false, reason: 'CRYPTO_VERIFY_ERROR' };
  }
}

const OFFICIAL_BROKER_REDIRECTS: Record<string, string> = {
  '/go/ctrader': 'https://ctraderltd.pxf.io/VOqBqa',
  '/go/icmarkets': 'https://ic.com/?camp=84126',
  '/go/icmarkets-trader': 'https://ic.com/?camp=84126',
  '/go/icmarkets-ib': 'https://www.icmarkets-vno.com/vn/open-trading-account/live?camp=84126',
  '/go/fxpro': 'https://direct.promo.investments/vi/partner/256f5243B',
  '/go/fxpro-trader': 'https://direct.promo.investments/vi/partner/256f5243B',
  '/go/fxpro-ib': 'https://direct.promo.investments/vi/register/sub-ib/256f5243B?platform=web',
};

const NON_DEFAULT_LOCALE_PREFIXES = new Set(['vi']);
const RETIRED_LOCALE_PREFIXES = new Set(['en', 'zh', 'ja', 'ko', 'th']);

/** Maps legacy Vietnamese & duplicate legal slugs to clean international canonical slugs (single-hop 301) */
const CANONICAL_SLUG_MAP: Record<string, string> = {
  '/gioi-thieu': '/about',
  '/tim-kiem': '/search',
  '/san': '/brokers',
  '/doi-tac-ib': '/ib-partners',
  '/khoa-hoc': '/course',
  '/khoa-hoc/forex-101': '/course',
  '/chuyen-muc/review-sach': '/books',
  '/privacy-policy': '/privacy',
  '/privacy-policy.html': '/privacy',
  '/terms-of-service': '/terms',
  '/terms.html': '/terms',
  '/cookie-policy.html': '/cookie-policy',
  '/cookies': '/cookie-policy',
  '/disclaimer.html': '/disclaimer',
  '/risk-disclaimer': '/disclaimer',
  '/affiliate-disclosure.html': '/affiliate-disclosure',
  '/disclosure': '/affiliate-disclosure',
  '/gdpr.html': '/gdpr',
};

function resolveCanonicalSeoRedirect(url: URL, request: Request): string | null {
  const hostLower = url.hostname.toLowerCase();
  const isProdHost = hostLower === 'takeprofit.cloud' || hostLower === 'www.takeprofit.cloud';
  const isWww = hostLower === 'www.takeprofit.cloud';
  const forwardedProto = (request.headers.get('x-forwarded-proto') || '').toLowerCase();
  const isInsecureHttp = isProdHost && (url.protocol === 'http:' || forwardedProto === 'http');

  const rawPath = url.pathname;
  const trimmedPath = rawPath.length > 1 ? rawPath.replace(/\/+$/, '') : rawPath;

  let localePrefix = '';
  let restPath = trimmedPath;
  let changed = isWww || isInsecureHttp;

  // 1. Canonicalize legacy /en/* and retired thin locales (/zh, /ja, /ko, /th) -> root English URLs (single-hop 301)
  const segMatch = restPath.match(/^\/([a-z]{2})(\/.*|$)/i);
  if (segMatch) {
    const code = segMatch[1].toLowerCase();
    if (RETIRED_LOCALE_PREFIXES.has(code)) {
      restPath = segMatch[2] || '/';
      changed = true;
    } else if (NON_DEFAULT_LOCALE_PREFIXES.has(code)) {
      localePrefix = `/${code}`;
      restPath = segMatch[2] || '/';
    }
  }

  // 2. Canonicalize legacy Vietnamese & duplicate legal slugs
  const lowerRest = restPath.toLowerCase();
  if (CANONICAL_SLUG_MAP[lowerRest]) {
    restPath = CANONICAL_SLUG_MAP[lowerRest];
    changed = true;
  } else if (lowerRest === '/chuyen-muc/algo-trade') {
    restPath = '/algo-bots';
    changed = true;
  } else if (lowerRest === '/chuyen-muc/doi-tac-ib') {
    restPath = '/ib-partners';
    changed = true;
  } else if (lowerRest.startsWith('/chuyen-muc/')) {
    const oldCat = lowerRest.slice('/chuyen-muc/'.length);
    const mappedCat = CATEGORY_SLUG_REDIRECTS[oldCat] || oldCat;
    restPath = `/category/${mappedCat}`;
    changed = true;
  } else if (lowerRest.startsWith('/category/')) {
    const cat = lowerRest.slice('/category/'.length);
    if (CATEGORY_SLUG_REDIRECTS[cat]) {
      restPath = `/category/${CATEGORY_SLUG_REDIRECTS[cat]}`;
      changed = true;
    }
  } else if (lowerRest.startsWith('/') && !lowerRest.slice(1).includes('/')) {
    const slugOnly = lowerRest.slice(1);
    if (CONTENT_SLUG_REDIRECTS[slugOnly]) {
      restPath = `/${CONTENT_SLUG_REDIRECTS[slugOnly]}`;
      changed = true;
    }
  }

  // 3. Canonicalize localized prefixes on English-only articles/lessons -> root English URL (prevents lang=vi on English content)
  if (localePrefix && restPath.startsWith('/')) {
    const slugOnly = restPath.slice(1).toLowerCase();
    if (!slugOnly.includes('/') && KNOWN_ENGLISH_ONLY_SLUGS.has(slugOnly)) {
      localePrefix = '';
      changed = true;
    }
  }

  if (!changed) return null;

  const finalPath = localePrefix
    ? restPath === '/'
      ? localePrefix
      : `${localePrefix}${restPath}`
    : restPath;
  const targetOrigin = isProdHost ? 'https://takeprofit.cloud' : url.origin;
  return `${targetOrigin}${finalPath}${url.search}`;
}

const UNIVERSAL_PRODUCT_CODE = 'TAKEPROFIT_CODE';

const DEFAULT_CATALOG = [
  {
    id: UNIVERSAL_PRODUCT_CODE,
    name: 'TAKEPROFIT Universal Bot Suite (All MT5 EAs & cTrader Algos)',
    category: 'Universal License',
    version: '2.0.0',
    platform: 'MetaTrader 5 (.ex5) & cTrader (.NET 6)',
  },
  {
    id: 'CROSSPAIR_MEAN_REVERSION',
    name: 'CrossPair MeanReversion',
    category: 'cBot',
    version: '1.0.0',
    platform: 'cTrader 4.x / 5.x (.NET 6)',
  },
  {
    id: 'MACRO_SPREAD_OVERLAY',
    name: 'Multi-Asset Macro & Rate Spread Overlay',
    category: 'Indicator',
    version: '2.4.0',
    platform: 'cTrader 4.x / 5.x (.NET 6)',
  },
  {
    id: 'GBPUSD_ALCHEMIST',
    name: 'GBP/USD Yield Spread Swing Alchemist',
    category: 'cBot',
    version: '3.1.2',
    platform: 'cTrader 4.x / 5.x (.NET 6)',
  },
  {
    id: 'XAUUSD_TIPS_SNIPER',
    name: 'XAU/USD Real-Yield & Session Sniper',
    category: 'cBot',
    version: '2.8.0',
    platform: 'cTrader 4.x / 5.x (.NET 6)',
  },
  {
    id: 'PROP_RISK_GUARD',
    name: 'Prop-Firm Daily Drawdown & Equity Guard',
    category: 'Tool / cBot',
    version: '1.9.5',
    platform: 'cTrader 4.x / 5.x (.NET 6)',
  },
];

async function evaluateLicenseValidation(
  body: ValidateRequestBody,
  env: WorkerEnv,
  headerPubKey: string | null
): Promise<{ statusHttp: number; payload: Record<string, unknown> }> {
  const now = new Date();
  const nowSec = Math.floor(now.getTime() / 1000);
  const licenseKey = (body.license_key || '').trim();
  const productId = (body.product_id || '').trim();
  const accountNumber = (body.account_number || '').trim();
  const broker = (body.broker || 'Unknown Broker').trim();
  const environment = (body.environment || 'live').trim().toLowerCase();

  if (!licenseKey || !productId || !accountNumber) {
    return {
      statusHttp: 400,
      payload: {
        valid: false,
        status: 'invalid',
        code: 'MISSING_FIELDS',
        message: 'Thiếu thông tin bắt buộc: license_key, product_id hoặc account_number.',
        server_time: now.toISOString(),
      },
    };
  }

  // Case 1: Cryptographically Signed ECDSA P-256 License Token (TPLK1.<payload>.<sig>)
  if (licenseKey.startsWith('TPLK1.')) {
    const effectivePubKey = (env.LICENSE_PUBLIC_KEY || headerPubKey || body.public_key || '').trim();
    if (!effectivePubKey) {
      return {
        statusHttp: 403,
        payload: {
          valid: false,
          status: 'invalid',
          code: 'MISSING_PUBLIC_KEY',
          message: 'Thiếu khóa công khai xác thực chữ ký số ECDSA P-256 (public_key).',
          server_time: now.toISOString(),
        },
      };
    }

    const verified = await verifyEcdsaToken(licenseKey, effectivePubKey);
    if (!verified.ok) {
      return {
        statusHttp: 403,
        payload: {
          valid: false,
          status: 'invalid',
          code: verified.reason,
          message: 'Chữ ký số ECDSA P-256 của License Key không hợp lệ hoặc đã bị can thiệp.',
          server_time: now.toISOString(),
        },
      };
    }

    const lic = verified.payload;

    // Optional revocation list check
    if (Array.isArray(body.revoked_ids) && body.revoked_ids.includes(lic.id)) {
      return {
        statusHttp: 403,
        payload: {
          valid: false,
          status: 'revoked',
          code: 'LICENSE_REVOKED',
          license_id: lic.id,
          message: 'Bản quyền này đã bị thu hồi trên hệ thống quản trị TAKEPROFIT.',
          server_time: now.toISOString(),
        },
      };
    }

    // 1. Check Product ID (TAKEPROFIT_CODE is the universal master product code for all bots)
    const licPidUpper = lic.pid.trim().toUpperCase();
    const reqPidUpper = productId.trim().toUpperCase();
    const productMatched =
      licPidUpper === '*' ||
      licPidUpper === UNIVERSAL_PRODUCT_CODE ||
      licPidUpper === reqPidUpper;

    if (!productMatched) {
      return {
        statusHttp: 403,
        payload: {
          valid: false,
          status: 'invalid',
          code: 'PRODUCT_MISMATCH',
          license_id: lic.id,
          expected_product: lic.pid,
          universal_product_code: UNIVERSAL_PRODUCT_CODE,
          message: `License Key này chỉ cấp cho sản phẩm "${lic.pid}", không khớp với "${productId}" (Mã chung: ${UNIVERSAL_PRODUCT_CODE}).`,
          server_time: now.toISOString(),
        },
      };
    }

    // 2. Check cTrader Account Binding
    if (lic.acc !== '*') {
      const allowedAccounts = lic.acc
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      if (!allowedAccounts.includes(accountNumber)) {
        return {
          statusHttp: 403,
          payload: {
            valid: false,
            status: 'invalid',
            code: 'ACCOUNT_MISMATCH',
            license_id: lic.id,
            message: `Số tài khoản cTrader "${accountNumber}" chưa được liên kết với License Key này.`,
            server_time: now.toISOString(),
          },
        };
      }
    }

    // 3. Check Broker Constraint (e.g. IC Markets / FxPro IB Exclusive)
    if (lic.brk && lic.brk !== '*') {
      const normExpected = lic.brk.toLowerCase().replace(/\s+/g, '');
      const normActual = broker.toLowerCase().replace(/\s+/g, '');
      if (!normActual.includes(normExpected)) {
        return {
          statusHttp: 403,
          payload: {
            valid: false,
            status: 'invalid',
            code: 'BROKER_RESTRICTED',
            license_id: lic.id,
            required_broker: lic.brk,
            message: `License Key này chỉ dành riêng cho tài khoản giao dịch tại sàn "${lic.brk}".`,
            server_time: now.toISOString(),
          },
        };
      }
    }

    // 4. Check Environment (live / demo / both)
    if (lic.env !== 'both' && lic.env !== environment) {
      return {
        statusHttp: 403,
        payload: {
          valid: false,
          status: 'invalid',
          code: 'ENVIRONMENT_RESTRICTED',
          license_id: lic.id,
          required_environment: lic.env,
          message: `License Key này chỉ cho phép chạy trên tài khoản "${lic.env.toUpperCase()}".`,
          server_time: now.toISOString(),
        },
      };
    }

    // 5. Check Expiry against tamper-proof Cloudflare Edge clock
    if (lic.exp > 0 && nowSec > lic.exp) {
      const expIso = new Date(lic.exp * 1000).toISOString();
      return {
        statusHttp: 403,
        payload: {
          valid: false,
          status: 'expired',
          code: 'LICENSE_EXPIRED',
          license_id: lic.id,
          expires_at: expIso,
          trading_safety_action: 'BLOCK_NEW_ORDERS_KEEP_OPEN_POSITIONS',
          message:
            'Bản quyền đã hết hạn. Theo quy tắc an toàn cTrader: Dừng mở lệnh mới nhưng vẫn bảo vệ SL/TP các vị thế đang mở.',
          server_time: now.toISOString(),
        },
      };
    }

    const expiresAtIso =
      lic.exp === 0
        ? new Date(now.getTime() + 3650 * 86400 * 1000).toISOString()
        : new Date(lic.exp * 1000).toISOString();
    const remainingDays =
      lic.exp === 0 ? 3650 : Math.max(0, Math.ceil((lic.exp - nowSec) / 86400));
    const cacheUntil = new Date(now.getTime() + 24 * 3600 * 1000).toISOString();

    const responseFingerprint = await sha256Hex(
      `${lic.id}|${productId}|${accountNumber}|${expiresAtIso}|${now.toISOString()}`
    );

    return {
      statusHttp: 200,
      payload: {
        valid: true,
        status: 'active',
        code: 'AUTHORIZED',
        license_id: lic.id,
        plan: lic.plan,
        customer: lic.cust || 'Verified Trader',
        product_id: productId,
        account_number: accountNumber,
        broker,
        environment,
        lifetime: lic.exp === 0,
        expires_at: expiresAtIso,
        remaining_days: remainingDays,
        grace_hours: 24,
        can_open_new_positions: true,
        server_time: now.toISOString(),
        cache_until: cacheUntil,
        response_hash: responseFingerprint,
      },
    };
  }

  // Case 2: Built-in Diagnostic / Demo Keys (ALG-DEMO-* / ALG-EXPIRED-*) for instant cTrader connectivity testing
  if (licenseKey.toUpperCase().startsWith('ALG-EXPIRED')) {
    return {
      statusHttp: 403,
      payload: {
        valid: false,
        status: 'expired',
        code: 'LICENSE_EXPIRED',
        trading_safety_action: 'BLOCK_NEW_ORDERS_KEEP_OPEN_POSITIONS',
        message:
          'Mã kiểm thử hết hạn: cBot dừng vào lệnh mới nhưng vẫn duy trì quản lý rủi ro cho các lệnh đang mở.',
        server_time: now.toISOString(),
      },
    };
  }

  if (licenseKey.toUpperCase().startsWith('ALG-DEMO') && licenseKey.length >= 10) {
    const expiresAt = new Date(now.getTime() + 14 * 86400 * 1000).toISOString();
    const cacheUntil = new Date(now.getTime() + 6 * 3600 * 1000).toISOString();
    return {
      statusHttp: 200,
      payload: {
        valid: true,
        status: 'active',
        code: 'AUTHORIZED_DEMO',
        license_id: 'DEMO-SANDBOX',
        plan: 'Sandbox Trial (14d)',
        product_id: productId,
        account_number: accountNumber,
        broker,
        environment,
        expires_at: expiresAt,
        remaining_days: 14,
        grace_hours: 6,
        can_open_new_positions: true,
        server_time: now.toISOString(),
        cache_until: cacheUntil,
      },
    };
  }

  return {
    statusHttp: 403,
    payload: {
      valid: false,
      status: 'invalid',
      code: 'INVALID_LICENSE',
      message: 'Mã License Key không hợp lệ hoặc không đúng định dạng chữ ký số TPLK1.',
      server_time: now.toISOString(),
    },
  };
}

const SITE_ORIGIN = 'https://takeprofit.cloud';

const EDGE_LOCALES = [
  { code: 'en', prefix: '', htmlLang: 'en', hreflang: 'en', ogLocale: 'en_US' },
  { code: 'vi', prefix: '/vi', htmlLang: 'vi', hreflang: 'vi-VN', ogLocale: 'vi_VN' },
] as const;

const EDGE_ROUTE_META: Record<string, { enTitle: string; enDesc: string; viTitle?: string; viDesc?: string }> = {
  '/': {
    enTitle: 'TAKEPROFIT (takeprofit.cloud) — Forex Academy, Broker Rankings, IB Hub & Macro Terminal',
    enDesc:
      'Global Forex & macro trading platform featuring 20 data-ranked brokers via Trustpilot & FPA, official IC Markets & FxPro IB portals, cTrader Algo bots, and live Multi-Asset Macro Rate Spread Terminal.',
    viTitle: 'TAKEPROFIT — Học viện Forex, Xếp hạng 56 Sàn, Đối tác IB & Macro Rate Spread Terminal',
    viDesc:
      'Nền tảng giao dịch vĩ mô & Forex chuyên sâu: xếp hạng 20 sàn minh bạch từ Trustpilot & FPA, cổng Đối tác IB IC Markets & FxPro, Bot cTrader Algo và Macro Rate Spread Terminal.',
  },
  '/macro-terminal': {
    enTitle: 'Simple Macro Signals (GBP/USD, EUR/USD, XAU/USD) — 2Y Yield Spread & ±10 bps Filter | TAKEPROFIT',
    enDesc:
      'Actionable macro rate-spread signals for GBP/USD, EUR/USD & XAU/USD with ±10 bps noise filter, Pearson r correlation, Entry/SL/TP plans, invalidation rules & live Twelve Data feed.',
    viTitle: 'Tín Hiệu Vĩ Mô Tinh Gọn (GBP/USD, EUR/USD, XAU/USD) — Chênh Lệch Lãi Suất 2Y | TAKEPROFIT',
    viDesc:
      'Bảng tín hiệu vĩ mô tinh gọn cho GBP/USD, EUR/USD và XAU/USD: chênh lệch lợi suất trái phiếu 2Y, bộ lọc nhiễu ±10 bps, tương quan Pearson r, vùng Entry/SL/TP và điều kiện hủy tín hiệu.',
  },
  '/algo-bots': {
    enTitle: 'Algo Trade & Automated Trading Bots (cTrader cBots & Indicators) — Free Trials | TAKEPROFIT',
    enDesc:
      'Download free 14-day trial builds of institutional cTrader cBots, macro rate-spread indicators, and prop-firm risk shields via Google Drive on takeprofit.cloud.',
    viTitle: 'Chuyên Mục Algo Trade & Bot Trade cTrader — Tải Dùng Thử Miễn Phí | TAKEPROFIT',
    viDesc:
      'Khám phá hệ sinh thái cBot, Indicator vĩ mô lãi suất và công cụ quản trị rủi ro trên cTrader/MT5 kèm link tải dùng thử Google Drive chính thức.',
  },
  '/brokers': {
    enTitle: '20 Verified Forex Broker Rankings (Trustpilot & FPA Data) | TAKEPROFIT',
    enDesc:
      'Independent data-driven Forex broker rankings cross-verified from 290,000+ Trustpilot & FPA trader reviews, Tier-1 FCA/ASIC/CySEC licenses, and raw ECN spreads.',
    viTitle: 'Bảng Xếp Hạng 56 Sàn Forex Uy Tín (Dữ Liệu Trustpilot & FPA) | TAKEPROFIT',
    viDesc:
      'So sánh minh bạch 20 sàn Forex quốc tế dựa trên giấy phép FCA/ASIC/CySEC, spread Raw ECN và hơn 290.000 đánh giá thực tế từ Trustpilot & FPA.',
  },
  '/ib-partners': {
    enTitle: 'Official Forex IB Partner Hub — IC Markets & FxPro Rebates & VIP Tools | TAKEPROFIT',
    enDesc:
      'Partner directly with TAKEPROFIT IB on IC Markets & FxPro for competitive raw ECN trading conditions, IB network support, and complimentary VIP cTrader Algo licenses.',
    viTitle: 'Cổng Đối Tác IB Chính Thức IC Markets & FxPro — Hoàn Phí & Tặng Bot VIP | TAKEPROFIT',
    viDesc:
      'Đăng ký giao dịch hoặc hợp tác IB cùng TAKEPROFIT tại IC Markets & FxPro để nhận điều kiện Raw ECN tối ưu và bản quyền VIP hệ sinh thái cTrader Algo.',
  },
  '/course': {
    enTitle: 'Free Forex 101 Course for Beginners (9 Chapters · 39 Lessons) | TAKEPROFIT',
    enDesc:
      'Complete structured Forex curriculum from zero: pips, lot sizing, margin, technical analysis, Smart Money Concepts, and institutional risk management.',
    viTitle: 'Khóa Học Forex 101 Miễn Phí Cho Người Mới (9 Chương · 39 Bài) | TAKEPROFIT',
    viDesc:
      'Lộ trình học Forex bài bản từ con số 0: pip, lot, đòn bẩy, quản trị vốn, Price Action, SMC và tâm lý giao dịch thực chiến.',
  },
  '/books': {
    enTitle: 'Best Trading, Macro & Investing Book Reviews | TAKEPROFIT',
    enDesc:
      'Curated reviews and key takeaways from timeless trading psychology, technical analysis, and macro investing classics.',
    viTitle: 'Review Sách Trading, Vĩ Mô & Đầu Tư Kinh Điển | TAKEPROFIT',
    viDesc:
      'Tổng hợp review và bài học cốt lõi từ những cuốn sách kinh điển nhất về tâm lý giao dịch, phân tích kỹ thuật và đầu tư tài chính.',
  },
  '/about': {
    enTitle: 'About TAKEPROFIT & Founder NGUYEN DAT — Quantitative Forex & Macro Platform',
    enDesc:
      'Meet Founder NGUYEN DAT and explore TAKEPROFIT: Sovereign Yield Spreads (2Y/10Y TIPS), independent broker rankings, and ECDSA P-256 cTrader Automate systems.',
    viTitle: 'Về TAKEPROFIT & Nhà Sáng Lập NGUYEN DAT | TAKEPROFIT',
    viDesc:
      'Tìm hiểu sứ mệnh, 6 giá trị cốt lõi và thông tin Nhà sáng lập NGUYEN DAT của nền tảng TAKEPROFIT (takeprofit.cloud).',
  },
  '/ctrader-license': {
    enTitle: 'cTrader Algo & Tool Cryptographic License Manager (ECDSA P-256) | TAKEPROFIT',
    enDesc:
      'ECDSA P-256 license issuance, cTrader account & broker binding, live edge heartbeat validation API, and C# SDK generator for cBots & Indicators.',
    viTitle: 'Quản Lý Bản Quyền License Key cTrader Algo (ECDSA P-256) | TAKEPROFIT',
    viDesc:
      'Hệ thống ký số ECDSA P-256, xác thực bản quyền trực tuyến qua Edge API và sinh mã C# tích hợp cho cBot & Indicator cTrader.',
  },
  '/blog': {
    enTitle: 'Forex Trading Research, Smart Money Concepts & Macro Blog | TAKEPROFIT',
    enDesc:
      'Explore research articles on Price Action, Smart Money Concepts (SMC), prop-firm risk management, sovereign yield spreads, and broker reviews.',
  },
  '/news': {
    enTitle: 'Live Forex News Wire & FRED Economic Calendar (AI Sentiment) | TAKEPROFIT',
    enDesc:
      'Real-time Forex, Macro, Gold, Crypto & Equities news wire with AI sentiment insights alongside live FRED economic releases and U.S. Treasury yields.',
    viTitle: 'Tin Tức Thị Trường Forex Trực Tiếp & Lịch Kinh Tế FRED | TAKEPROFIT',
    viDesc:
      'Cập nhật trực tiếp 50 bản tin Vĩ mô, Forex, Hàng hóa, Crypto kèm nhận định tâm lý AI và lịch kinh tế FRED / lợi suất trái phiếu Mỹ.',
  },
  '/category/trading-platforms': {
    enTitle: 'Trading Platforms Review 2026 — cTrader, MT5 & ECN Execution | TAKEPROFIT',
    enDesc:
      'Institutional reviews and setup guides for cTrader (.NET 6), MetaTrader 5, Level II Depth of Market, and automated algorithmic trading platforms.',
  },
  '/ctrader-trading-platform-review-and-guide': {
    enTitle: 'cTrader Platform Review 2026: ECN Execution & cTrader Automate Guide | TAKEPROFIT',
    enDesc:
      'Complete cTrader review: Level II Depth of Market, C# .NET 6 cBots with AccessRights.None, 24/7 cTrader Cloud execution, and cTrader vs MT5 comparison.',
  },
  '/how-to-open-forex-demo-account-icmarkets-fxpro': {
    enTitle: 'How to Open a Free Forex Demo Account (IC Markets & FxPro Guide) | TAKEPROFIT',
    enDesc:
      'Step-by-step guide to opening a free Raw ECN Forex Demo account on IC Markets and FxPro (cTrader & MT5) for realistic trading and free bot backtesting.',
  },
  '/algo-bots/crosspair-meanreversion': {
    enTitle: 'CrossPair MeanReversion (cTrader Grid cBot · M1) — Free Backtest | TAKEPROFIT',
    enDesc:
      'Download CrossPair MeanReversion cTrader Algo (.NET 6) free for backtesting. Fixed-Lot Grid cBot on EUR/GBP, AUD/NZD, AUD/CAD with 100% closed-basket win rate.',
  },
  '/search': {
    enTitle: 'Search Forex Guides, Broker Reviews & Macro Tools | TAKEPROFIT',
    enDesc:
      'Instant search across Forex tutorials, 20 verified broker profiles, Forex 101 lessons, and quantitative macro tools on takeprofit.cloud.',
  },
  '/privacy': {
    enTitle: 'Privacy Policy | TAKEPROFIT (takeprofit.cloud)',
    enDesc:
      'Privacy Policy for takeprofit.cloud: how we protect Supabase account data, Google AdSense cookies, cTrader license validation data, and user privacy rights.',
    viTitle: 'Chính sách Bảo mật (Privacy Policy) | TAKEPROFIT',
    viDesc:
      'Chính sách bảo mật tại takeprofit.cloud: cách bảo vệ dữ liệu tài khoản Supabase, cookie Google AdSense và quyền riêng tư của người dùng.',
  },
  '/terms': {
    enTitle: 'Terms of Service | TAKEPROFIT (takeprofit.cloud)',
    enDesc:
      'Terms of Service governing educational Forex content, Macro Rate Spread Terminal tools, and cTrader Algo software licensing on takeprofit.cloud.',
    viTitle: 'Điều khoản Sử dụng (Terms of Service) | TAKEPROFIT',
    viDesc:
      'Điều khoản sử dụng nội dung giáo dục Forex, công cụ Macro Terminal và bản quyền phần mềm cTrader Algo trên takeprofit.cloud.',
  },
  '/affiliate-disclosure': {
    enTitle: 'Affiliate & IB Partner Disclosure | TAKEPROFIT (takeprofit.cloud)',
    enDesc:
      'Transparent disclosure of IC Markets & FxPro Affiliate/IB partnerships, /go/* partner redirects, and independent Trustpilot & FPA broker rankings.',
    viTitle: 'Công bố Liên kết Affiliate & Đối tác IB | TAKEPROFIT',
    viDesc:
      'Công bố minh bạch về liên kết đối tác Affiliate / IB tại IC Markets & FxPro và nguyên tắc xếp hạng sàn độc lập trên takeprofit.cloud.',
  },
  '/cookie-policy': {
    enTitle: 'Cookie Policy | TAKEPROFIT (takeprofit.cloud)',
    enDesc:
      'Information on essential authentication/theme storage, Google AdSense advertising cookies, and Consent Management Platform (CMP) opt-out controls.',
    viTitle: 'Chính sách Cookie (Cookie Policy) | TAKEPROFIT',
    viDesc:
      'Thông tin chi tiết về cookie thiết yếu, tùy chọn trình duyệt và quản lý đồng ý quảng cáo Google AdSense tại takeprofit.cloud.',
  },
  '/disclaimer': {
    enTitle: 'Risk Disclaimer & Non-Advice Notice | TAKEPROFIT (takeprofit.cloud)',
    enDesc:
      'High-risk Forex & CFD leverage warning, non-investment advice notice, and hypothetical backtest limitations on takeprofit.cloud.',
    viTitle: 'Cảnh báo Rủi ro & Miễn trừ Trách nhiệm | TAKEPROFIT',
    viDesc:
      'Cảnh báo rủi ro đòn bẩy Forex/CFD, tuyên bố không phải lời khuyên đầu tư và lưu ý về giới hạn kết quả backtest.',
  },
  '/gdpr': {
    enTitle: 'GDPR Compliance & Data Rights | TAKEPROFIT (takeprofit.cloud)',
    enDesc:
      'EU/UK GDPR data subject rights (access, rectification, erasure) and Data Controller contact (contact@takeprofit.cloud) for takeprofit.cloud.',
    viTitle: 'Tuân thủ GDPR & Quyền Dữ liệu | TAKEPROFIT',
    viDesc:
      'Quyền dữ liệu người dùng theo chuẩn GDPR và đầu mối liên hệ bảo vệ dữ liệu contact@takeprofit.cloud.',
  },
};

const KNOWN_STATIC_PATHS = new Set([
  '/',
  '/macro-terminal',
  '/terminal',
  '/algo-bots',
  '/algo-trade',
  '/bots',
  '/ctrader-license',
  '/license',
  '/quan-ly-license',
  '/admin',
  '/login',
  '/signup',
  '/auth',
  '/auth/callback',
  '/ib-partners',
  '/ib',
  '/brokers',
  '/course',
  '/blog',
  '/news',
  '/forex-news',
  '/books',
  '/search',
  '/about',
  '/lien-he',
  '/media-kit',
  '/privacy',
  '/terms',
  '/affiliate-disclosure',
  '/cookie-policy',
  '/disclaimer',
  '/gdpr',
]);

function isKnownAppRoute(basePath: string): boolean {
  const lower = basePath.toLowerCase();
  if (KNOWN_STATIC_PATHS.has(lower) || lower.startsWith('/admin/')) return true;
  if (/\.(html|php|asp|aspx|jsp)$/i.test(lower)) return false;

  if (lower.startsWith('/algo-bots/') || lower.startsWith('/bots/') || lower.startsWith('/algo-trade/')) {
    const slug = lower.split('/').pop() || '';
    return KNOWN_BOT_SLUGS.has(slug);
  }
  if (lower.startsWith('/category/')) {
    const slug = lower.slice('/category/'.length);
    return KNOWN_CATEGORY_SLUGS.has(slug);
  }
  if (lower.startsWith('/chuyen-muc/')) {
    const slug = lower.slice('/chuyen-muc/'.length);
    return slug === 'algo-trade' || KNOWN_CATEGORY_SLUGS.has(slug);
  }
  const singleSeg = lower.slice(1);
  if (!singleSeg.includes('/') && KNOWN_CONTENT_SLUGS.has(singleSeg)) {
    return true;
  }
  return false;
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function buildLocalizedEdgeUrl(basePath: string, prefix: string): string {
  if (basePath === '/' || !basePath) {
    return prefix ? `${SITE_ORIGIN}${prefix}` : `${SITE_ORIGIN}/`;
  }
  return `${SITE_ORIGIN}${prefix}${basePath}`;
}

function resolveEdgeSeoContext(pathname: string) {
  const trimmed = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname;
  let activeLocale: (typeof EDGE_LOCALES)[number] = EDGE_LOCALES[0];
  let basePath = trimmed || '/';

  const segMatch = trimmed.match(/^\/([a-z]{2})(\/.*|$)/i);
  if (segMatch) {
    const found = EDGE_LOCALES.find((l) => l.code === segMatch[1].toLowerCase() && l.code !== 'en');
    if (found) {
      activeLocale = found;
      basePath = segMatch[2] || '/';
    }
  }

  const lowerBase = basePath.toLowerCase();
  const isSearchPage = lowerBase === '/search';
  const isPrivate =
    lowerBase === '/admin' ||
    lowerBase.startsWith('/admin/') ||
    lowerBase === '/login' ||
    lowerBase === '/signup' ||
    lowerBase === '/auth' ||
    lowerBase === '/auth/callback';

  const isNotFound = !isKnownAppRoute(basePath);

  const exactMeta = EDGE_ROUTE_META[lowerBase];
  let title = isNotFound
    ? '404 — Page Not Found | TAKEPROFIT'
    : exactMeta
    ? activeLocale.code === 'vi' && exactMeta.viTitle
      ? exactMeta.viTitle
      : exactMeta.enTitle
    : null;
  let description = isNotFound
    ? 'The requested page could not be found on takeprofit.cloud.'
    : exactMeta
    ? activeLocale.code === 'vi' && exactMeta.viDesc
      ? exactMeta.viDesc
      : exactMeta.enDesc
    : null;

  if (!title && lowerBase.startsWith('/algo-bots/')) {
    const slugPart = basePath.slice('/algo-bots/'.length);
    const pretty = slugPart
      .split('-')
      .map((w) => (w ? w[0].toUpperCase() + w.slice(1) : ''))
      .join(' ');
    title = `${pretty} — cTrader Algo / Bot Free Trial | TAKEPROFIT`;
    description = `Download free trial build of ${pretty} via Google Drive, inspect live backtest metrics & technical specifications on takeprofit.cloud.`;
  } else if (!title && lowerBase !== '/') {
    const slugPart = basePath.split('/').filter(Boolean).pop() || '';
    const pretty = slugPart
      .split('-')
      .map((w) => (w ? w[0].toUpperCase() + w.slice(1) : ''))
      .join(' ');
    title = `${pretty} | TAKEPROFIT (takeprofit.cloud)`;
    description = `Read ${pretty} on TAKEPROFIT (takeprofit.cloud) — Quantitative Forex Academy, 20 Verified Brokers & Macro Rate Spread Terminal.`;
  }

  const singleSegSlug = lowerBase.startsWith('/') && !lowerBase.slice(1).includes('/') ? lowerBase.slice(1) : '';
  const isEnglishOnly =
    Boolean(singleSegSlug && KNOWN_ENGLISH_ONLY_SLUGS.has(singleSegSlug)) ||
    lowerBase.startsWith('/category/');

  const canonicalUrl = buildLocalizedEdgeUrl(basePath, isEnglishOnly ? '' : activeLocale.prefix);
  return {
    activeLocale,
    basePath,
    canonicalUrl,
    title: title || EDGE_ROUTE_META['/'].enTitle,
    description: description || EDGE_ROUTE_META['/'].enDesc,
    isPrivate,
    isSearchPage,
    isNotFound,
    isEnglishOnly,
  };
}

function injectEdgeSeoHtml(response: Response, pathname: string): Response {
  const ctx = resolveEdgeSeoContext(pathname);
  const noIndexNoFollow = ctx.isPrivate || ctx.isNotFound;
  const robotsValue = noIndexNoFollow
    ? 'noindex, nofollow'
    : ctx.isSearchPage
    ? 'noindex, follow'
    : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1';

  const ssrFallbackHtml = `<main style="max-width:960px;margin:0 auto;padding:96px 24px;color:#e5e7eb;font-family:Inter,system-ui,sans-serif">
    <h1 style="font-size:2rem;font-weight:700;margin-bottom:12px;color:#ffffff">${escapeHtml(ctx.title)}</h1>
    <p style="font-size:1rem;line-height:1.6;color:#a3a8b8;margin-bottom:24px">${escapeHtml(ctx.description)}</p>
    <nav aria-label="Primary" style="display:flex;flex-wrap:wrap;gap:12px;margin-bottom:24px;font-size:0.9rem">
      <a href="/" style="color:#a78bfa">Home</a>
      <a href="/algo-bots" style="color:#a78bfa">cTrader &amp; MT5 Algo Store</a>
      <a href="/algo-bots/crosspair-meanreversion" style="color:#4ade80">CrossPair MeanReversion cBot</a>
      <a href="/news" style="color:#a78bfa">Live Forex News &amp; Calendar</a>
      <a href="/macro-terminal" style="color:#a78bfa">Macro Rate Spread Terminal</a>
      <a href="/brokers" style="color:#a78bfa">Verified Broker Rankings</a>
      <a href="/ib-partners" style="color:#4ade80">IB Partner Hub</a>
      <a href="/category/trading-platforms" style="color:#a78bfa">Trading Platforms</a>
      <a href="/ctrader-trading-platform-review-and-guide" style="color:#a78bfa">cTrader Review 2026</a>
      <a href="/how-to-open-forex-demo-account-icmarkets-fxpro" style="color:#a78bfa">Forex Demo Account Guide</a>
      <a href="/course" style="color:#a78bfa">Forex 101 Course</a>
      <a href="/blog" style="color:#a78bfa">Research Blog</a>
      <a href="/about" style="color:#a78bfa">About NGUYEN DAT</a>
    </nav>
    <footer style="border-top:1px solid #ffffff1a;padding-top:16px;font-size:0.8rem;color:#828899">
      <a href="/privacy" style="color:#a3a8b8;margin-right:12px">Privacy Policy</a>
      <a href="/terms" style="color:#a3a8b8;margin-right:12px">Terms of Service</a>
      <a href="/affiliate-disclosure" style="color:#a3a8b8;margin-right:12px">Affiliate &amp; IB Disclosure</a>
      <a href="/cookie-policy" style="color:#a3a8b8;margin-right:12px">Cookie Policy</a>
      <a href="/disclaimer" style="color:#a3a8b8;margin-right:12px">Risk Disclaimer</a>
      <a href="/gdpr" style="color:#a3a8b8">GDPR</a>
    </footer>
  </main>`;

  const rewriter = new HTMLRewriter()
    .on('html', {
      element(el) {
        el.setAttribute('lang', ctx.isEnglishOnly ? 'en' : ctx.activeLocale.htmlLang);
      },
    })
    .on('title', {
      element(el) {
        el.setInnerContent(ctx.title);
      },
    })
    .on('meta[name="description"]', {
      element(el) {
        el.setAttribute('content', ctx.description);
      },
    })
    .on('meta[name="robots"]', {
      element(el) {
        el.setAttribute('content', robotsValue);
      },
    })
    .on('link[rel="canonical"]', {
      element(el) {
        el.setAttribute('href', ctx.canonicalUrl);
      },
    })
    .on('link[rel="alternate"][hreflang]', {
      element(el) {
        const hl = el.getAttribute('hreflang');
        if (!hl) return;
        if (noIndexNoFollow) {
          el.remove();
          return;
        }
        if (hl === 'x-default') {
          el.setAttribute('href', buildLocalizedEdgeUrl(ctx.basePath, ''));
          return;
        }
        if (ctx.isEnglishOnly && hl !== 'en') {
          el.remove();
          return;
        }
        const match = EDGE_LOCALES.find((l) => l.hreflang === hl);
        if (match) {
          el.setAttribute('href', buildLocalizedEdgeUrl(ctx.basePath, match.prefix));
        }
      },
    })
    .on('meta[property="og:locale"]', {
      element(el) {
        el.setAttribute('content', ctx.activeLocale.ogLocale);
      },
    })
    .on('meta[property="og:title"]', {
      element(el) {
        el.setAttribute('content', ctx.title);
      },
    })
    .on('meta[property="og:description"]', {
      element(el) {
        el.setAttribute('content', ctx.description);
      },
    })
    .on('meta[property="og:url"]', {
      element(el) {
        el.setAttribute('content', ctx.canonicalUrl);
      },
    })
    .on('meta[name="twitter:title"]', {
      element(el) {
        el.setAttribute('content', ctx.title);
      },
    })
    .on('meta[name="twitter:description"]', {
      element(el) {
        el.setAttribute('content', ctx.description);
      },
    })
    .on('meta[name="twitter:url"]', {
      element(el) {
        el.setAttribute('content', ctx.canonicalUrl);
      },
    })
    .on('#root', {
      element(el) {
        el.setInnerContent(ssrFallbackHtml, { html: true });
      },
    });

  const rewritten = rewriter.transform(response);
  const headers = new Headers(rewritten.headers);
  // Enforce HSTS, CSP & core security headers on all Worker-served HTML responses
  headers.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains; preload');
  headers.set('X-Content-Type-Options', 'nosniff');
  headers.set('X-Frame-Options', 'SAMEORIGIN');
  headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  headers.set(
    'Content-Security-Policy',
    "default-src 'self' https:; script-src 'self' 'unsafe-inline' 'unsafe-eval' https://pagead2.googlesyndication.com https://googleads.g.doubleclick.net https://ep1.adtrafficquality.google https://ep2.adtrafficquality.google https://fundingchoicesmessages.google.com https://www.googletagmanager.com; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' data: https://fonts.gstatic.com; img-src 'self' data: blob: https:; connect-src 'self' https://fxtrusts.com https://*.supabase.co wss://*.supabase.co https://api.twelvedata.com wss://ws.twelvedata.com https://pagead2.googlesyndication.com https://googleads.g.doubleclick.net https://ep1.adtrafficquality.google https://fundingchoicesmessages.google.com; frame-src 'self' https://drive.google.com https://docs.google.com https://googleads.g.doubleclick.net https://tpc.googlesyndication.com https://ep2.adtrafficquality.google https://www.google.com; object-src 'none'; base-uri 'self'; frame-ancestors 'self'"
  );
  headers.set('Cache-Control', 'public, max-age=0, must-revalidate');
  if (noIndexNoFollow) {
    headers.set('X-Robots-Tag', 'noindex, nofollow');
  } else if (ctx.isSearchPage) {
    headers.set('X-Robots-Tag', 'noindex, follow');
  }
  return new Response(rewritten.body, {
    status: ctx.isNotFound ? 404 : rewritten.status,
    statusText: ctx.isNotFound ? 'Not Found' : rewritten.statusText,
    headers,
  });
}

export default {
  async fetch(request: Request, env: WorkerEnv): Promise<Response> {
    const url = new URL(request.url);
    const cleanPath = url.pathname.replace(/\/+$/, '').toLowerCase();

    // Single-hop HTTP 301 Permanent Redirects: HTTP -> HTTPS, www -> apex, legacy /en/* & thin locales, Vietnamese core slugs
    if (request.method === 'GET' || request.method === 'HEAD') {
      const canonicalRedirect = resolveCanonicalSeoRedirect(url, request);
      if (canonicalRedirect) {
        return new Response(null, {
          status: 301,
          headers: {
            Location: canonicalRedirect,
            'Cache-Control': 'public, max-age=3600',
          },
        });
      }
    }

    // Clean branded broker & IB redirects so camp/partner parameters are never exposed in embedded UI URLs
    if (cleanPath.startsWith('/go/')) {
      const targetUrl = OFFICIAL_BROKER_REDIRECTS[cleanPath];
      if (targetUrl) {
        return new Response(null, {
          status: 302,
          headers: {
            Location: targetUrl,
            'Cache-Control': 'no-store, no-cache, must-revalidate',
            'Referrer-Policy': 'no-referrer-when-downgrade',
          },
        });
      }
      return Response.redirect(`${url.origin}/ib-partners`, 302);
    }

    if (url.pathname.startsWith('/api/')) {
      if (request.method === 'OPTIONS') {
        return new Response(null, { status: 204, headers: CORS_HEADERS });
      }

      if (url.pathname === '/api/v1/health' && request.method === 'GET') {
        return jsonResponse({
          status: 'healthy',
          service: 'TAKEPROFIT cTrader Algo License Edge Server',
          version: '2.0.0',
          crypto: 'ECDSA-P256-SHA256',
          server_time: new Date().toISOString(),
        });
      }

      if (url.pathname === '/api/v1/products' && request.method === 'GET') {
        return jsonResponse({
          success: true,
          count: DEFAULT_CATALOG.length,
          data: DEFAULT_CATALOG,
        });
      }

      if (url.pathname === '/api/v1/forex-news' && request.method === 'GET') {
        const category = (url.searchParams.get('category') || 'all').trim().toLowerCase();
        const sentiment = (url.searchParams.get('sentiment') || 'all').trim().toLowerCase();
        const q = (url.searchParams.get('q') || '').trim();
        const ticker = (url.searchParams.get('ticker') || url.searchParams.get('currencypair') || '').trim().toUpperCase();
        const limitRaw = Number(url.searchParams.get('limit') || url.searchParams.get('items') || '50');
        const limit = Number.isFinite(limitRaw) ? Math.min(Math.max(Math.round(limitRaw), 1), 50) : 50;

        const parseRssItems = (xml: string, sourceLabel: string) => {
          const items: Array<{
            id: string;
            news_url: string;
            image_url: string;
            title: string;
            text: string;
            source_name: string;
            date: string;
            category: string;
            topics: string[];
            sentiment: string;
            currency: string[];
            insights: Array<{ ticker: string; sentiment: string; reasoning: string }>;
          }> = [];
          const stripCdata = (s: string) =>
            s
              .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
              .replace(/<[^>]+>/g, ' ')
              .replace(/&amp;/g, '&')
              .replace(/&quot;/g, '"')
              .replace(/&#39;|&apos;/g, "'")
              .replace(/&lt;/g, '<')
              .replace(/&gt;/g, '>')
              .replace(/\s+/g, ' ')
              .trim();
          const itemMatches = xml.matchAll(/<item\b[^>]*>([\s\S]*?)<\/item>/gi);
          for (const m of itemMatches) {
            const block = m[1];
            const title = stripCdata((block.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [])[1] || '');
            const link = stripCdata((block.match(/<link[^>]*>([\s\S]*?)<\/link>/i) || [])[1] || '');
            const desc = stripCdata((block.match(/<description[^>]*>([\s\S]*?)<\/description>/i) || [])[1] || '');
            const pubDate = stripCdata((block.match(/<pubDate[^>]*>([\s\S]*?)<\/pubDate>/i) || [])[1] || '');
            const imgMatch = block.match(/(?:media:content|enclosure)[^>]+url=["']([^"']+)["']/i);
            const img = imgMatch && /^https?:\/\//i.test(imgMatch[1]) ? imgMatch[1] : '';
            if (!title || !link) continue;
            const upper = `${title} ${desc}`.toUpperCase();
            const pairs: string[] = [];
            for (const p of ['EUR/USD', 'GBP/USD', 'XAU/USD', 'USD/JPY', 'AUD/USD', 'USD/CAD', 'DXY']) {
              if (upper.includes(p) || upper.includes(p.replace('/', ''))) pairs.push(p.replace('/', ''));
            }
            const sent =
              /\b(SURGE|RALLY|GAIN|BULLISH|JUMP|HIGHER|BEAT|GROWTH|UP)\b/.test(upper)
                ? 'Positive'
                : /\b(DROP|FALL|SLUMP|BEARISH|PLUNGE|LOWER|MISS|CUT|RISK|DECLINE)\b/.test(upper)
                ? 'Negative'
                : 'Neutral';
            items.push({
              id: link,
              news_url: link,
              image_url: img,
              title,
              text: desc.slice(0, 280),
              source_name: sourceLabel,
              date: pubDate ? new Date(pubDate).toISOString() : new Date().toISOString(),
              category: pairs.length ? 'forex' : 'macro',
              topics: pairs.length ? pairs.slice(0, 3) : ['FX', 'Macro'],
              sentiment: sent,
              currency: pairs.slice(0, 3),
              insights: [],
            });
          }
          return items;
        };

        try {
          const upstream = new URL('https://fxtrusts.com/api/v1/market-news');
          upstream.searchParams.set('limit', String(limit));
          if (category && category !== 'all') upstream.searchParams.set('category', category);
          if (sentiment && sentiment !== 'all' && ['positive', 'negative', 'neutral'].includes(sentiment)) {
            upstream.searchParams.set('sentiment', sentiment);
          }
          if (q) upstream.searchParams.set('q', q);
          if (ticker) upstream.searchParams.set('ticker', ticker);

          const res = await fetch(upstream.toString(), {
            headers: {
              Accept: 'application/json',
              'User-Agent': 'Mozilla/5.0 (compatible; TAKEPROFIT/2.0)',
            },
          });

          if (res.ok) {
            const payload = (await res.json()) as {
              service?: string;
              updatedAt?: string;
              totalMatched?: number;
              articles?: Array<{
                id?: string;
                title?: string;
                summary?: string;
                publishedAt?: string;
                url?: string;
                imageUrl?: string;
                publisher?: string;
                tickers?: string[];
                keywords?: string[];
                category?: string;
                sentiment?: string;
                insights?: Array<{ ticker?: string; sentiment?: string; reasoning?: string }>;
              }>;
            };

            const rawArticles = Array.isArray(payload?.articles) ? payload.articles : [];
            const normalized = rawArticles.map((row) => {
              const rawImg = String(row.imageUrl || '').trim();
              const safeImg =
                rawImg && !/\.html?(\?|$)/i.test(rawImg) && /^https?:\/\//i.test(rawImg) ? rawImg : '';
              const rawSent = String(row.sentiment || 'neutral').toLowerCase();
              const capSent = rawSent ? rawSent[0].toUpperCase() + rawSent.slice(1) : 'Neutral';
              return {
                id: String(row.id || row.url || row.title || ''),
                news_url: String(row.url || ''),
                image_url: safeImg,
                title: String(row.title || ''),
                text: String(row.summary || ''),
                source_name: String(row.publisher || 'Market Wire'),
                date: String(row.publishedAt || new Date().toISOString()),
                category: String(row.category || 'macro').toLowerCase(),
                topics: Array.isArray(row.keywords) ? row.keywords.slice(0, 4).map(String) : [],
                sentiment: capSent,
                currency: Array.isArray(row.tickers) ? row.tickers.slice(0, 4).map(String) : [],
                insights: Array.isArray(row.insights)
                  ? row.insights.slice(0, 2).map((ins) => ({
                      ticker: String(ins.ticker || ''),
                      sentiment: String(ins.sentiment || ''),
                      reasoning: String(ins.reasoning || ''),
                    }))
                  : [],
              };
            });

            return new Response(
              JSON.stringify({
                ok: true,
                mode: 'live',
                configured: true,
                provider: 'fxtrusts.com',
                service: payload?.service || 'FxTrusts Market & Forex News API',
                updated_at: payload?.updatedAt || new Date().toISOString(),
                total_matched: payload?.totalMatched ?? normalized.length,
                count: normalized.length,
                data: normalized,
                server_time: new Date().toISOString(),
              }),
              {
                status: 200,
                headers: {
                  'Content-Type': 'application/json; charset=utf-8',
                  ...CORS_HEADERS,
                  'Cache-Control': 'public, max-age=180',
                },
              }
            );
          }

          // Live RSS fallback when Cloudflare Worker encounters 525/5xx talking to fxtrusts.com origin
          const [fxsRes, yahooRes] = await Promise.allSettled([
            fetch('https://www.fxstreet.com/rss/news', {
              headers: { 'User-Agent': 'Mozilla/5.0 (compatible; TAKEPROFIT/2.0)' },
            }),
            fetch(
              'https://feeds.finance.yahoo.com/rss/2.0/headline?s=EURUSD=X,GBPUSD=X,GC=F,USDJPY=X&region=US&lang=en-US',
              { headers: { 'User-Agent': 'Mozilla/5.0 (compatible; TAKEPROFIT/2.0)' } }
            ),
          ]);

          const combined: ReturnType<typeof parseRssItems> = [];
          if (fxsRes.status === 'fulfilled' && fxsRes.value.ok) {
            combined.push(...parseRssItems(await fxsRes.value.text(), 'FXStreet'));
          }
          if (yahooRes.status === 'fulfilled' && yahooRes.value.ok) {
            combined.push(...parseRssItems(await yahooRes.value.text(), 'Yahoo Finance'));
          }

          const filtered = combined
            .filter((item) => {
              if (sentiment && sentiment !== 'all' && item.sentiment.toLowerCase() !== sentiment) return false;
              if (q && !`${item.title} ${item.text}`.toLowerCase().includes(q.toLowerCase())) return false;
              return true;
            })
            .slice(0, limit);

          return new Response(
            JSON.stringify({
              ok: true,
              mode: 'live',
              configured: true,
              provider: 'fxstreet+yahoo-rss',
              updated_at: new Date().toISOString(),
              total_matched: filtered.length,
              count: filtered.length,
              data: filtered,
              server_time: new Date().toISOString(),
            }),
            {
              status: 200,
              headers: {
                'Content-Type': 'application/json; charset=utf-8',
                ...CORS_HEADERS,
                'Cache-Control': 'public, max-age=180',
              },
            }
          );
        } catch (err) {
          return jsonResponse(
            {
              ok: false,
              mode: 'error',
              provider: 'fxtrusts.com',
              message: err instanceof Error ? err.message : 'Upstream fetch error',
              data: [],
              server_time: new Date().toISOString(),
            },
            502
          );
        }
      }

      if (url.pathname === '/api/v1/economic-calendar' && request.method === 'GET') {
        const limitRaw = Number(url.searchParams.get('limit') || '25');
        const limit = Number.isFinite(limitRaw) ? Math.min(Math.max(Math.round(limitRaw), 1), 50) : 25;
        const impact = (url.searchParams.get('impact') || 'all').trim().toLowerCase();
        const currency = (url.searchParams.get('currency') || 'all').trim().toUpperCase();

        try {
          const upstream = new URL('https://fxtrusts.com/api/v1/economic-calendar');
          upstream.searchParams.set('limit', String(limit));
          if (impact && impact !== 'all') upstream.searchParams.set('impact', impact);
          if (currency && currency !== 'ALL') upstream.searchParams.set('currency', currency);

          const res = await fetch(upstream.toString(), {
            headers: {
              Accept: 'application/json',
              'User-Agent': 'Mozilla/5.0 (compatible; TAKEPROFIT/2.0)',
            },
          });

          if (!res.ok) {
            return jsonResponse(
              {
                ok: false,
                upstream_status: res.status,
                message: `FxTrusts Economic Calendar API returned HTTP ${res.status}`,
                events: [],
                macroSnapshot: [],
              },
              502
            );
          }

          const data = await res.json();
          return new Response(JSON.stringify(data), {
            status: 200,
            headers: {
              'Content-Type': 'application/json; charset=utf-8',
              ...CORS_HEADERS,
              'Cache-Control': 'public, max-age=300',
            },
          });
        } catch (err) {
          return jsonResponse(
            {
              ok: false,
              message: err instanceof Error ? err.message : 'Economic calendar upstream error',
              events: [],
              macroSnapshot: [],
            },
            502
          );
        }
      }

      if (
        url.pathname === '/api/v1/license/validate' &&
        (request.method === 'POST' || request.method === 'GET')
      ) {
        try {
          const body: ValidateRequestBody =
            request.method === 'GET'
              ? {
                  license_key: url.searchParams.get('license_key') || undefined,
                  product_id: url.searchParams.get('product_id') || UNIVERSAL_PRODUCT_CODE,
                  account_number: url.searchParams.get('account_number') || undefined,
                  broker: url.searchParams.get('broker') || undefined,
                  environment: url.searchParams.get('environment') || undefined,
                  public_key: url.searchParams.get('public_key') || undefined,
                }
              : ((await request.json()) as ValidateRequestBody);
          if (!body.product_id) body.product_id = UNIVERSAL_PRODUCT_CODE;
          const headerPub = request.headers.get('X-TP-Public-Key');
          const { statusHttp, payload } = await evaluateLicenseValidation(body, env, headerPub);
          console.log(
            JSON.stringify({
              event: 'bot_license_validate',
              product_id: body.product_id,
              broker: body.broker,
              valid: payload.valid,
              code: payload.code,
            })
          );
          return jsonResponse(payload, statusHttp);
        } catch {
          return jsonResponse(
            {
              valid: false,
              status: 'invalid',
              code: 'BAD_JSON',
              message: 'Payload JSON gửi lên không hợp lệ.',
              server_time: new Date().toISOString(),
            },
            400
          );
        }
      }

      if (url.pathname === '/api/v1/license/heartbeat' && request.method === 'POST') {
        try {
          const body = (await request.json()) as ValidateRequestBody;
          const headerPub = request.headers.get('X-TP-Public-Key');
          const { statusHttp, payload } = await evaluateLicenseValidation(body, env, headerPub);
          return jsonResponse(
            {
              ...payload,
              heartbeat: true,
              next_heartbeat_sec: 900,
            },
            statusHttp
          );
        } catch {
          return jsonResponse(
            {
              valid: false,
              status: 'invalid',
              code: 'BAD_JSON',
              server_time: new Date().toISOString(),
            },
            400
          );
        }
      }

      return jsonResponse(
        {
          success: false,
          error: 'NOT_FOUND',
          message: `Endpoint ${url.pathname} không tồn tại.`,
        },
        404
      );
    }

    // Prevent missing/stale hashed JS & CSS chunks under /assets/* from returning SPA index.html (which causes MIME black-screen errors)
    if (url.pathname.startsWith('/assets/')) {
      const assetRes = await env.ASSETS.fetch(request);
      const contentType = (assetRes.headers.get('content-type') || '').toLowerCase();
      if (contentType.includes('text/html')) {
        return new Response('Asset Not Found', {
          status: 404,
          headers: {
            'Content-Type': 'text/plain; charset=utf-8',
            'Cache-Control': 'no-store, no-cache, must-revalidate',
          },
        });
      }
      return assetRes;
    }

    const assetResponse = await env.ASSETS.fetch(request);
    const contentType = (assetResponse.headers.get('content-type') || '').toLowerCase();
    if (
      (request.method === 'GET' || request.method === 'HEAD') &&
      contentType.includes('text/html')
    ) {
      return injectEdgeSeoHtml(assetResponse, url.pathname);
    }
    return assetResponse;
  },
};
