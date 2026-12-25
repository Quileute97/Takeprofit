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

    return env.ASSETS.fetch(request);
  },
};
