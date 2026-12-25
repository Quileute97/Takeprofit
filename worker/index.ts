export interface WorkerEnv {
  ASSETS: {
    fetch(request: Request): Promise<Response>;
  };
  LICENSE_PUBLIC_KEY?: string;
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
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-TP-Public-Key',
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
  '/go/icmarkets': 'https://ic.com/?camp=84126',
  '/go/icmarkets-trader': 'https://ic.com/?camp=84126',
  '/go/icmarkets-ib': 'https://www.icmarkets-vno.com/vn/open-trading-account/live?camp=84126',
  '/go/fxpro': 'https://direct.promo.investments/vi/partner/256f5243B',
  '/go/fxpro-trader': 'https://direct.promo.investments/vi/partner/256f5243B',
  '/go/fxpro-ib': 'https://direct.promo.investments/vi/register/sub-ib/256f5243B?platform=web',
};

const NON_DEFAULT_LOCALE_PREFIXES = new Set(['vi', 'zh', 'ja', 'ko', 'th']);

/** Maps legacy Vietnamese slugs to clean international canonical slugs (single-hop 301) */
const CANONICAL_SLUG_MAP: Record<string, string> = {
  '/gioi-thieu': '/about',
  '/tim-kiem': '/search',
  '/san': '/brokers',
  '/doi-tac-ib': '/ib-partners',
  '/khoa-hoc': '/course',
  '/khoa-hoc/forex-101': '/course',
  '/chuyen-muc/review-sach': '/books',
};

function resolveCanonicalSeoRedirect(url: URL): string | null {
  const hostLower = url.hostname.toLowerCase();
  const isWww = hostLower === 'www.takeprofit.cloud';
  const rawPath = url.pathname;
  const trimmedPath = rawPath.length > 1 ? rawPath.replace(/\/+$/, '') : rawPath;

  let localePrefix = '';
  let restPath = trimmedPath;
  let changed = isWww;

  // 1. Canonicalize legacy /en and /en/* to root English URLs
  if (/^\/en(\/|$)/i.test(restPath)) {
    restPath = restPath.replace(/^\/en(?=\/|$)/i, '') || '/';
    changed = true;
  } else {
    const segMatch = restPath.match(/^\/([a-z]{2})(\/.*|$)/i);
    if (segMatch && NON_DEFAULT_LOCALE_PREFIXES.has(segMatch[1].toLowerCase())) {
      localePrefix = `/${segMatch[1].toLowerCase()}`;
      restPath = segMatch[2] || '/';
    }
  }

  // 2. Canonicalize legacy Vietnamese core slugs to clean international slugs
  const lowerRest = restPath.toLowerCase();
  if (CANONICAL_SLUG_MAP[lowerRest]) {
    restPath = CANONICAL_SLUG_MAP[lowerRest];
    changed = true;
  }

  if (!changed) return null;

  const finalPath = localePrefix
    ? restPath === '/'
      ? localePrefix
      : `${localePrefix}${restPath}`
    : restPath;
  const targetOrigin = isWww ? 'https://takeprofit.cloud' : url.origin;
  return `${targetOrigin}${finalPath}${url.search}`;
}

const DEFAULT_CATALOG = [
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

    // 1. Check Product ID
    if (lic.pid !== '*' && lic.pid.toUpperCase() !== productId.toUpperCase()) {
      return {
        statusHttp: 403,
        payload: {
          valid: false,
          status: 'invalid',
          code: 'PRODUCT_MISMATCH',
          license_id: lic.id,
          expected_product: lic.pid,
          message: `License Key này chỉ cấp cho sản phẩm "${lic.pid}", không khớp với "${productId}".`,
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
  { code: 'zh', prefix: '/zh', htmlLang: 'zh-CN', hreflang: 'zh-CN', ogLocale: 'zh_CN' },
  { code: 'ja', prefix: '/ja', htmlLang: 'ja', hreflang: 'ja-JP', ogLocale: 'ja_JP' },
  { code: 'ko', prefix: '/ko', htmlLang: 'ko', hreflang: 'ko-KR', ogLocale: 'ko_KR' },
  { code: 'th', prefix: '/th', htmlLang: 'th', hreflang: 'th-TH', ogLocale: 'th_TH' },
] as const;

const EDGE_ROUTE_META: Record<string, { enTitle: string; enDesc: string; viTitle?: string; viDesc?: string }> = {
  '/': {
    enTitle: 'TAKEPROFIT (takeprofit.cloud) — Forex Academy, Broker Rankings, IB Hub & Macro Terminal',
    enDesc:
      'Global Forex & macro trading platform featuring 56 data-ranked brokers via Trustpilot & FPA, official IC Markets & FxPro IB portals, cTrader Algo bots, and live Multi-Asset Macro Rate Spread Terminal.',
    viTitle: 'TAKEPROFIT — Học viện Forex, Xếp hạng 56 Sàn, Đối tác IB & Macro Rate Spread Terminal',
    viDesc:
      'Nền tảng giao dịch vĩ mô & Forex chuyên sâu: xếp hạng 56 sàn minh bạch từ Trustpilot & FPA, cổng Đối tác IB IC Markets & FxPro, Bot cTrader Algo và Macro Rate Spread Terminal.',
  },
  '/macro-terminal': {
    enTitle: 'Multi-Asset Macro & Rate Spread Terminal (GBP/USD, EUR/USD, XAU/USD) | TAKEPROFIT',
    enDesc:
      'Live sovereign bond yield spread valuation terminal: UK2Y-US2Y (GBP/USD), DE2Y-US2Y (EUR/USD), US10Y TIPS Real Yields (XAU/USD), OLS Fair Value & Mispricing Z-Score.',
    viTitle: 'Biểu Đồ Vĩ Mô & Chênh Lệch Lãi Suất Trái Phiếu (GBP/USD, EUR/USD, XAU/USD) | TAKEPROFIT',
    viDesc:
      'Theo dõi trực tiếp chênh lệch lợi suất trái phiếu chính phủ 2Y/10Y TIPS, định giá Fair Value OLS và Z-Score lệch pha cho GBP/USD, EUR/USD và Vàng XAU/USD.',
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
    enTitle: '56 Verified Forex Broker Rankings (Trustpilot & FPA Data) | TAKEPROFIT',
    enDesc:
      'Independent data-driven Forex broker rankings cross-verified from 290,000+ Trustpilot & FPA trader reviews, Tier-1 FCA/ASIC/CySEC licenses, and raw ECN spreads.',
    viTitle: 'Bảng Xếp Hạng 56 Sàn Forex Uy Tín (Dữ Liệu Trustpilot & FPA) | TAKEPROFIT',
    viDesc:
      'So sánh minh bạch 56 sàn Forex quốc tế dựa trên giấy phép FCA/ASIC/CySEC, spread Raw ECN và hơn 290.000 đánh giá thực tế từ Trustpilot & FPA.',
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
  '/search': {
    enTitle: 'Search Forex Guides, Broker Reviews & Macro Tools | TAKEPROFIT',
    enDesc:
      'Instant search across Forex tutorials, 56 verified broker profiles, Forex 101 lessons, and quantitative macro tools on takeprofit.cloud.',
  },
};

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
  const isPrivate =
    lowerBase === '/admin' ||
    lowerBase.startsWith('/admin/') ||
    lowerBase === '/login' ||
    lowerBase === '/signup' ||
    lowerBase === '/auth' ||
    lowerBase === '/auth/callback';

  const exactMeta = EDGE_ROUTE_META[lowerBase];
  let title = exactMeta
    ? activeLocale.code === 'vi' && exactMeta.viTitle
      ? exactMeta.viTitle
      : exactMeta.enTitle
    : null;
  let description = exactMeta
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
    description = `Read ${pretty} on TAKEPROFIT (takeprofit.cloud) — Quantitative Forex Academy, 56 Verified Brokers & Macro Rate Spread Terminal.`;
  }

  const canonicalUrl = buildLocalizedEdgeUrl(basePath, activeLocale.prefix);
  return {
    activeLocale,
    basePath,
    canonicalUrl,
    title: title || EDGE_ROUTE_META['/'].enTitle,
    description: description || EDGE_ROUTE_META['/'].enDesc,
    isPrivate,
  };
}

function injectEdgeSeoHtml(response: Response, pathname: string): Response {
  const ctx = resolveEdgeSeoContext(pathname);
  const robotsValue = ctx.isPrivate
    ? 'noindex, nofollow'
    : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1';

  const rewriter = new HTMLRewriter()
    .on('html', {
      element(el) {
        el.setAttribute('lang', ctx.activeLocale.htmlLang);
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
        if (hl === 'x-default') {
          el.setAttribute('href', buildLocalizedEdgeUrl(ctx.basePath, ''));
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
    });

  const rewritten = rewriter.transform(response);
  if (ctx.isPrivate) {
    const headers = new Headers(rewritten.headers);
    headers.set('X-Robots-Tag', 'noindex, nofollow');
    return new Response(rewritten.body, {
      status: rewritten.status,
      statusText: rewritten.statusText,
      headers,
    });
  }
  return rewritten;
}

export default {
  async fetch(request: Request, env: WorkerEnv): Promise<Response> {
    const url = new URL(request.url);
    const cleanPath = url.pathname.replace(/\/+$/, '').toLowerCase();

    // Single-hop HTTP 301 Permanent Redirects for www, legacy /en/*, and Vietnamese core slugs -> international slugs
    if (request.method === 'GET' || request.method === 'HEAD') {
      const canonicalRedirect = resolveCanonicalSeoRedirect(url);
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

      if (url.pathname === '/api/v1/license/validate' && request.method === 'POST') {
        try {
          const body = (await request.json()) as ValidateRequestBody;
          const headerPub = request.headers.get('X-TP-Public-Key');
          const { statusHttp, payload } = await evaluateLicenseValidation(body, env, headerPub);
          console.log(
            JSON.stringify({
              event: 'ctrader_license_validate',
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
