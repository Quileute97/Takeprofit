import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { SITE_ORIGIN } from '../config/site';
import { useI18n } from '../i18n/I18nContext';
import { supabase } from '../lib/supabase';

type AlgoCategory = 'cBot' | 'Indicator' | 'Tool';
type LicenseStatus = 'active' | 'suspended' | 'revoked';
type EnvMode = 'both' | 'live' | 'demo';
type ActiveTab = 'licenses' | 'validator' | 'products' | 'sdk';

interface AlgoProduct {
  id: string;
  name: string;
  category: AlgoCategory;
  version: string;
  timeframe: string;
  description: string;
}

interface MasterKeypairStore {
  publicKeySpkiB64Url: string;
  privateKeyPkcs8B64Url: string;
  createdAt: string;
}

interface SignedPayloadV1 {
  v: 1;
  id: string;
  pid: string;
  acc: string;
  brk: string;
  env: EnvMode;
  plan: string;
  cust?: string;
  maxDev?: number;
  iat: number;
  exp: number;
}

interface ManagedLicenseRecord {
  id: string;
  token: string;
  productId: string;
  customerName: string;
  customerEmail: string;
  accountNumbers: string; // comma-separated or '*'
  brokerConstraint: string; // '*' | 'IC Markets' | 'FxPro' | ...
  environment: EnvMode;
  planLabel: string;
  maxDevices: number;
  boundHwid: string | null;
  status: LicenseStatus;
  issuedAt: string;
  expiresAtEpochSec: number; // 0 = lifetime
  lastCheckAt: string | null;
  notes: string;
}

interface AuditEntry {
  id: string;
  time: string;
  action: string;
  target: string;
  detail: string;
  tone: 'ok' | 'warn' | 'err';
}

const STORAGE_KEYPAIR = 'tp_ctrader_master_keypair_v1';
const STORAGE_PRODUCTS = 'tp_ctrader_products_v1';
const STORAGE_LICENSES = 'tp_ctrader_licenses_v1';
const STORAGE_AUDITS = 'tp_ctrader_audits_v1';

const UNIVERSAL_PRODUCT_CODE = 'TAKEPROFIT_CODE';

const DEFAULT_PRODUCTS: AlgoProduct[] = [
  {
    id: UNIVERSAL_PRODUCT_CODE,
    name: 'TAKEPROFIT Universal Bot Suite (All MT5 EAs & cTrader Algos)',
    category: 'cBot',
    version: '2.0.0',
    timeframe: 'All TFs',
    description:
      'Mã Product Code chung (TAKEPROFIT_CODE) dùng cho toàn bộ hệ sinh thái Bot MT5 (CrossPair MeanReversion, EA) và cTrader (cBot, Indicator, Tool) của TAKEPROFIT.',
  },
  {
    id: 'MACRO_SPREAD_OVERLAY',
    name: 'Multi-Asset Macro & Rate Spread Overlay',
    category: 'Indicator',
    version: '2.4.0',
    timeframe: 'H4 – D1',
    description:
      'Hiển thị trực tiếp đường Fair Value, độ lệch Mispricing Gap (pips/$) và Z-Score từ chênh lệch lợi suất trái phiếu ngay trên biểu đồ cTrader.',
  },
  {
    id: 'GBPUSD_ALCHEMIST',
    name: 'GBP/USD Yield Spread Swing Alchemist',
    category: 'cBot',
    version: '3.1.2',
    timeframe: 'H1 – H4',
    description:
      'cBot giao dịch tự động GBP/USD kết hợp cấu trúc SMC/Liquidity Sweep và bộ lọc hướng đi của Spread UK2Y – US2Y.',
  },
  {
    id: 'XAUUSD_TIPS_SNIPER',
    name: 'XAU/USD Real-Yield & Session Sniper',
    category: 'cBot',
    version: '2.8.0',
    timeframe: 'M15 – H4',
    description:
      'cBot chuyên Vàng theo phiên London/NY với bộ lọc Lợi suất thực US10Y TIPS, tự động dời SL hòa vốn và bảo vệ vị thế.',
  },
  {
    id: 'PROP_RISK_GUARD',
    name: 'Prop-Firm Daily Drawdown & Equity Guard',
    category: 'Tool',
    version: '1.9.5',
    timeframe: 'All TFs',
    description:
      'Công cụ quản trị rủi ro cho tài khoản thi quỹ & cá nhân: khóa mở lệnh mới khi chạm ngưỡng lỗ ngày, cảnh báo tin tức CPI/FOMC.',
  },
];

function uint8ToBase64Url(bytes: Uint8Array): string {
  let bin = '';
  for (let i = 0; i < bytes.length; i++) {
    bin += String.fromCharCode(bytes[i]);
  }
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function base64UrlToUint8(b64url: string): Uint8Array {
  const padded = b64url.replace(/-/g, '+').replace(/_/g, '/');
  const padLen = (4 - (padded.length % 4)) % 4;
  const bin = atob(padded + '='.repeat(padLen));
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) {
    out[i] = bin.charCodeAt(i);
  }
  return out;
}

function generateShortLicenseId(prefix = 'TP'): string {
  const buf = new Uint8Array(4);
  crypto.getRandomValues(buf);
  const hex = Array.from(buf)
    .map((b) => b.toString(16).padStart(2, '0').toUpperCase())
    .join('');
  return `${prefix}-${hex.slice(0, 4)}-${hex.slice(4, 8)}`;
}

async function createEcdsaKeypair(): Promise<MasterKeypairStore> {
  const kp = await crypto.subtle.generateKey(
    { name: 'ECDSA', namedCurve: 'P-256' },
    true,
    ['sign', 'verify']
  );
  const spki = await crypto.subtle.exportKey('spki', kp.publicKey);
  const pkcs8 = await crypto.subtle.exportKey('pkcs8', kp.privateKey);
  return {
    publicKeySpkiB64Url: uint8ToBase64Url(new Uint8Array(spki)),
    privateKeyPkcs8B64Url: uint8ToBase64Url(new Uint8Array(pkcs8)),
    createdAt: new Date().toISOString(),
  };
}

async function signLicensePayload(
  payload: SignedPayloadV1,
  privateKeyPkcs8B64Url: string
): Promise<string> {
  const pkBytes = base64UrlToUint8(privateKeyPkcs8B64Url);
  const privKey = await crypto.subtle.importKey(
    'pkcs8',
    pkBytes.buffer as ArrayBuffer,
    { name: 'ECDSA', namedCurve: 'P-256' },
    false,
    ['sign']
  );
  const bodyB64 = uint8ToBase64Url(new TextEncoder().encode(JSON.stringify(payload)));
  const signingInput = `TPLK1.${bodyB64}`;
  const sigBuf = await crypto.subtle.sign(
    { name: 'ECDSA', hash: 'SHA-256' },
    privKey,
    new TextEncoder().encode(signingInput)
  );
  return `${signingInput}.${uint8ToBase64Url(new Uint8Array(sigBuf))}`;
}

async function verifyTokenLocally(
  token: string,
  publicKeySpkiB64Url: string
): Promise<{ ok: true; payload: SignedPayloadV1 } | { ok: false; code: string }> {
  const parts = token.trim().split('.');
  if (parts.length !== 3 || parts[0] !== 'TPLK1') {
    return { ok: false, code: 'BAD_TOKEN_FORMAT' };
  }
  try {
    const spkiBytes = base64UrlToUint8(publicKeySpkiB64Url);
    const pubKey = await crypto.subtle.importKey(
      'spki',
      spkiBytes.buffer as ArrayBuffer,
      { name: 'ECDSA', namedCurve: 'P-256' },
      false,
      ['verify']
    );
    const valid = await crypto.subtle.verify(
      { name: 'ECDSA', hash: 'SHA-256' },
      pubKey,
      base64UrlToUint8(parts[2]).buffer as ArrayBuffer,
      new TextEncoder().encode(`${parts[0]}.${parts[1]}`)
    );
    if (!valid) return { ok: false, code: 'SIGNATURE_MISMATCH' };
    const payload = JSON.parse(
      new TextDecoder().decode(base64UrlToUint8(parts[1]))
    ) as SignedPayloadV1;
    return { ok: true, payload };
  } catch {
    return { ok: false, code: 'CRYPTO_VERIFY_ERROR' };
  }
}

function buildCSharpSdkSnippet(productId: string, publicKeySpki: string): string {
  return `// ============================================================================
// TAKEPROFIT.CLOUD — cTrader Automate (.NET 6) Official License Guard SDK v2
// Product ID : ${productId}
// Endpoint   : ${SITE_ORIGIN}/api/v1/license/validate
// Security   : AccessRights.None + Local ECDSA P-256 Verify + Async Heartbeat
// Safety Rule: Blocks NEW entries on expiry; NEVER force-closes open positions!
// Packaging  : Export .algo with "Hide Source Code" enabled before distribution
// ============================================================================

using System;
using System.Linq;
using System.Security.Cryptography;
using System.Text;
using System.Text.Json;
using cAlgo.API;

namespace cAlgo.Robots
{
    // AccessRights.None: No scary "Full Access" warning & 100% cTrader Cloud compatible
    [Robot(TimeZone = TimeZones.UTC, AccessRights = AccessRights.None)]
    public class TakeProfitProtectedBot : Robot
    {
        [Parameter("TAKEPROFIT License Key", Group = "1. License Protection", DefaultValue = "PASTE_YOUR_TPLK1_KEY_HERE")]
        public string LicenseKey { get; set; }

        private const string ApiBaseUrl = "${SITE_ORIGIN}/api/v1";
        private const string ProductCode = "${productId}";
        private const string IssuerPublicKey = "${publicKeySpki}";

        private bool _isLicenseAuthorized = false;
        private DateTime _graceValidUntilUtc = DateTime.MinValue;
        private readonly string _instanceId = Guid.NewGuid().ToString("N");

        // TRADING SAFETY FLAG: Check this before ExecuteMarketOrder / PlaceLimitOrder
        public bool CanOpenNewPositions => _isLicenseAuthorized || DateTime.UtcNow <= _graceValidUntilUtc;

        protected override void OnStart()
        {
            // 1. Fast synchronous check on startup (local ECDSA P-256 + online Edge API)
            var ok = ValidateLicenseSync(isHeartbeat: false);
            if (!ok)
            {
                Print("[TAKEPROFIT LICENSE] Chưa kích hoạt hoặc đã hết hạn. Bot dừng mở lệnh mới nhưng vẫn bảo vệ các lệnh đang chạy.");
            }

            // 2. Non-blocking periodic 15-minute heartbeat (never freezes OnTick/OnBar)
            Timer.Start(TimeSpan.FromMinutes(15));
        }

        protected override void OnTimer()
        {
            ValidateLicenseAsync(isHeartbeat: true);
        }

        protected override void OnBar()
        {
            // 1. Always manage trailing stop / risk protection on EXISTING positions first
            ManageExistingOpenPositionsSafely();

            // 2. Gate NEW trade entries strictly behind license authorization
            if (!CanOpenNewPositions)
                return;

            // ---> Place your strategy entry logic here <---
        }

        private void ManageExistingOpenPositionsSafely()
        {
            // Existing positions keep their SL/TP & risk management active even if license expires
        }

        private HttpRequest BuildValidationRequest(bool isHeartbeat)
        {
            var endpoint = isHeartbeat ? "/license/heartbeat" : "/license/validate";
            var payloadObj = new
            {
                product_id = ProductCode,
                license_key = (LicenseKey ?? "").Trim(),
                account_number = Account.Number.ToString(),
                broker = Account.BrokerName ?? "Unknown",
                environment = Account.IsLive ? "live" : "demo",
                instance_id = _instanceId,
                public_key = IssuerPublicKey
            };

            string payloadJson = JsonSerializer.Serialize(payloadObj);
            var request = new HttpRequest(new Uri(ApiBaseUrl + endpoint))
            {
                Method = HttpMethod.Post,
                Body = payloadJson
            };
            request.Headers.Add("Content-Type", "application/json");
            request.Headers.Add("X-TP-Public-Key", IssuerPublicKey);
            return request;
        }

        private bool ValidateLicenseSync(bool isHeartbeat)
        {
            if (!VerifySignedTokenLocally((LicenseKey ?? "").Trim(), out string localErr))
            {
                MarkInactive(localErr, revokeGrace: true);
                return false;
            }

            try
            {
                var response = Http.Send(BuildValidationRequest(isHeartbeat));
                return ProcessValidationResponse(response);
            }
            catch (Exception ex)
            {
                // Network outage: honor 24h signed grace window if previously authorized
                Print($"[TAKEPROFIT LICENSE] Network warning (Grace active={CanOpenNewPositions}): {ex.Message}");
                return CanOpenNewPositions;
            }
        }

        private void ValidateLicenseAsync(bool isHeartbeat)
        {
            if (!VerifySignedTokenLocally((LicenseKey ?? "").Trim(), out string localErr))
            {
                MarkInactive(localErr, revokeGrace: true);
                return;
            }

            try
            {
                Http.SendAsync(BuildValidationRequest(isHeartbeat), response =>
                {
                    BeginInvokeOnMainThread(() => ProcessValidationResponse(response));
                });
            }
            catch (Exception ex)
            {
                Print($"[TAKEPROFIT LICENSE] Async heartbeat warning (Grace active={CanOpenNewPositions}): {ex.Message}");
            }
        }

        private bool ProcessValidationResponse(HttpResponse response)
        {
            if (response == null)
                return CanOpenNewPositions;

            string json = response.Body ?? "";
            try
            {
                if (response.StatusCode == 200 && !string.IsNullOrWhiteSpace(json))
                {
                    using var doc = JsonDocument.Parse(json);
                    if (doc.RootElement.TryGetProperty("valid", out var validProp) && validProp.GetBoolean())
                    {
                        _isLicenseAuthorized = true;
                        _graceValidUntilUtc = DateTime.UtcNow.AddHours(24); // 24h offline grace cache
                        Chart.DrawStaticText("TP_LIC_HUD", $"✓ TAKEPROFIT LICENSE ACTIVE ({ProductCode})",
                            VerticalAlignment.Top, HorizontalAlignment.Right, Color.LightGreen);
                        return true;
                    }
                }

                bool revoked = false;
                if (!string.IsNullOrWhiteSpace(json))
                {
                    using var errDoc = JsonDocument.Parse(json);
                    if (errDoc.RootElement.TryGetProperty("code", out var codeProp))
                    {
                        revoked = string.Equals(codeProp.GetString(), "LICENSE_REVOKED", StringComparison.OrdinalIgnoreCase);
                    }
                }

                MarkInactive($"HTTP {response.StatusCode}: {json}", revokeGrace: revoked);
                return false;
            }
            catch (Exception ex)
            {
                Print($"[TAKEPROFIT LICENSE] Response parse warning (Grace active={CanOpenNewPositions}): {ex.Message}");
                return CanOpenNewPositions;
            }
        }

        private void MarkInactive(string reason, bool revokeGrace)
        {
            if (revokeGrace)
                _graceValidUntilUtc = DateTime.MinValue;

            _isLicenseAuthorized = false;
            Chart.DrawStaticText("TP_LIC_HUD", "⚠ LICENSE INACTIVE / EXPIRED — NEW ORDERS PAUSED",
                VerticalAlignment.Top, HorizontalAlignment.Right, Color.Coral);
            Print($"[TAKEPROFIT LICENSE] {reason}");
        }

        // Anti-bypass: Locally verify ECDSA P-256 signature & claims before trusting any HTTP response
        private bool VerifySignedTokenLocally(string token, out string error)
        {
            error = "";
            if (string.IsNullOrWhiteSpace(token))
            {
                error = "MISSING_LICENSE_KEY";
                return false;
            }

            // Allow official sandbox demo key for online testing
            if (token.StartsWith("ALG-DEMO", StringComparison.OrdinalIgnoreCase) && token.Length >= 10)
                return true;

            var parts = token.Split('.');
            if (parts.Length != 3 || parts[0] != "TPLK1")
            {
                error = "BAD_TOKEN_FORMAT (Expected TPLK1.<payload>.<sig>)";
                return false;
            }

            try
            {
                byte[] pubKeyBytes = Base64UrlDecode(IssuerPublicKey);
                byte[] signedBytes = Encoding.UTF8.GetBytes($"{parts[0]}.{parts[1]}");
                byte[] sigBytes = Base64UrlDecode(parts[2]);

                using var ecdsa = ECDsa.Create();
                ecdsa.ImportSubjectPublicKeyInfo(pubKeyBytes, out _);

                bool sigValid = ecdsa.VerifyData(
                    signedBytes,
                    sigBytes,
                    HashAlgorithmName.SHA256,
                    DSASignatureFormat.IeeeP1363FixedFieldConcatenation);

                if (!sigValid)
                {
                    error = "ECDSA_SIGNATURE_INVALID (Local cryptographic verification failed)";
                    return false;
                }

                string payloadJson = Encoding.UTF8.GetString(Base64UrlDecode(parts[1]));
                using var doc = JsonDocument.Parse(payloadJson);
                var root = doc.RootElement;

                string pid = root.TryGetProperty("pid", out var pEl) ? (pEl.GetString() ?? "") : "";
                if (pid != "*" && !string.Equals(pid, ProductCode, StringComparison.OrdinalIgnoreCase))
                {
                    error = $"PRODUCT_MISMATCH (Key is for {pid}, bot is {ProductCode})";
                    return false;
                }

                string acc = root.TryGetProperty("acc", out var aEl) ? (aEl.GetString() ?? "") : "";
                if (acc != "*")
                {
                    var allowed = acc.Split(',').Select(s => s.Trim()).Where(s => s.Length > 0);
                    if (!allowed.Contains(Account.Number.ToString()))
                    {
                        error = $"ACCOUNT_MISMATCH (Account {Account.Number} not authorized)";
                        return false;
                    }
                }

                string env = root.TryGetProperty("env", out var eEl) ? (eEl.GetString() ?? "both") : "both";
                string actualEnv = Account.IsLive ? "live" : "demo";
                if (!string.Equals(env, "both", StringComparison.OrdinalIgnoreCase) &&
                    !string.Equals(env, actualEnv, StringComparison.OrdinalIgnoreCase))
                {
                    error = $"ENVIRONMENT_RESTRICTED (Requires {env.ToUpperInvariant()})";
                    return false;
                }

                long exp = root.TryGetProperty("exp", out var expEl) ? expEl.GetInt64() : 0;
                if (exp > 0 && DateTimeOffset.UtcNow.ToUnixTimeSeconds() > exp)
                {
                    error = "LICENSE_EXPIRED (Local expiry check)";
                    return false;
                }

                return true;
            }
            catch (Exception ex)
            {
                error = $"LOCAL_ECDSA_ERROR: {ex.Message}";
                return false;
            }
        }

        private static byte[] Base64UrlDecode(string input)
        {
            string s = input.Trim().Replace('-', '+').Replace('_', '/');
            int pad = (4 - (s.Length % 4)) % 4;
            if (pad > 0) s += new string('=', pad);
            return Convert.FromBase64String(s);
        }
    }
}
`;
}

export const CtraderLicensePage: React.FC<{ embedded?: boolean }> = ({ embedded = false }) => {
  const { lp } = useI18n();

  const [activeTab, setActiveTab] = useState<ActiveTab>('licenses');
  const [toast, setToast] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 3000);
  }, []);

  // Master Keypair, Products, Licenses & Audit Logs
  const [keypair, setKeypair] = useState<MasterKeypairStore | null>(null);
  const [products, setProducts] = useState<AlgoProduct[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_PRODUCTS);
      if (raw) {
        const parsed = JSON.parse(raw) as AlgoProduct[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed.some((p) => p.id === UNIVERSAL_PRODUCT_CODE)
            ? parsed
            : [DEFAULT_PRODUCTS[0], ...parsed];
        }
      }
      return DEFAULT_PRODUCTS;
    } catch {
      return DEFAULT_PRODUCTS;
    }
  });
  const [licenses, setLicenses] = useState<ManagedLicenseRecord[]>([]);
  const [audits, setAudits] = useState<AuditEntry[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_AUDITS);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<
    'all' | 'active' | 'expiring' | 'expired' | 'suspended' | 'revoked'
  >('all');
  const [brokerFilter, setBrokerFilter] = useState<string>('all');

  // Create License Modal
  const [issueOpen, setIssueOpen] = useState(false);
  const [formProductId, setFormProductId] = useState(UNIVERSAL_PRODUCT_CODE);
  const [formCustomerName, setFormCustomerName] = useState('');
  const [formCustomerEmail, setFormCustomerEmail] = useState('');
  const [formAccounts, setFormAccounts] = useState('');
  const [formBroker, setFormBroker] = useState('*');
  const [formEnv, setFormEnv] = useState<EnvMode>('both');
  const [formDurationDays, setFormDurationDays] = useState<number>(365); // 0 = lifetime
  const [formPlanLabel, setFormPlanLabel] = useState('IB Annual (365d)');
  const [formMaxDevices, setFormMaxDevices] = useState(2);
  const [formNotes, setFormNotes] = useState('');

  // Rebind & Extend Modals
  const [rebindTarget, setRebindTarget] = useState<ManagedLicenseRecord | null>(null);
  const [rebindAccountsVal, setRebindAccountsVal] = useState('');
  const [rebindBrokerVal, setRebindBrokerVal] = useState('*');

  const [extendTarget, setExtendTarget] = useState<ManagedLicenseRecord | null>(null);
  const [extendDaysVal, setExtendDaysVal] = useState<number>(30);

  // New Product Form
  const [newProdId, setNewProdId] = useState('');
  const [newProdName, setNewProdName] = useState('');
  const [newProdCategory, setNewProdCategory] = useState<AlgoCategory>('cBot');
  const [newProdVersion, setNewProdVersion] = useState('1.0.0');
  const [newProdTf, setNewProdTf] = useState('H1 – H4');
  const [newProdDesc, setNewProdDesc] = useState('');

  // Live Validator & Heartbeat Simulator State
  const [testKey, setTestKey] = useState('');
  const [testProductId, setTestProductId] = useState(UNIVERSAL_PRODUCT_CODE);
  const [testAccountNum, setTestAccountNum] = useState('5019201');
  const [testBroker, setTestBroker] = useState('IC Markets');
  const [testEnv, setTestEnv] = useState<'live' | 'demo'>('live');
  const [validating, setValidating] = useState(false);
  const [validationOutput, setValidationOutput] = useState<{
    httpStatus: number;
    latencyMs: number;
    source: 'cloudflare-edge-api' | 'local-webcrypto';
    body: Record<string, unknown>;
  } | null>(null);

  // SDK Selected Product & Platform (MT5 MQL5 / cTrader C#)
  const [sdkProductId, setSdkProductId] = useState(UNIVERSAL_PRODUCT_CODE);
  const [sdkLang, setSdkLang] = useState<'mql5' | 'csharp'>('mql5');

  const buildMql5SdkSnippet = (prodId: string, pubKey: string) => {
    const safeProd = prodId || UNIVERSAL_PRODUCT_CODE;
    return `//+------------------------------------------------------------------+
//| TakeProfitLicenseGuard_${safeProd}.mqh
//| TAKEPROFIT Universal Bot License Guard for MetaTrader 5 (MQL5)
//| Product Code: ${safeProd}
//| Endpoint: ${SITE_ORIGIN}/api/v1/license/validate
//+------------------------------------------------------------------+
// MT5 Setup: Tools -> Options (Ctrl+O) -> Expert Advisors ->
//   [x] Allow WebRequest for listed URL:
//   Add: ${SITE_ORIGIN}
//+------------------------------------------------------------------+
#property strict

input string InpLicenseKey = "ALG-DEMO-TRIAL14"; // TAKEPROFIT License Key

const string TP_PRODUCT_CODE = "${safeProd}";
const string TP_VALIDATE_URL = "${SITE_ORIGIN}/api/v1/license/validate";
const string TP_PUBLIC_KEY   = "${pubKey || '<PASTE_ECDSA_PUBLIC_KEY>'}";

bool     g_tpLicenseValid   = false;
datetime g_tpLastCheckTime  = 0;
string   g_tpLicenseMessage = "Not checked";

bool TP_ValidateLicense()
{
   string accountNum = IntegerToString((long)AccountInfoInteger(ACCOUNT_LOGIN));
   string brokerName = AccountInfoString(ACCOUNT_COMPANY);
   string envMode    = (AccountInfoInteger(ACCOUNT_TRADE_MODE) == ACCOUNT_TRADE_MODE_REAL) ? "live" : "demo";

   string jsonBody = StringFormat(
      "{\\"product_id\\":\\"%s\\",\\"license_key\\":\\"%s\\",\\"account_number\\":\\"%s\\",\\"broker\\":\\"%s\\",\\"environment\\":\\"%s\\",\\"public_key\\":\\"%s\\"}",
      TP_PRODUCT_CODE, InpLicenseKey, accountNum, brokerName, envMode, TP_PUBLIC_KEY
   );

   char postData[];
   StringToCharArray(jsonBody, postData, 0, StringLen(jsonBody));

   char   resultData[];
   string resultHeaders;
   string reqHeaders = "Content-Type: application/json\\r\\nX-TP-Public-Key: " + TP_PUBLIC_KEY + "\\r\\n";

   ResetLastError();
   int httpCode = WebRequest("POST", TP_VALIDATE_URL, reqHeaders, 8000, postData, resultData, resultHeaders);
   if(httpCode == -1)
   {
      int err = GetLastError();
      g_tpLicenseMessage = "WebRequest blocked (Error " + IntegerToString(err) + "). Add " + "${SITE_ORIGIN}" + " in MT5 Options.";
      // 24h Grace Period: keep existing open positions safe if network hiccups
      if(g_tpLastCheckTime > 0 && (TimeCurrent() - g_tpLastCheckTime) < 86400)
         return g_tpLicenseValid;
      return false;
   }

   string resp = CharArrayToString(resultData, 0, ArraySize(resultData));
   bool isAuthorized = (httpCode == 200 && StringFind(resp, "\\"valid\\":true") >= 0);

   g_tpLicenseValid  = isAuthorized;
   g_tpLastCheckTime = TimeCurrent();
   g_tpLicenseMessage = isAuthorized ? "AUTHORIZED (" + TP_PRODUCT_CODE + ")" : "DENIED (HTTP " + IntegerToString(httpCode) + ")";
   Print("[TAKEPROFIT License] ", g_tpLicenseMessage, " | Account=", accountNum, " | Broker=", brokerName);
   return isAuthorized;
}

// Call inside OnInit() and OnTimer() (every 15 minutes):
//   if(!TP_CanOpenNewOrders()) return; // Safety rule: pause new entries only, NEVER force-close open trades!
bool TP_CanOpenNewOrders()
{
   if(g_tpLastCheckTime == 0 || (TimeCurrent() - g_tpLastCheckTime) >= 900)
      TP_ValidateLicense();
   return g_tpLicenseValid;
}
`;
  };

  const downloadMql5File = () => {
    const code = buildMql5SdkSnippet(sdkProductId, keypair?.publicKeySpkiB64Url || '');
    const blob = new Blob([code], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `TakeProfitLicenseGuard_${sdkProductId}.mqh`;
    a.click();
    URL.revokeObjectURL(url);
    showToast(`Đã tải xuống TakeProfitLicenseGuard_${sdkProductId}.mqh!`);
  };

  const pushAudit = useCallback(
    (action: string, target: string, detail: string, tone: AuditEntry['tone'] = 'ok') => {
      const entry: AuditEntry = {
        id: crypto.randomUUID(),
        time: new Date().toLocaleString('vi-VN', { hour12: false }),
        action,
        target,
        detail,
        tone,
      };
      setAudits((prev) => {
        const next = [entry, ...prev].slice(0, 60);
        try {
          localStorage.setItem(STORAGE_AUDITS, JSON.stringify(next));
        } catch {}
        return next;
      });
    },
    []
  );

  // Persist products & licenses (localStorage + Supabase ctrader_licenses cloud sync)
  const saveLicenses = useCallback((next: ManagedLicenseRecord[]) => {
    setLicenses(next);
    try {
      localStorage.setItem(STORAGE_LICENSES, JSON.stringify(next));
    } catch {}
    if (next.length > 0) {
      const rows = next.map((l) => ({
        id: l.id,
        token: l.token,
        product_id: l.productId,
        customer_name: l.customerName,
        customer_email: l.customerEmail,
        account_numbers: l.accountNumbers,
        broker_constraint: l.brokerConstraint,
        environment: l.environment,
        plan_label: l.planLabel,
        max_devices: l.maxDevices,
        bound_hwid: l.boundHwid,
        status: l.status,
        issued_at: l.issuedAt,
        expires_at_epoch_sec: l.expiresAtEpochSec,
        last_check_at: l.lastCheckAt,
        notes: l.notes,
        updated_at: new Date().toISOString(),
      }));
      void supabase
        .from('ctrader_licenses')
        .upsert(rows, { onConflict: 'id' })
        .then(() => {});
    }
  }, []);

  const saveProducts = useCallback((next: AlgoProduct[]) => {
    setProducts(next);
    try {
      localStorage.setItem(STORAGE_PRODUCTS, JSON.stringify(next));
    } catch {}
  }, []);

  // Boot Master ECDSA P-256 Keypair & seed initial signed demo licenses on first visit
  useEffect(() => {
    let cancelled = false;
    (async () => {
      let kp: MasterKeypairStore | null = null;
      try {
        const rawKp = localStorage.getItem(STORAGE_KEYPAIR);
        if (rawKp) kp = JSON.parse(rawKp);
      } catch {}

      if (!kp) {
        kp = await createEcdsaKeypair();
        try {
          localStorage.setItem(STORAGE_KEYPAIR, JSON.stringify(kp));
        } catch {}
      }
      if (cancelled) return;
      setKeypair(kp);

      let existingLics: ManagedLicenseRecord[] | null = null;
      try {
        const rawLics = localStorage.getItem(STORAGE_LICENSES);
        if (rawLics) existingLics = JSON.parse(rawLics);
      } catch {}

      if (existingLics && existingLics.length > 0) {
        setLicenses(existingLics);
        setTestKey(existingLics[0].token);
        setTestProductId(existingLics[0].productId);
        setTestAccountNum(
          existingLics[0].accountNumbers === '*'
            ? '5019201'
            : existingLics[0].accountNumbers.split(',')[0].trim()
        );
        setTestBroker(
          existingLics[0].brokerConstraint === '*'
            ? 'IC Markets'
            : existingLics[0].brokerConstraint
        );
        return;
      }

      // Seed 3 real cryptographically signed ECDSA licenses so user can test immediately
      const nowSec = Math.floor(Date.now() / 1000);
      const seeds: Omit<ManagedLicenseRecord, 'token'>[] = [
        {
          id: 'TP-IC-1001',
          productId: 'MACRO_SPREAD_OVERLAY',
          customerName: 'NGUYEN DAT (IB VIP)',
          customerEmail: 'vip.icmarkets@takeprofit.cloud',
          accountNumbers: '5019201, 5019202',
          brokerConstraint: 'IC Markets',
          environment: 'both',
          planLabel: 'IC Markets IB VIP (365d)',
          maxDevices: 3,
          boundHwid: 'WIN11-CT5-9A82F1',
          status: 'active',
          issuedAt: new Date().toISOString(),
          expiresAtEpochSec: nowSec + 365 * 86400,
          lastCheckAt: new Date().toISOString(),
          notes: 'Miễn phí trọn gói cho tài khoản mở qua cổng IB IC Markets',
        },
        {
          id: 'TP-FX-1002',
          productId: 'GBPUSD_ALCHEMIST',
          customerName: 'Trần Hoàng Nam',
          customerEmail: 'nam.fxpro@gmail.com',
          accountNumbers: '9920415',
          brokerConstraint: 'FxPro',
          environment: 'live',
          planLabel: 'FxPro IB Pro (180d)',
          maxDevices: 2,
          boundHwid: 'WIN11-CT5-3C71B9',
          status: 'active',
          issuedAt: new Date().toISOString(),
          expiresAtEpochSec: nowSec + 180 * 86400,
          lastCheckAt: new Date().toISOString(),
          notes: 'Tài khoản thuộc hệ thống IB FxPro',
        },
        {
          id: 'TP-TRIAL-1003',
          productId: 'XAUUSD_TIPS_SNIPER',
          customerName: 'Lê Quốc Bảo (Trial)',
          customerEmail: 'bao.goldtrader@gmail.com',
          accountNumbers: '*',
          brokerConstraint: '*',
          environment: 'demo',
          planLabel: 'Demo Trial (5d left)',
          maxDevices: 1,
          boundHwid: null,
          status: 'active',
          issuedAt: new Date().toISOString(),
          expiresAtEpochSec: nowSec + 5 * 86400,
          lastCheckAt: null,
          notes: 'Bản dùng thử 5 ngày trên tài khoản Demo mọi sàn',
        },
      ];

      const signedSeeds: ManagedLicenseRecord[] = [];
      for (const s of seeds) {
        const token = await signLicensePayload(
          {
            v: 1,
            id: s.id,
            pid: s.productId,
            acc: s.accountNumbers,
            brk: s.brokerConstraint,
            env: s.environment,
            plan: s.planLabel,
            cust: s.customerName,
            maxDev: s.maxDevices,
            iat: nowSec,
            exp: s.expiresAtEpochSec,
          },
          kp.privateKeyPkcs8B64Url
        );
        signedSeeds.push({ ...s, token });
      }

      if (!cancelled) {
        saveLicenses(signedSeeds);
        setTestKey(signedSeeds[0].token);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [saveLicenses]);

  // Derived License State Helpers
  const nowEpochSec = Math.floor(Date.now() / 1000);

  const computeEffectiveState = useCallback(
    (lic: ManagedLicenseRecord): 'active' | 'expiring' | 'expired' | 'suspended' | 'revoked' => {
      if (lic.status === 'revoked') return 'revoked';
      if (lic.status === 'suspended') return 'suspended';
      if (lic.expiresAtEpochSec > 0 && nowEpochSec > lic.expiresAtEpochSec) return 'expired';
      if (
        lic.expiresAtEpochSec > 0 &&
        lic.expiresAtEpochSec - nowEpochSec <= 7 * 86400
      ) {
        return 'expiring';
      }
      return 'active';
    },
    [nowEpochSec]
  );

  const kpiStats = useMemo(() => {
    let active = 0;
    let ibExclusive = 0;
    let expiring = 0;
    let blocked = 0;

    licenses.forEach((l) => {
      const st = computeEffectiveState(l);
      if (st === 'active' || st === 'expiring') active++;
      if (st === 'expiring') expiring++;
      if (st === 'expired' || st === 'suspended' || st === 'revoked') blocked++;
      if (l.brokerConstraint === 'IC Markets' || l.brokerConstraint === 'FxPro') {
        ibExclusive++;
      }
    });

    return {
      total: licenses.length,
      active,
      ibExclusive,
      expiring,
      blocked,
    };
  }, [computeEffectiveState, licenses]);

  const filteredLicenses = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return licenses.filter((l) => {
      const eff = computeEffectiveState(l);
      if (statusFilter !== 'all' && eff !== statusFilter) return false;
      if (brokerFilter !== 'all' && l.brokerConstraint !== brokerFilter) return false;
      if (!q) return true;
      return (
        l.id.toLowerCase().includes(q) ||
        l.productId.toLowerCase().includes(q) ||
        l.customerName.toLowerCase().includes(q) ||
        l.customerEmail.toLowerCase().includes(q) ||
        l.accountNumbers.toLowerCase().includes(q) ||
        l.brokerConstraint.toLowerCase().includes(q)
      );
    });
  }, [brokerFilter, computeEffectiveState, licenses, searchQuery, statusFilter]);

  // Issue New Signed License Key
  const handleIssueNewLicense = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!keypair) return;

    const cleanCustomer = formCustomerName.trim() || 'Trader';
    const cleanAcc = formAccounts.trim() || '*';
    const prefix =
      formBroker === 'IC Markets'
        ? 'TP-IC84'
        : formBroker === 'FxPro'
        ? 'TP-FX25'
        : 'TP-ALGO';
    const newId = generateShortLicenseId(prefix);
    const iat = Math.floor(Date.now() / 1000);
    const exp = formDurationDays === 0 ? 0 : iat + formDurationDays * 86400;

    const token = await signLicensePayload(
      {
        v: 1,
        id: newId,
        pid: formProductId,
        acc: cleanAcc,
        brk: formBroker,
        env: formEnv,
        plan: formPlanLabel,
        cust: cleanCustomer,
        maxDev: formMaxDevices,
        iat,
        exp,
      },
      keypair.privateKeyPkcs8B64Url
    );

    const record: ManagedLicenseRecord = {
      id: newId,
      token,
      productId: formProductId,
      customerName: cleanCustomer,
      customerEmail: formCustomerEmail.trim() || '—',
      accountNumbers: cleanAcc,
      brokerConstraint: formBroker,
      environment: formEnv,
      planLabel: formPlanLabel,
      maxDevices: formMaxDevices,
      boundHwid: null,
      status: 'active',
      issuedAt: new Date().toISOString(),
      expiresAtEpochSec: exp,
      lastCheckAt: null,
      notes: formNotes.trim(),
    };

    saveLicenses([record, ...licenses]);
    pushAudit(
      'ISSUE_KEY',
      newId,
      `Cấp mới cho ${cleanCustomer} (${formProductId} · TK: ${cleanAcc} · Sàn: ${formBroker})`,
      'ok'
    );
    setIssueOpen(false);
    setFormCustomerName('');
    setFormCustomerEmail('');
    setFormAccounts('');
    setFormNotes('');
    showToast(`Đã ký số & cấp phát License ${newId} thành công!`);
  };

  // Re-sign helper when extending or rebinding account/broker
  const resignExistingRecord = async (
    rec: ManagedLicenseRecord,
    updates: Partial<ManagedLicenseRecord>
  ): Promise<ManagedLicenseRecord> => {
    if (!keypair) return { ...rec, ...updates };
    const merged = { ...rec, ...updates };
    const iat = Math.floor(Date.now() / 1000);
    const token = await signLicensePayload(
      {
        v: 1,
        id: merged.id,
        pid: merged.productId,
        acc: merged.accountNumbers,
        brk: merged.brokerConstraint,
        env: merged.environment,
        plan: merged.planLabel,
        cust: merged.customerName,
        maxDev: merged.maxDevices,
        iat,
        exp: merged.expiresAtEpochSec,
      },
      keypair.privateKeyPkcs8B64Url
    );
    return { ...merged, token };
  };

  const handleConfirmExtend = async () => {
    if (!extendTarget) return;
    const baseSec = Math.max(Math.floor(Date.now() / 1000), extendTarget.expiresAtEpochSec);
    const nextExp = extendDaysVal === 0 ? 0 : baseSec + extendDaysVal * 86400;
    const updated = await resignExistingRecord(extendTarget, {
      expiresAtEpochSec: nextExp,
      status: 'active',
    });
    saveLicenses(licenses.map((l) => (l.id === updated.id ? updated : l)));
    pushAudit(
      'EXTEND_KEY',
      updated.id,
      extendDaysVal === 0
        ? 'Nâng cấp lên bản quyền Trọn đời (Lifetime)'
        : `Gia hạn thêm +${extendDaysVal} ngày (đã cập nhật chữ ký số mới)`,
      'ok'
    );
    setExtendTarget(null);
    showToast(`Đã gia hạn & cấp lại mã Token mới cho ${updated.id}!`);
  };

  const handleConfirmRebind = async () => {
    if (!rebindTarget) return;
    const cleanAcc = rebindAccountsVal.trim() || '*';
    const updated = await resignExistingRecord(rebindTarget, {
      accountNumbers: cleanAcc,
      brokerConstraint: rebindBrokerVal,
      boundHwid: null,
    });
    saveLicenses(licenses.map((l) => (l.id === updated.id ? updated : l)));
    pushAudit(
      'REBIND_ACCOUNT',
      updated.id,
      `Cập nhật Số TK cTrader -> [${cleanAcc}], Sàn -> [${rebindBrokerVal}] & Reset HWID`,
      'warn'
    );
    setRebindTarget(null);
    showToast(`Đã cập nhật liên kết tài khoản cTrader cho ${updated.id}!`);
  };

  const handleToggleSuspend = (lic: ManagedLicenseRecord) => {
    const nextStatus: LicenseStatus = lic.status === 'suspended' ? 'active' : 'suspended';
    saveLicenses(
      licenses.map((l) => (l.id === lic.id ? { ...l, status: nextStatus } : l))
    );
    pushAudit(
      nextStatus === 'suspended' ? 'SUSPEND_KEY' : 'RESUME_KEY',
      lic.id,
      nextStatus === 'suspended' ? 'Tạm khóa bản quyền' : 'Mở khóa hoạt động trở lại',
      nextStatus === 'suspended' ? 'warn' : 'ok'
    );
    showToast(
      nextStatus === 'suspended'
        ? `Đã tạm khóa License ${lic.id}`
        : `Đã kích hoạt lại License ${lic.id}`
    );
  };

  const handleRevoke = (lic: ManagedLicenseRecord) => {
    saveLicenses(
      licenses.map((l) => (l.id === lic.id ? { ...l, status: 'revoked' } : l))
    );
    pushAudit('REVOKE_KEY', lic.id, `Thu hồi vĩnh viễn License của ${lic.customerName}`, 'err');
    showToast(`Đã thu hồi vĩnh viễn License ${lic.id}`);
  };

  const handleResetHwid = (lic: ManagedLicenseRecord) => {
    saveLicenses(
      licenses.map((l) => (l.id === lic.id ? { ...l, boundHwid: null } : l))
    );
    pushAudit('RESET_HWID', lic.id, 'Đã xóa khóa mã máy HWID cũ cho phép kích hoạt máy mới', 'ok');
    showToast(`Đã Reset HWID cho ${lic.id}`);
  };

  // Run Live Validation / Heartbeat against Cloudflare Worker API (with WebCrypto local fallback)
  const runLiveValidation = async (mode: 'validate' | 'heartbeat', override?: Partial<{
    key: string;
    pid: string;
    acc: string;
    brk: string;
    env: 'live' | 'demo';
  }>) => {
    const k = (override?.key ?? testKey).trim();
    const pid = (override?.pid ?? testProductId).trim();
    const acc = (override?.acc ?? testAccountNum).trim();
    const brk = (override?.brk ?? testBroker).trim();
    const envVal = override?.env ?? testEnv;

    if (!k) {
      showToast('Vui lòng nhập hoặc chọn một License Key để kiểm tra!');
      return;
    }

    setValidating(true);
    const t0 = performance.now();
    const revokedIds = licenses
      .filter((l) => l.status === 'revoked' || l.status === 'suspended')
      .map((l) => l.id);

    const reqBody = {
      product_id: pid,
      license_key: k,
      account_number: acc,
      broker: brk,
      environment: envVal,
      instance_id: 'WEB-VALIDATOR-CONSOLE',
      app_version: '2.4.0',
      public_key: keypair?.publicKeySpkiB64Url || '',
      revoked_ids: revokedIds,
    };

    try {
      const endpoint = mode === 'heartbeat' ? '/api/v1/license/heartbeat' : '/api/v1/license/validate';
      const resp = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-TP-Public-Key': keypair?.publicKeySpkiB64Url || '',
        },
        body: JSON.stringify(reqBody),
      });

      const ct = resp.headers.get('content-type') || '';
      if (ct.includes('application/json')) {
        const json = (await resp.json()) as Record<string, unknown>;
        const latencyMs = Math.round(performance.now() - t0);
        setValidationOutput({
          httpStatus: resp.status,
          latencyMs,
          source: 'cloudflare-edge-api',
          body: json,
        });
        pushAudit(
          mode === 'heartbeat' ? 'HEARTBEAT_API' : 'VALIDATE_API',
          String(json.license_id || pid),
          `Edge API (${resp.status} · ${latencyMs}ms): ${String(json.code || '')}`,
          json.valid ? 'ok' : 'err'
        );
        setValidating(false);
        return;
      }
      throw new Error('Local Vite dev fallback');
    } catch {
      // Local WebCrypto verification fallback when running `npm run dev` without Worker proxy
      const latencyMs = Math.max(1, Math.round(performance.now() - t0));
      if (keypair && k.startsWith('TPLK1.')) {
        const res = await verifyTokenLocally(k, keypair.publicKeySpkiB64Url);
        if (!res.ok) {
          setValidationOutput({
            httpStatus: 403,
            latencyMs,
            source: 'local-webcrypto',
            body: {
              valid: false,
              status: 'invalid',
              code: res.code,
              message: 'Chữ ký số ECDSA P-256 không hợp lệ.',
            },
          });
        } else {
          const p = res.payload;
          const nowS = Math.floor(Date.now() / 1000);
          const isRevoked = revokedIds.includes(p.id);
          const prodOk = p.pid === '*' || p.pid.toUpperCase() === pid.toUpperCase();
          const accOk =
            p.acc === '*' ||
            p.acc
              .split(',')
              .map((s) => s.trim())
              .includes(acc);
          const brkOk =
            p.brk === '*' ||
            brk.toLowerCase().replace(/\s+/g, '').includes(p.brk.toLowerCase().replace(/\s+/g, ''));
          const expOk = p.exp === 0 || nowS <= p.exp;

          const allOk = !isRevoked && prodOk && accOk && brkOk && expOk;
          const code = isRevoked
            ? 'LICENSE_REVOKED'
            : !prodOk
            ? 'PRODUCT_MISMATCH'
            : !accOk
            ? 'ACCOUNT_MISMATCH'
            : !brkOk
            ? 'BROKER_RESTRICTED'
            : !expOk
            ? 'LICENSE_EXPIRED'
            : 'AUTHORIZED';

          setValidationOutput({
            httpStatus: allOk ? 200 : 403,
            latencyMs,
            source: 'local-webcrypto',
            body: {
              valid: allOk,
              status: allOk ? 'active' : code.toLowerCase(),
              code,
              license_id: p.id,
              plan: p.plan,
              product_id: pid,
              account_number: acc,
              broker: brk,
              can_open_new_positions: allOk,
              expires_at:
                p.exp === 0 ? 'LIFETIME' : new Date(p.exp * 1000).toISOString(),
              server_time: new Date().toISOString(),
            },
          });
        }
      } else {
        setValidationOutput({
          httpStatus: 403,
          latencyMs,
          source: 'local-webcrypto',
          body: {
            valid: false,
            code: 'INVALID_LICENSE',
            message: 'Mã License không đúng chuẩn chữ ký số TPLK1.',
          },
        });
      }
      setValidating(false);
    }
  };

  // Add New Product
  const handleAddProduct = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanId = newProdId
      .trim()
      .toUpperCase()
      .replace(/[^A-Z0-9_]/g, '_');
    if (!cleanId || !newProdName.trim()) {
      showToast('Vui lòng nhập Mã Product ID và Tên sản phẩm!');
      return;
    }
    if (products.some((p) => p.id === cleanId)) {
      showToast(`Mã sản phẩm ${cleanId} đã tồn tại!`);
      return;
    }
    const item: AlgoProduct = {
      id: cleanId,
      name: newProdName.trim(),
      category: newProdCategory,
      version: newProdVersion.trim() || '1.0.0',
      timeframe: newProdTf.trim() || 'All TFs',
      description: newProdDesc.trim() || 'cTrader Automate Algo / Tool được bảo vệ bản quyền bởi TAKEPROFIT.',
    };
    saveProducts([...products, item]);
    setNewProdId('');
    setNewProdName('');
    setNewProdDesc('');
    pushAudit('CREATE_PRODUCT', cleanId, `Thêm sản phẩm ${item.name} (${item.category})`, 'ok');
    showToast(`Đã thêm sản phẩm ${cleanId} vào hệ thống!`);
  };

  // Export CSV & Backup JSON
  const exportLicensesCsv = () => {
    const header =
      'LicenseID,ProductID,Customer,Email,cTraderAccounts,BrokerConstraint,Environment,Plan,Status,ExpiresAt,Token';
    const rows = licenses.map((l) => {
      const expStr =
        l.expiresAtEpochSec === 0
          ? 'LIFETIME'
          : new Date(l.expiresAtEpochSec * 1000).toISOString().slice(0, 10);
      return [
        l.id,
        l.productId,
        `"${l.customerName.replace(/"/g, '""')}"`,
        l.customerEmail,
        `"${l.accountNumbers}"`,
        l.brokerConstraint,
        l.environment,
        `"${l.planLabel}"`,
        computeEffectiveState(l),
        expStr,
        l.token,
      ].join(',');
    });
    const blob = new Blob([[header, ...rows].join('\n')], {
      type: 'text/csv;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `takeprofit_ctrader_licenses_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast(`Đã xuất ${licenses.length} License ra file CSV!`);
  };

  const exportVaultBackupJson = () => {
    const backup = {
      exportedAt: new Date().toISOString(),
      platform: 'https://takeprofit.cloud',
      keypair,
      products,
      licenses,
    };
    const blob = new Blob([JSON.stringify(backup, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `takeprofit_license_vault_backup_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Đã tải xuống bản sao lưu Vault JSON (bao gồm Master Keypair & Licenses)!');
  };

  const handleImportVaultJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (parsed.keypair?.publicKeySpkiB64Url && parsed.keypair?.privateKeyPkcs8B64Url) {
          setKeypair(parsed.keypair);
          localStorage.setItem(STORAGE_KEYPAIR, JSON.stringify(parsed.keypair));
        }
        if (Array.isArray(parsed.products)) saveProducts(parsed.products);
        if (Array.isArray(parsed.licenses)) saveLicenses(parsed.licenses);
        pushAudit('RESTORE_VAULT', 'VAULT_JSON', 'Khôi phục dữ liệu Vault & Master Keypair từ file JSON', 'warn');
        showToast('Đã khôi phục dữ liệu License Vault thành công!');
      } catch {
        showToast('File JSON không hợp lệ!');
      }
    };
    reader.readAsText(file);
  };

  const downloadCSharpFile = () => {
    const code = buildCSharpSdkSnippet(sdkProductId, keypair?.publicKeySpkiB64Url || '');
    const blob = new Blob([code], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `TakeProfitLicenseGuard_${sdkProductId}.cs`;
    a.click();
    URL.revokeObjectURL(url);
    showToast(`Đã tải xuống TakeProfitLicenseGuard_${sdkProductId}.cs!`);
  };

  const copyText = async (txt: string, label: string) => {
    try {
      await navigator.clipboard.writeText(txt);
      showToast(`Đã sao chép ${label}!`);
    } catch {}
  };

  return (
    <div className={embedded ? 'pb-6' : 'min-h-screen pb-16 pt-24 sm:pt-28'}>
      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 rounded-xl border border-[#00e5ff]/45 bg-[#121826] px-4 py-3 font-mono text-xs font-semibold text-cyan-100 shadow-2xl">
          ✓ {toast}
        </div>
      )}

      <div className={embedded ? 'space-y-6' : 'mx-auto max-w-[1360px] space-y-6 px-4 sm:px-7'}>
        {/* TOP HEADER BANNER */}
        <div className="glass relative overflow-hidden p-6 sm:p-8" style={{ borderRadius: 28 }}>
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(45% 110% at 0% 0%, rgba(0, 229, 255, 0.14), transparent 70%), radial-gradient(45% 100% at 100% 100%, rgba(0, 230, 118, 0.12), transparent 70%)',
            }}
          />
          <div className="relative flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#00e676]/35 bg-[#00e676]/15 px-3 py-1 font-mono text-[11px] font-bold text-[#00e676]">
                  <span className="h-2 w-2 animate-pulse rounded-full bg-[#00e676]" />
                  ECDSA P-256 CRYPTOGRAPHIC LICENSE SERVER
                </span>
                <span className="rounded-full border border-tint/15 bg-tint/[0.04] px-3 py-1 font-mono text-[11px] text-soft">
                  cTrader Desktop 4.x / 5.x (.NET 6)
                </span>
              </div>
              <h1 className="text-grad tight font-display text-2xl font-extrabold sm:text-4xl">
                Quản Lý Bản Quyền License Key — cTrader Algo &amp; Tool
              </h1>
              <p className="max-w-3xl text-sm leading-relaxed text-muted">
                Cấp phát mã bản quyền ký số bất đối xứng <strong className="text-soft">ECDSA P-256</strong>, khóa theo{' '}
                <strong className="text-soft">Số tài khoản cTrader</strong> &amp; <strong className="text-soft">Sàn Đối tác IB (IC Markets / FxPro)</strong>, kiểm tra trực tuyến qua Edge API{' '}
                <code className="rounded bg-tint/[0.06] px-1.5 py-0.5 font-mono text-xs text-accent">
                  {SITE_ORIGIN}/api/v1/license/validate
                </code>{' '}
                và xuất mã C# tích hợp ngay vào cBot / Indicator.
              </p>
            </div>

            <div className="flex shrink-0 flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setActiveTab('licenses');
                  setIssueOpen(true);
                }}
                className="btn btn-primary cursor-pointer !px-5 !py-3 !text-sm"
              >
                + Cấp Phát License Key Mới
              </button>
              <button
                type="button"
                onClick={exportVaultBackupJson}
                className="btn btn-ghost cursor-pointer !px-4 !py-3 !text-xs"
              >
                Sao lưu JSON
              </button>
              <label className="btn btn-ghost cursor-pointer !px-4 !py-3 !text-xs">
                Khôi phục JSON
                <input
                  type="file"
                  accept="application/json"
                  onChange={handleImportVaultJson}
                  className="hidden"
                />
              </label>
            </div>
          </div>

          {/* 5 KPI CARDS */}
          <div className="relative mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            <div className="rounded-2xl border border-line bg-bg/60 p-4">
              <span className="text-xs text-muted">Tổng số License</span>
              <strong className="num mt-1 block font-display text-2xl font-extrabold text-strong">
                {kpiStats.total}
              </strong>
              <span className="font-mono text-[11px] text-faint">{products.length} sản phẩm Algo/Tool</span>
            </div>
            <div className="rounded-2xl border border-line bg-bg/60 p-4">
              <span className="text-xs text-muted">Đang hoạt động</span>
              <strong className="num mt-1 block font-display text-2xl font-extrabold text-[#00e676]">
                {kpiStats.active}
              </strong>
              <span className="font-mono text-[11px] text-[#00e676]/80">Cho phép mở lệnh mới</span>
            </div>
            <div className="rounded-2xl border border-line bg-bg/60 p-4">
              <span className="text-xs text-muted">Gói Đối tác IB (IC / FxPro)</span>
              <strong className="num mt-1 block font-display text-2xl font-extrabold text-accent">
                {kpiStats.ibExclusive}
              </strong>
              <span className="font-mono text-[11px] text-faint">Ràng buộc đúng sàn IB</span>
            </div>
            <div className="rounded-2xl border border-line bg-bg/60 p-4">
              <span className="text-xs text-muted">Sắp hết hạn (≤ 7 ngày)</span>
              <strong className="num mt-1 block font-display text-2xl font-extrabold text-amber-400">
                {kpiStats.expiring}
              </strong>
              <span className="font-mono text-[11px] text-faint">Cần nhắc gia hạn</span>
            </div>
            <div className="col-span-2 rounded-2xl border border-line bg-bg/60 p-4 sm:col-span-1">
              <span className="text-xs text-muted">Hết hạn / Khóa / Thu hồi</span>
              <strong className="num mt-1 block font-display text-2xl font-extrabold text-rose-400">
                {kpiStats.blocked}
              </strong>
              <span className="font-mono text-[11px] text-faint">Chặn lệnh mới an toàn</span>
            </div>
          </div>
        </div>

        {/* 4-TAB MODULE SWITCHER */}
        <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-line bg-card p-1.5">
          {(
            [
              { id: 'licenses', label: `🔑 Quản lý & Cấp phát Key (${licenses.length})` },
              { id: 'validator', label: '⚡ Kiểm tra Live & Heartbeat API' },
              { id: 'products', label: `🤖 Sản phẩm Algo / Tool (${products.length})` },
              { id: 'sdk', label: '💻 Tích hợp C# cTrader & Khóa Ký Số' },
            ] as const
          ).map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`cursor-pointer rounded-xl px-4 py-2.5 font-display text-xs font-bold transition sm:text-sm ${
                  active
                    ? 'bg-inverse text-on-inverse shadow'
                    : 'text-soft hover:bg-tint/[0.05] hover:text-strong'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* ===================================================================== */}
        {/* TAB 1: LICENSE MANAGEMENT & ISSUANCE                                  */}
        {/* ===================================================================== */}
        {activeTab === 'licenses' && (
          <div className="space-y-5">
            {/* Search, Filter & CSV Export Bar */}
            <div className="glass flex flex-col justify-between gap-3 p-4 lg:flex-row lg:items-center">
              <div className="flex flex-1 flex-wrap items-center gap-2">
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Tìm mã License, Số TK cTrader (VD: 5019201), tên khách, email..."
                  className="min-w-[240px] flex-1 rounded-xl border border-line bg-bg/70 px-3.5 py-2 text-xs text-strong outline-none focus:border-accent sm:text-sm"
                />
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)}
                  className="rounded-xl border border-line bg-bg/70 px-3 py-2 text-xs font-semibold text-strong outline-none focus:border-accent"
                >
                  <option value="all">Mọi trạng thái</option>
                  <option value="active">Đang hoạt động (Active)</option>
                  <option value="expiring">Sắp hết hạn (≤ 7 ngày)</option>
                  <option value="expired">Đã hết hạn (Expired)</option>
                  <option value="suspended">Tạm khóa (Suspended)</option>
                  <option value="revoked">Đã thu hồi (Revoked)</option>
                </select>
                <select
                  value={brokerFilter}
                  onChange={(e) => setBrokerFilter(e.target.value)}
                  className="rounded-xl border border-line bg-bg/70 px-3 py-2 text-xs font-semibold text-strong outline-none focus:border-accent"
                >
                  <option value="all">Tất cả sàn (Brokers)</option>
                  <option value="*">Không giới hạn sàn (*)</option>
                  <option value="IC Markets">Chỉ IC Markets (IB)</option>
                  <option value="FxPro">Chỉ FxPro (IB)</option>
                  <option value="Pepperstone">Pepperstone</option>
                  <option value="Tickmill">Tickmill</option>
                </select>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={exportLicensesCsv}
                  className="cursor-pointer rounded-xl border border-[#00e676]/40 bg-[#00e676]/15 px-3.5 py-2 font-mono text-xs font-bold text-[#00e676] transition hover:bg-[#00e676]/25"
                >
                  ↓ Xuất CSV
                </button>
                <button
                  type="button"
                  onClick={() => setIssueOpen(true)}
                  className="cursor-pointer rounded-xl bg-brand px-4 py-2 font-display text-xs font-bold text-white transition hover:opacity-90"
                >
                  + Tạo License
                </button>
              </div>
            </div>

            {/* Licenses Table */}
            <div className="glass overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[1040px] border-collapse text-left text-xs sm:text-sm">
                  <thead>
                    <tr className="border-b border-line bg-tint/[0.03] font-mono text-[11px] font-bold tracking-wider text-muted uppercase">
                      <th className="px-4 py-3.5">Mã Định Danh &amp; Token</th>
                      <th className="px-4 py-3.5">Sản Phẩm Algo / Tool</th>
                      <th className="px-4 py-3.5">Khách Hàng</th>
                      <th className="px-4 py-3.5">Số TK cTrader &amp; Sàn</th>
                      <th className="px-4 py-3.5">Thời Hạn</th>
                      <th className="px-4 py-3.5">Trạng Thái</th>
                      <th className="px-4 py-3.5 text-right">Thao Tác Quản Trị</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {filteredLicenses.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="px-4 py-12 text-center text-muted">
                          Không có License Key nào khớp bộ lọc hiện tại.
                        </td>
                      </tr>
                    ) : (
                      filteredLicenses.map((lic) => {
                        const eff = computeEffectiveState(lic);
                        const prod = products.find((p) => p.id === lic.productId);
                        const remDays =
                          lic.expiresAtEpochSec === 0
                            ? null
                            : Math.ceil((lic.expiresAtEpochSec - nowEpochSec) / 86400);

                        const badgeMap = {
                          active: {
                            label: 'ACTIVE',
                            cls: 'border-[#00e676]/40 bg-[#00e676]/15 text-[#00e676]',
                          },
                          expiring: {
                            label: `SẮP HẾT (${Math.max(0, remDays ?? 0)}d)`,
                            cls: 'border-amber-400/40 bg-amber-400/15 text-amber-300',
                          },
                          expired: {
                            label: 'EXPIRED',
                            cls: 'border-rose-400/40 bg-rose-500/15 text-rose-300',
                          },
                          suspended: {
                            label: 'SUSPENDED',
                            cls: 'border-orange-400/40 bg-orange-500/15 text-orange-300',
                          },
                          revoked: {
                            label: 'REVOKED',
                            cls: 'border-slate-600 bg-slate-800 text-slate-400',
                          },
                        }[eff];

                        return (
                          <tr key={lic.id} className="transition hover:bg-tint/[0.025]">
                            {/* Col 1: ID + Copy Signed Token */}
                            <td className="px-4 py-3.5 align-top">
                              <div className="font-mono font-bold text-strong">{lic.id}</div>
                              <div className="mt-1 flex items-center gap-1.5">
                                <code className="max-w-[145px] truncate rounded bg-tint/[0.06] px-1.5 py-0.5 font-mono text-[10.5px] text-accent">
                                  {lic.token}
                                </code>
                                <button
                                  type="button"
                                  onClick={() => copyText(lic.token, `License Key ${lic.id}`)}
                                  className="cursor-pointer rounded border border-accent/35 bg-brand/15 px-2 py-0.5 font-mono text-[10.5px] font-bold text-accent hover:bg-brand/25"
                                >
                                  Copy Key
                                </button>
                              </div>
                              {lic.notes && (
                                <p className="mt-1 max-w-[210px] truncate text-[11px] text-faint" title={lic.notes}>
                                  {lic.notes}
                                </p>
                              )}
                            </td>

                            {/* Col 2: Product */}
                            <td className="px-4 py-3.5 align-top">
                              <span className="inline-block rounded bg-brand/15 px-2 py-0.5 font-mono text-[10.5px] font-bold text-accent">
                                {lic.productId === '*' ? 'ALL_PRODUCTS (*)' : lic.productId}
                              </span>
                              <div className="mt-1 text-xs font-medium text-soft">
                                {prod ? `${prod.name} (v${prod.version})` : 'Gói Đa Sản Phẩm VIP'}
                              </div>
                            </td>

                            {/* Col 3: Customer */}
                            <td className="px-4 py-3.5 align-top">
                              <div className="font-semibold text-strong">{lic.customerName}</div>
                              <div className="text-xs text-muted">{lic.customerEmail}</div>
                              <div className="mt-1 font-mono text-[10.5px] text-faint">
                                {lic.planLabel}
                              </div>
                            </td>

                            {/* Col 4: cTrader Account & Broker */}
                            <td className="px-4 py-3.5 align-top">
                              <div className="font-mono text-xs font-bold text-strong">
                                TK: {lic.accountNumbers === '*' ? 'Mọi số TK (*)' : lic.accountNumbers}
                              </div>
                              <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[11px]">
                                <span
                                  className={`rounded px-1.5 py-0.5 font-mono font-semibold ${
                                    lic.brokerConstraint === '*'
                                      ? 'bg-tint/[0.07] text-soft'
                                      : 'border border-[#00e676]/30 bg-[#00e676]/10 text-[#00e676]'
                                  }`}
                                >
                                  {lic.brokerConstraint === '*' ? 'Mọi sàn' : lic.brokerConstraint}
                                </span>
                                <span className="rounded bg-tint/[0.06] px-1.5 py-0.5 font-mono text-[10px] uppercase text-muted">
                                  {lic.environment}
                                </span>
                              </div>
                              <div className="mt-1 font-mono text-[10px] text-faint">
                                HWID: {lic.boundHwid || 'Chưa khóa máy'} (Max {lic.maxDevices})
                              </div>
                            </td>

                            {/* Col 5: Expiry */}
                            <td className="px-4 py-3.5 align-top font-mono text-xs">
                              {lic.expiresAtEpochSec === 0 ? (
                                <span className="font-bold text-[#00e676]">TRỌN ĐỜI (LIFETIME)</span>
                              ) : (
                                <>
                                  <div className="text-strong">
                                    {new Date(lic.expiresAtEpochSec * 1000).toLocaleDateString('vi-VN')}
                                  </div>
                                  <div
                                    className={`mt-0.5 text-[11px] ${
                                      (remDays ?? 0) <= 0
                                        ? 'text-rose-400'
                                        : (remDays ?? 0) <= 7
                                        ? 'text-amber-300'
                                        : 'text-muted'
                                    }`}
                                  >
                                    {(remDays ?? 0) > 0 ? `Còn ${remDays} ngày` : 'Đã quá hạn'}
                                  </div>
                                </>
                              )}
                            </td>

                            {/* Col 6: Status Badge */}
                            <td className="px-4 py-3.5 align-top">
                              <span
                                className={`inline-block rounded-lg border px-2.5 py-1 font-mono text-[10.5px] font-bold ${badgeMap.cls}`}
                              >
                                {badgeMap.label}
                              </span>
                            </td>

                            {/* Col 7: Actions */}
                            <td className="px-4 py-3.5 align-top text-right">
                              <div className="inline-flex flex-wrap justify-end gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => {
                                    const firstAcc =
                                      lic.accountNumbers === '*'
                                        ? '5019201'
                                        : lic.accountNumbers.split(',')[0].trim();
                                    const brk =
                                      lic.brokerConstraint === '*'
                                        ? 'IC Markets'
                                        : lic.brokerConstraint;
                                    const envTest: 'live' | 'demo' =
                                      lic.environment === 'demo' ? 'demo' : 'live';
                                    setTestKey(lic.token);
                                    setTestProductId(
                                      lic.productId === '*' ? 'MACRO_SPREAD_OVERLAY' : lic.productId
                                    );
                                    setTestAccountNum(firstAcc);
                                    setTestBroker(brk);
                                    setTestEnv(envTest);
                                    setActiveTab('validator');
                                    runLiveValidation('validate', {
                                      key: lic.token,
                                      pid:
                                        lic.productId === '*'
                                          ? 'MACRO_SPREAD_OVERLAY'
                                          : lic.productId,
                                      acc: firstAcc,
                                      brk,
                                      env: envTest,
                                    });
                                  }}
                                  className="cursor-pointer rounded-lg border border-[#00e5ff]/35 bg-[#00e5ff]/10 px-2.5 py-1 font-mono text-[11px] font-bold text-[#00e5ff] hover:bg-[#00e5ff]/20"
                                  title="Kiểm tra trực tiếp trên Edge Validator"
                                >
                                  Test
                                </button>

                                {lic.status !== 'revoked' && (
                                  <>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setExtendTarget(lic);
                                        setExtendDaysVal(30);
                                      }}
                                      className="cursor-pointer rounded-lg border border-[#00e676]/35 bg-[#00e676]/10 px-2.5 py-1 font-mono text-[11px] font-bold text-[#00e676] hover:bg-[#00e676]/20"
                                    >
                                      Gia hạn
                                    </button>

                                    <button
                                      type="button"
                                      onClick={() => {
                                        setRebindTarget(lic);
                                        setRebindAccountsVal(lic.accountNumbers);
                                        setRebindBrokerVal(lic.brokerConstraint);
                                      }}
                                      className="cursor-pointer rounded-lg border border-tint/15 bg-tint/[0.05] px-2.5 py-1 font-mono text-[11px] font-semibold text-soft hover:text-strong"
                                    >
                                      Đổi TK
                                    </button>

                                    {lic.boundHwid && (
                                      <button
                                        type="button"
                                        onClick={() => handleResetHwid(lic)}
                                        className="cursor-pointer rounded-lg border border-tint/15 bg-tint/[0.05] px-2 py-1 font-mono text-[11px] text-soft hover:text-strong"
                                        title="Reset khóa thiết bị HWID"
                                      >
                                        Reset HWID
                                      </button>
                                    )}

                                    <button
                                      type="button"
                                      onClick={() => handleToggleSuspend(lic)}
                                      className="cursor-pointer rounded-lg border border-amber-400/35 bg-amber-400/10 px-2.5 py-1 font-mono text-[11px] font-semibold text-amber-300 hover:bg-amber-400/20"
                                    >
                                      {lic.status === 'suspended' ? 'Mở khóa' : 'Tạm khóa'}
                                    </button>

                                    <button
                                      type="button"
                                      onClick={() => handleRevoke(lic)}
                                      className="cursor-pointer rounded-lg border border-rose-500/35 bg-rose-500/10 px-2.5 py-1 font-mono text-[11px] font-semibold text-rose-300 hover:bg-rose-500/20"
                                    >
                                      Thu hồi
                                    </button>
                                  </>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ===================================================================== */}
        {/* TAB 2: LIVE VALIDATOR & HEARTBEAT SIMULATOR                           */}
        {/* ===================================================================== */}
        {activeTab === 'validator' && (
          <div className="grid gap-6 lg:grid-cols-12">
            {/* Left: Simulator Form */}
            <div className="glass space-y-4 p-6 lg:col-span-6">
              <div className="border-b border-line pb-3">
                <h2 className="font-display text-lg font-bold text-strong">
                  Trình Giả Lập cTrader Desktop Gọi API Xác Thực
                </h2>
                <p className="mt-0.5 text-xs text-muted">
                  Mô phỏng chính xác gói tin JSON từ cBot gửi lên{' '}
                  <code className="font-mono text-accent">/api/v1/license/validate</code> &amp;{' '}
                  <code className="font-mono text-accent">/api/v1/license/heartbeat</code>
                </p>
              </div>

              {/* Quick Scenario Presets */}
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    if (licenses[0]) {
                      const l = licenses[0];
                      const acc =
                        l.accountNumbers === '*' ? '5019201' : l.accountNumbers.split(',')[0].trim();
                      const brk = l.brokerConstraint === '*' ? 'IC Markets' : l.brokerConstraint;
                      setTestKey(l.token);
                      setTestProductId(l.productId === '*' ? 'MACRO_SPREAD_OVERLAY' : l.productId);
                      setTestAccountNum(acc);
                      setTestBroker(brk);
                      setTestEnv('live');
                    }
                  }}
                  className="cursor-pointer rounded-lg border border-[#00e676]/35 bg-[#00e676]/10 px-2.5 py-1 font-mono text-[11px] font-bold text-[#00e676]"
                >
                  Nạp Key Hợp Lệ #1
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setTestAccountNum('1111999');
                  }}
                  className="cursor-pointer rounded-lg border border-amber-400/35 bg-amber-400/10 px-2.5 py-1 font-mono text-[11px] font-semibold text-amber-300"
                >
                  Giả lập Sai Số TK
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setTestBroker('Other Unlisted Broker');
                  }}
                  className="cursor-pointer rounded-lg border border-purple-400/35 bg-purple-400/10 px-2.5 py-1 font-mono text-[11px] font-semibold text-purple-300"
                >
                  Giả lập Sai Sàn IB
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setTestKey('ALG-EXPIRED-TEST-2026');
                  }}
                  className="cursor-pointer rounded-lg border border-rose-400/35 bg-rose-500/10 px-2.5 py-1 font-mono text-[11px] font-semibold text-rose-300"
                >
                  Giả lập Key Hết Hạn
                </button>
              </div>

              <div className="space-y-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-soft">
                    License Key (`TPLK1...` hoặc `ALG-DEMO-...`)
                  </label>
                  <textarea
                    rows={3}
                    value={testKey}
                    onChange={(e) => setTestKey(e.target.value)}
                    placeholder="Dán mã TPLK1... vào đây"
                    className="w-full rounded-xl border border-line bg-bg/80 p-3 font-mono text-xs text-strong outline-none focus:border-accent"
                  />
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-soft">Product ID</label>
                    <select
                      value={testProductId}
                      onChange={(e) => setTestProductId(e.target.value)}
                      className="w-full rounded-xl border border-line bg-bg/80 px-3 py-2.5 font-mono text-xs text-strong outline-none focus:border-accent"
                    >
                      {products.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.id}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-semibold text-soft">
                      Số Tài Khoản cTrader (`Account.Number`)
                    </label>
                    <input
                      type="text"
                      value={testAccountNum}
                      onChange={(e) => setTestAccountNum(e.target.value)}
                      className="w-full rounded-xl border border-line bg-bg/80 px-3 py-2.5 font-mono text-xs font-bold text-strong outline-none focus:border-accent"
                    />
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-soft">
                      Tên Sàn (`Account.BrokerName`)
                    </label>
                    <input
                      type="text"
                      value={testBroker}
                      onChange={(e) => setTestBroker(e.target.value)}
                      className="w-full rounded-xl border border-line bg-bg/80 px-3 py-2.5 font-mono text-xs text-strong outline-none focus:border-accent"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-semibold text-soft">
                      Môi Trường (`Account.IsLive`)
                    </label>
                    <select
                      value={testEnv}
                      onChange={(e) => setTestEnv(e.target.value as 'live' | 'demo')}
                      className="w-full rounded-xl border border-line bg-bg/80 px-3 py-2.5 font-mono text-xs text-strong outline-none focus:border-accent"
                    >
                      <option value="live">LIVE (Tài khoản thật)</option>
                      <option value="demo">DEMO (Tài khoản thử nghiệm)</option>
                    </select>
                  </div>
                </div>

                <div className="grid gap-3 pt-2 sm:grid-cols-2">
                  <button
                    type="button"
                    disabled={validating}
                    onClick={() => runLiveValidation('validate')}
                    className="btn btn-primary cursor-pointer justify-center !py-3 !text-xs"
                  >
                    {validating ? 'Đang xác thực...' : '⚡ Gọi POST /license/validate'}
                  </button>
                  <button
                    type="button"
                    disabled={validating}
                    onClick={() => runLiveValidation('heartbeat')}
                    className="cursor-pointer rounded-full border border-[#00e676]/45 bg-[#00e676]/15 px-4 py-3 font-display text-xs font-bold text-[#00e676] transition hover:bg-[#00e676]/25"
                  >
                    💓 Gửi Tín Hiệu Heartbeat (15m)
                  </button>
                </div>
              </div>
            </div>

            {/* Right: Live Response Inspector & Audit Trail */}
            <div className="space-y-5 lg:col-span-6">
              <div className="glass space-y-4 p-6">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-3">
                  <h3 className="font-display text-base font-bold text-strong">
                    Phản Hồi Máy Chủ Bản Quyền (JSON Response)
                  </h3>
                  {validationOutput && (
                    <div className="flex items-center gap-2 font-mono text-xs">
                      <span
                        className={`rounded-md px-2 py-0.5 font-bold ${
                          validationOutput.body.valid
                            ? 'bg-[#00e676]/20 text-[#00e676]'
                            : 'bg-rose-500/20 text-rose-300'
                        }`}
                      >
                        HTTP {validationOutput.httpStatus}
                      </span>
                      <span className="text-muted">{validationOutput.latencyMs} ms</span>
                      <span className="rounded bg-tint/[0.06] px-2 py-0.5 text-[10.5px] text-accent">
                        {validationOutput.source}
                      </span>
                    </div>
                  )}
                </div>

                {!validationOutput ? (
                  <div className="rounded-2xl border border-dashed border-line py-12 text-center text-xs text-muted">
                    Nhấn <strong>"Gọi POST /license/validate"</strong> để kiểm tra chữ ký số ECDSA P-256 và phản hồi thực tế.
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div
                      className={`rounded-2xl border p-4 ${
                        validationOutput.body.valid
                          ? 'border-[#00e676]/40 bg-[#00e676]/10'
                          : 'border-rose-500/40 bg-rose-500/10'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <strong
                          className={`font-mono text-sm font-extrabold ${
                            validationOutput.body.valid ? 'text-[#00e676]' : 'text-rose-300'
                          }`}
                        >
                          {validationOutput.body.valid
                            ? '✓ AUTHORIZED — CHO PHÉP MỞ VỊ THẾ MỚI'
                            : `✕ TỪ CHỐI (${String(validationOutput.body.code || 'INVALID')})`}
                        </strong>
                        <span className="font-mono text-xs text-soft">
                          CanOpenNewPositions:{' '}
                          <strong>{validationOutput.body.valid ? 'true' : 'false'}</strong>
                        </span>
                      </div>
                      {Boolean(validationOutput.body.message) && (
                        <p className="mt-1.5 text-xs text-soft">
                          {String(validationOutput.body.message)}
                        </p>
                      )}
                    </div>

                    <pre className="max-h-[260px] overflow-auto rounded-2xl border border-line bg-[#080b12] p-4 font-mono text-xs leading-relaxed text-cyan-200">
                      {JSON.stringify(validationOutput.body, null, 2)}
                    </pre>
                  </div>
                )}
              </div>

              {/* Audit & Heartbeat Log */}
              <div className="glass p-5">
                <h3 className="font-display text-sm font-bold text-strong uppercase">
                  Nhật Ký Hoạt Động &amp; Heartbeat ({audits.length})
                </h3>
                <div className="mt-3 max-h-[210px] space-y-2 overflow-auto pr-1 font-mono text-xs">
                  {audits.length === 0 ? (
                    <p className="text-muted">Chưa có sự kiện nào được ghi nhận.</p>
                  ) : (
                    audits.slice(0, 15).map((a) => (
                      <div
                        key={a.id}
                        className="flex items-start justify-between gap-3 rounded-xl border border-line bg-bg/50 px-3 py-2"
                      >
                        <div className="min-w-0">
                          <span
                            className={`mr-2 inline-block rounded px-1.5 py-0.5 text-[10px] font-bold ${
                              a.tone === 'ok'
                                ? 'bg-[#00e676]/15 text-[#00e676]'
                                : a.tone === 'warn'
                                ? 'bg-amber-400/15 text-amber-300'
                                : 'bg-rose-500/15 text-rose-300'
                            }`}
                          >
                            {a.action}
                          </span>
                          <strong className="text-strong">{a.target}</strong>
                          <p className="mt-0.5 truncate text-[11px] text-muted">{a.detail}</p>
                        </div>
                        <span className="shrink-0 text-[10.5px] text-faint">{a.time}</span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ===================================================================== */}
        {/* TAB 3: ALGO / TOOL PRODUCT CATALOG                                    */}
        {/* ===================================================================== */}
        {activeTab === 'products' && (
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="grid gap-4 sm:grid-cols-2 lg:col-span-8">
              {products.map((prod) => {
                const activeCount = licenses.filter(
                  (l) =>
                    (l.productId === prod.id || l.productId === '*') &&
                    (computeEffectiveState(l) === 'active' ||
                      computeEffectiveState(l) === 'expiring')
                ).length;

                return (
                  <div key={prod.id} className="glass flex flex-col justify-between p-5">
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="rounded-lg border border-accent/30 bg-brand/15 px-2.5 py-1 font-mono text-xs font-bold text-accent">
                          {prod.category} · v{prod.version}
                        </span>
                        <span className="font-mono text-xs font-semibold text-[#00e676]">
                          {activeCount} Active Keys
                        </span>
                      </div>
                      <h3 className="mt-3 font-display text-lg font-bold text-strong">
                        {prod.name}
                      </h3>
                      <code className="mt-1 block font-mono text-xs text-muted">
                        PRODUCT_ID: {prod.id} · Khung: {prod.timeframe}
                      </code>
                      <p className="mt-2.5 text-xs leading-relaxed text-soft">
                        {prod.description}
                      </p>
                    </div>

                    <div className="mt-5 flex flex-wrap gap-2 border-t border-line pt-4">
                      <button
                        type="button"
                        onClick={() => {
                          setFormProductId(prod.id);
                          setActiveTab('licenses');
                          setIssueOpen(true);
                        }}
                        className="cursor-pointer rounded-xl bg-brand px-3.5 py-2 font-display text-xs font-bold text-white hover:opacity-90"
                      >
                        + Cấp Key cho {prod.category} này
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setSdkProductId(prod.id);
                          setActiveTab('sdk');
                        }}
                        className="cursor-pointer rounded-xl border border-line bg-tint/[0.04] px-3.5 py-2 font-mono text-xs font-semibold text-soft hover:text-strong"
                      >
                        Lấy mã C# Guard →
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Add New cTrader Product Form */}
            <form onSubmit={handleAddProduct} className="glass space-y-3.5 p-6 lg:col-span-4">
              <h3 className="font-display text-lg font-bold text-strong">
                + Đăng Ký cBot / Indicator / Tool Mới
              </h3>
              <p className="text-xs text-muted">
                Tạo định danh `PRODUCT_ID` mới để cấp phát License Key riêng biệt cho từng sản phẩm.
              </p>

              <div>
                <label className="mb-1 block text-xs font-semibold text-soft">
                  Mã Product ID (Viết hoa, không dấu)
                </label>
                <input
                  type="text"
                  required
                  value={newProdId}
                  onChange={(e) => setNewProdId(e.target.value)}
                  placeholder="VD: EURUSD_SMC_PRO"
                  className="w-full rounded-xl border border-line bg-bg/80 px-3 py-2 font-mono text-xs uppercase text-strong outline-none focus:border-accent"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-soft">
                  Tên hiển thị sản phẩm
                </label>
                <input
                  type="text"
                  required
                  value={newProdName}
                  onChange={(e) => setNewProdName(e.target.value)}
                  placeholder="VD: EUR/USD Smart Money Pro cBot"
                  className="w-full rounded-xl border border-line bg-bg/80 px-3 py-2 text-xs text-strong outline-none focus:border-accent"
                />
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-soft">Phân loại</label>
                  <select
                    value={newProdCategory}
                    onChange={(e) => setNewProdCategory(e.target.value as AlgoCategory)}
                    className="w-full rounded-xl border border-line bg-bg/80 px-2.5 py-2 text-xs text-strong outline-none focus:border-accent"
                  >
                    <option value="cBot">cBot</option>
                    <option value="Indicator">Indicator</option>
                    <option value="Tool">Tool</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-soft">Version</label>
                  <input
                    type="text"
                    value={newProdVersion}
                    onChange={(e) => setNewProdVersion(e.target.value)}
                    className="w-full rounded-xl border border-line bg-bg/80 px-2.5 py-2 font-mono text-xs text-strong outline-none focus:border-accent"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-soft">Khung</label>
                  <input
                    type="text"
                    value={newProdTf}
                    onChange={(e) => setNewProdTf(e.target.value)}
                    className="w-full rounded-xl border border-line bg-bg/80 px-2.5 py-2 font-mono text-xs text-strong outline-none focus:border-accent"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-soft">Mô tả chức năng</label>
                <textarea
                  rows={3}
                  value={newProdDesc}
                  onChange={(e) => setNewProdDesc(e.target.value)}
                  placeholder="Mô tả ngắn chiến lược hoặc công dụng của công cụ..."
                  className="w-full rounded-xl border border-line bg-bg/80 p-3 text-xs text-strong outline-none focus:border-accent"
                />
              </div>

              <button
                type="submit"
                className="btn btn-primary w-full cursor-pointer justify-center !py-2.5 !text-xs"
              >
                Lưu Sản Phẩm Vào Hệ Thống
              </button>
            </form>
          </div>
        )}

        {/* ===================================================================== */}
        {/* TAB 4: C# CTRADER AUTOMATE SDK & MASTER CRYPTO KEYPAIR                */}
        {/* ===================================================================== */}
        {activeTab === 'sdk' && (
          <div className="space-y-6">
            {/* Master ECDSA P-256 Public Key Card */}
            <div className="glass space-y-3 p-6">
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <div>
                  <h2 className="font-display text-lg font-bold text-strong">
                    Khóa Ký Số Bất Đối Xứng Master ECDSA P-256 (WebCrypto)
                  </h2>
                  <p className="text-xs text-muted">
                    Khóa Bí Mật (Private Key) chỉ lưu cục bộ trên trình duyệt quản trị của bạn để ký tạo License. Khóa Công Khai (Public Key) bên dưới được nhúng vào mã C# cBot để máy chủ{' '}
                    <code className="font-mono text-accent">takeprofit.cloud</code> xác thực chữ ký.
                  </p>
                </div>
                <div className="flex shrink-0 gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      copyText(keypair?.publicKeySpkiB64Url || '', 'ECDSA Public Key')
                    }
                    className="cursor-pointer rounded-xl border border-accent/40 bg-brand/15 px-3.5 py-2 font-mono text-xs font-bold text-accent"
                  >
                    Copy Public Key
                  </button>
                  <button
                    type="button"
                    onClick={exportVaultBackupJson}
                    className="cursor-pointer rounded-xl border border-[#00e676]/40 bg-[#00e676]/15 px-3.5 py-2 font-mono text-xs font-bold text-[#00e676]"
                  >
                    Sao lưu Cặp Khóa
                  </button>
                </div>
              </div>

              <div className="rounded-xl border border-line bg-[#080b12] p-3 font-mono text-xs break-all text-cyan-200">
                {keypair?.publicKeySpkiB64Url || 'Đang khởi tạo cặp khóa...'}
              </div>
            </div>

            {/* MT5 (MQL5) & cTrader (C#) Code Generator */}
            <div className="glass space-y-4 p-6">
              <div className="flex flex-col justify-between gap-3 border-b border-line pb-4 sm:flex-row sm:items-center">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-display text-lg font-bold text-strong">
                      {sdkLang === 'mql5'
                        ? `Mã Nguồn MQL5 Tích Hợp MetaTrader 5 (TakeProfitLicenseGuard_${sdkProductId}.mqh)`
                        : `Mã Nguồn C# Tích Hợp cTrader Automate (TakeProfitLicenseGuard_${sdkProductId}.cs)`}
                    </h2>
                    <span className="rounded-full border border-accent/35 bg-brand/20 px-2.5 py-0.5 font-mono text-[11px] font-bold text-accent">
                      Product Code: {sdkProductId}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-muted">
                    {sdkLang === 'mql5'
                      ? 'Dành cho EA MT5 (như CrossPair MeanReversion) · Xác thực WebRequest tới takeprofit.cloud · Ân hạn 24h & Không đóng cưỡng bức lệnh đang mở'
                      : 'Tương thích cTrader Desktop 4.x / 5.x (.NET 6) · Đã tích hợp sẵn cơ chế ân hạn 24h (Grace Period) & Quy tắc bảo vệ lệnh đang mở khi hết hạn'}
                  </p>
                </div>

                <div className="flex shrink-0 flex-wrap items-center gap-2">
                  <div className="flex rounded-xl border border-line bg-bg/80 p-0.5 font-mono text-xs font-bold">
                    <button
                      type="button"
                      onClick={() => setSdkLang('mql5')}
                      className={`cursor-pointer rounded-lg px-3 py-1.5 transition ${
                        sdkLang === 'mql5' ? 'bg-brand text-white' : 'text-muted hover:text-strong'
                      }`}
                    >
                      MT5 (MQL5)
                    </button>
                    <button
                      type="button"
                      onClick={() => setSdkLang('csharp')}
                      className={`cursor-pointer rounded-lg px-3 py-1.5 transition ${
                        sdkLang === 'csharp' ? 'bg-brand text-white' : 'text-muted hover:text-strong'
                      }`}
                    >
                      cTrader (C#)
                    </button>
                  </div>

                  <select
                    value={sdkProductId}
                    onChange={(e) => setSdkProductId(e.target.value)}
                    className="rounded-xl border border-line bg-bg/80 px-3 py-2 font-mono text-xs font-bold text-accent outline-none"
                  >
                    {products.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.id}
                      </option>
                    ))}
                  </select>

                  <button
                    type="button"
                    onClick={() =>
                      copyText(
                        sdkLang === 'mql5'
                          ? buildMql5SdkSnippet(sdkProductId, keypair?.publicKeySpkiB64Url || '')
                          : buildCSharpSdkSnippet(sdkProductId, keypair?.publicKeySpkiB64Url || ''),
                        sdkLang === 'mql5' ? 'mã nguồn MQL5 MT5' : 'mã nguồn C# cTrader'
                      )
                    }
                    className="cursor-pointer rounded-xl bg-brand px-4 py-2 font-display text-xs font-bold text-white"
                  >
                    {sdkLang === 'mql5' ? 'Copy MQL5 Code' : 'Copy C# Code'}
                  </button>

                  <button
                    type="button"
                    onClick={sdkLang === 'mql5' ? downloadMql5File : downloadCSharpFile}
                    className="cursor-pointer rounded-xl border border-[#00e676]/40 bg-[#00e676]/15 px-4 py-2 font-mono text-xs font-bold text-[#00e676]"
                  >
                    {sdkLang === 'mql5' ? '↓ Tải file .mqh' : '↓ Tải file .cs'}
                  </button>
                </div>
              </div>

              <pre className="max-h-[520px] overflow-auto rounded-2xl border border-line bg-[#080b12] p-4 font-mono text-xs leading-relaxed text-slate-200">
                {sdkLang === 'mql5'
                  ? buildMql5SdkSnippet(sdkProductId, keypair?.publicKeySpkiB64Url || '')
                  : buildCSharpSdkSnippet(sdkProductId, keypair?.publicKeySpkiB64Url || '')}
              </pre>
            </div>
          </div>
        )}

        {/* IB CROSS-PROMO FOOTER BANNER */}
        <div className="glass flex flex-col items-start justify-between gap-4 border border-[#00e676]/30 bg-[#00e676]/[0.04] p-5 sm:flex-row sm:items-center">
          <div>
            <span className="font-mono text-xs font-bold text-[#00e676]">
              🤝 CHÍNH SÁCH CẤP LICENSE MIỄN PHÍ CHO KHÁCH HÀNG IB
            </span>
            <p className="mt-1 text-xs text-soft sm:text-sm">
              Trader mở tài khoản giao dịch Live qua cổng IB chính thức của TAKEPROFIT tại{' '}
              <strong className="text-strong">IC Markets</strong> hoặc{' '}
              <strong className="text-strong">FxPro</strong> được cấp License Key VIP miễn phí 100%.
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-2.5">
            <a
              href="https://www.facebook.com/groups/1728973975626329"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#1877F2]/45 bg-[#1877F2]/20 px-4 py-2.5 font-display text-xs font-bold text-[#93c5fd] transition hover:bg-[#1877F2]/30"
            >
              Group Facebook Hỗ Trợ ↗
            </a>
            <Link
              to={lp('/ib-partners')}
              className="btn btn-primary shrink-0 !px-5 !py-2.5 !text-xs"
            >
              Xem Cổng Đăng Ký IB →
            </Link>
          </div>
        </div>
      </div>

      {/* ======================================================================= */}
      {/* MODAL 1: ISSUE NEW SIGNED LICENSE KEY                                   */}
      {/* ======================================================================= */}
      {issueOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <form
            onSubmit={handleIssueNewLicense}
            className="max-h-[92vh] w-full max-w-xl space-y-4 overflow-y-auto rounded-3xl border border-line bg-[#111622] p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-line pb-3">
              <div>
                <h3 className="font-display text-lg font-bold text-white">
                  Cấp Phát License Key cTrader Mới (ECDSA P-256)
                </h3>
                <p className="text-xs text-slate-400">
                  Mã sinh ra hoạt động tức thì với API xác thực trên {SITE_ORIGIN}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIssueOpen(false)}
                className="cursor-pointer rounded-lg p-1 text-slate-400 hover:text-white"
              >
                ✕
              </button>
            </div>

            <div className="grid gap-3.5 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-slate-300">
                  Sản phẩm cTrader Algo / Tool
                </label>
                <select
                  value={formProductId}
                  onChange={(e) => setFormProductId(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-[#090d16] px-3 py-2.5 font-mono text-xs font-bold text-cyan-300 outline-none focus:border-cyan-400"
                >
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.id} — {p.name} ({p.category})
                    </option>
                  ))}
                  <option value="*">* — ALL ACCESS VIP (Mở khóa toàn bộ cBot &amp; Tool)</option>
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-300">
                  Tên Khách Hàng / Trader
                </label>
                <input
                  type="text"
                  required
                  value={formCustomerName}
                  onChange={(e) => setFormCustomerName(e.target.value)}
                  placeholder="VD: Nguyễn Văn A"
                  className="w-full rounded-xl border border-slate-700 bg-[#090d16] px-3 py-2 text-xs text-white outline-none focus:border-cyan-400"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-300">
                  Email / Telegram liên hệ
                </label>
                <input
                  type="text"
                  value={formCustomerEmail}
                  onChange={(e) => setFormCustomerEmail(e.target.value)}
                  placeholder="trader@gmail.com / @telegram"
                  className="w-full rounded-xl border border-slate-700 bg-[#090d16] px-3 py-2 text-xs text-white outline-none focus:border-cyan-400"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-slate-300">
                  Số Tài Khoản cTrader Cho Phép (Cách nhau dấu phẩy, hoặc nhập `*` để không khóa số TK)
                </label>
                <input
                  type="text"
                  value={formAccounts}
                  onChange={(e) => setFormAccounts(e.target.value)}
                  placeholder="VD: 5019201, 5019209 (Để trống = * cho phép mọi TK)"
                  className="w-full rounded-xl border border-slate-700 bg-[#090d16] px-3 py-2 font-mono text-xs font-bold text-white outline-none focus:border-cyan-400"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-300">
                  Ràng Buộc Sàn (IB Lock)
                </label>
                <select
                  value={formBroker}
                  onChange={(e) => setFormBroker(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-[#090d16] px-3 py-2 text-xs font-semibold text-white outline-none focus:border-cyan-400"
                >
                  <option value="*">Mọi sàn cTrader (*)</option>
                  <option value="IC Markets">Chỉ IC Markets (IB)</option>
                  <option value="FxPro">Chỉ FxPro (IB)</option>
                  <option value="Pepperstone">Chỉ Pepperstone</option>
                  <option value="Tickmill">Chỉ Tickmill</option>
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-300">
                  Môi Trường Tài Khoản
                </label>
                <select
                  value={formEnv}
                  onChange={(e) => setFormEnv(e.target.value as EnvMode)}
                  className="w-full rounded-xl border border-slate-700 bg-[#090d16] px-3 py-2 text-xs font-semibold text-white outline-none focus:border-cyan-400"
                >
                  <option value="both">Cả LIVE &amp; DEMO</option>
                  <option value="live">Chỉ tài khoản LIVE</option>
                  <option value="demo">Chỉ tài khoản DEMO</option>
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                  Gói Thời Hạn Bản Quyền
                </label>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
                  {[
                    { days: 7, label: 'Trial 7d', plan: 'Trial (7d)' },
                    { days: 30, label: '1 Tháng', plan: 'Monthly (30d)' },
                    { days: 90, label: '3 Tháng', plan: 'Quarterly (90d)' },
                    { days: 365, label: '1 Năm', plan: 'Annual (365d)' },
                    { days: 0, label: 'Trọn đời', plan: 'Lifetime IB VIP' },
                  ].map((opt) => (
                    <button
                      key={opt.days}
                      type="button"
                      onClick={() => {
                        setFormDurationDays(opt.days);
                        setFormPlanLabel(opt.plan);
                      }}
                      className={`cursor-pointer rounded-xl border py-2 font-mono text-xs font-bold transition ${
                        formDurationDays === opt.days
                          ? 'border-[#00e676] bg-[#00e676]/20 text-[#00e676]'
                          : 'border-slate-700 bg-[#090d16] text-slate-300'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-300">
                  Số máy tính tối đa (Max Devices)
                </label>
                <input
                  type="number"
                  min={1}
                  max={20}
                  value={formMaxDevices}
                  onChange={(e) => setFormMaxDevices(parseInt(e.target.value, 10) || 1)}
                  className="w-full rounded-xl border border-slate-700 bg-[#090d16] px-3 py-2 font-mono text-xs text-white outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-300">
                  Ghi chú quản trị
                </label>
                <input
                  type="text"
                  value={formNotes}
                  onChange={(e) => setFormNotes(e.target.value)}
                  placeholder="VD: Khách IB IC Markets..."
                  className="w-full rounded-xl border border-slate-700 bg-[#090d16] px-3 py-2 text-xs text-white outline-none"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 border-t border-slate-800 pt-4">
              <button
                type="button"
                onClick={() => setIssueOpen(false)}
                className="cursor-pointer rounded-xl bg-slate-800 px-4 py-2.5 text-xs font-semibold text-slate-300"
              >
                Hủy
              </button>
              <button
                type="submit"
                className="cursor-pointer rounded-xl bg-[#00e676] px-5 py-2.5 font-display text-xs font-extrabold text-slate-950 transition hover:opacity-90"
              >
                🔑 Ký Số &amp; Cấp Phát License Key
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ======================================================================= */}
      {/* MODAL 2: EXTEND LICENSE                                                 */}
      {/* ======================================================================= */}
      {extendTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md space-y-4 rounded-3xl border border-line bg-[#111622] p-6 shadow-2xl">
            <h3 className="font-display text-lg font-bold text-white">
              Gia Hạn Bản Quyền — {extendTarget.id}
            </h3>
            <p className="text-xs text-slate-400">
              Khách hàng: <strong className="text-white">{extendTarget.customerName}</strong> · Hệ thống sẽ ký lại Token mới với thời hạn được cộng thêm.
            </p>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {[
                { d: 7, label: '+7 ngày' },
                { d: 30, label: '+30 ngày' },
                { d: 90, label: '+90 ngày' },
                { d: 365, label: '+365 ngày' },
              ].map((o) => (
                <button
                  key={o.d}
                  type="button"
                  onClick={() => setExtendDaysVal(o.d)}
                  className={`cursor-pointer rounded-xl border py-2 font-mono text-xs font-bold ${
                    extendDaysVal === o.d
                      ? 'border-[#00e676] bg-[#00e676]/20 text-[#00e676]'
                      : 'border-slate-700 bg-[#090d16] text-slate-300'
                  }`}
                >
                  {o.label}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setExtendDaysVal(0)}
              className={`w-full cursor-pointer rounded-xl border py-2 font-mono text-xs font-bold ${
                extendDaysVal === 0
                  ? 'border-amber-400 bg-amber-400/20 text-amber-300'
                  : 'border-slate-700 bg-[#090d16] text-slate-300'
              }`}
            >
              ★ Nâng cấp lên Trọn Đời (Lifetime VIP)
            </button>

            <div className="flex justify-end gap-2 border-t border-slate-800 pt-3">
              <button
                type="button"
                onClick={() => setExtendTarget(null)}
                className="cursor-pointer rounded-xl bg-slate-800 px-4 py-2 text-xs font-semibold text-slate-300"
              >
                Đóng
              </button>
              <button
                type="button"
                onClick={handleConfirmExtend}
                className="cursor-pointer rounded-xl bg-[#00e676] px-4 py-2 font-display text-xs font-extrabold text-slate-950"
              >
                Xác Nhận Gia Hạn
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================================= */}
      {/* MODAL 3: REBIND CTRADER ACCOUNT & BROKER                                */}
      {/* ======================================================================= */}
      {rebindTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md space-y-4 rounded-3xl border border-line bg-[#111622] p-6 shadow-2xl">
            <h3 className="font-display text-lg font-bold text-white">
              Đổi Số Tài Khoản cTrader — {rebindTarget.id}
            </h3>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-300">
                Số Tài Khoản cTrader Mới (Cách nhau dấu phẩy hoặc `*`)
              </label>
              <input
                type="text"
                value={rebindAccountsVal}
                onChange={(e) => setRebindAccountsVal(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-[#090d16] px-3 py-2 font-mono text-xs font-bold text-white outline-none focus:border-cyan-400"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-300">
                Ràng buộc Sàn
              </label>
              <select
                value={rebindBrokerVal}
                onChange={(e) => setRebindBrokerVal(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-[#090d16] px-3 py-2 text-xs text-white outline-none"
              >
                <option value="*">Mọi sàn (*)</option>
                <option value="IC Markets">IC Markets</option>
                <option value="FxPro">FxPro</option>
                <option value="Pepperstone">Pepperstone</option>
                <option value="Tickmill">Tickmill</option>
              </select>
            </div>
            <div className="flex justify-end gap-2 border-t border-slate-800 pt-3">
              <button
                type="button"
                onClick={() => setRebindTarget(null)}
                className="cursor-pointer rounded-xl bg-slate-800 px-4 py-2 text-xs font-semibold text-slate-300"
              >
                Hủy
              </button>
              <button
                type="button"
                onClick={handleConfirmRebind}
                className="cursor-pointer rounded-xl bg-cyan-400 px-4 py-2 font-display text-xs font-extrabold text-slate-950"
              >
                Cập Nhật &amp; Ký Lại Key
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
