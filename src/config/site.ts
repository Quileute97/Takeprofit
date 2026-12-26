export const SITE_NAME = 'TAKEPROFIT';
export const SITE_DOMAIN = 'takeprofit.cloud';
export const SITE_ORIGIN = 'https://takeprofit.cloud';
export const SITE_TAGLINE =
  'Forex Academy, Verified Broker Rankings, IB Hub, cTrader Algo Licensing & Macro Rate Spread Terminal';
export const SITE_DESCRIPTION =
  'Global Forex & macro trading platform featuring 20 data-ranked brokers via Trustpilot & FPA, official IC Markets & FxPro IB portals, ECDSA P-256 cTrader Algo license management, and live Multi-Asset Macro Rate Spread Terminal at takeprofit.cloud.';
export const SITE_OG_IMAGE = `${SITE_ORIGIN}/og-cover.png`;
export const SITE_EMAIL = 'contact@takeprofit.cloud';
export const SITE_FB_GROUP_URL = 'https://www.facebook.com/groups/1728973975626329';
export const SITE_TG_GROUP_URL = 'https://t.me/+6eWT3pGyT6w3ZTVl';
export const SITE_TG_CHANNEL_URL = 'https://t.me/+0o4s1FiJOIozMGFl';
export const SITE_FOUNDER_NAME = 'NGUYEN DAT';
export const SITE_FOUNDER_FB_URL = 'https://www.facebook.com/profile.php?id=61592223457328';
export const SITE_FOUNDER_AVATAR = '/founder-avatar.jpg';

export function buildCanonicalUrl(pathname: string): string {
  if (!pathname || pathname === '/') return `${SITE_ORIGIN}/`;
  const normalized = pathname.startsWith('/') ? pathname : `/${pathname}`;
  const clean = normalized.replace(/\/+$/, '');
  return `${SITE_ORIGIN}${clean || '/'}`;
}
