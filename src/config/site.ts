export const SITE_NAME = 'TAKEPROFIT';
export const SITE_DOMAIN = 'takeprofit.cloud';
export const SITE_ORIGIN = 'https://takeprofit.cloud';
export const SITE_TAGLINE = 'Học Forex có hệ thống, Chọn sàn bằng dữ liệu & Macro Terminal';
export const SITE_DESCRIPTION =
  'Nền tảng kiến thức Forex, chứng khoán, xếp hạng 56 sàn minh bạch từ Trustpilot & FPA và trạm phân tích vĩ mô Multi-Asset Macro & Rate Spread Terminal tại takeprofit.cloud.';
export const SITE_OG_IMAGE = `${SITE_ORIGIN}/og-cover.svg`;
export const SITE_EMAIL = 'contact@takeprofit.cloud';
export const SITE_FB_GROUP_URL = 'https://www.facebook.com/groups/1728973975626329';
export const SITE_FOUNDER_NAME = 'Nguyễn Minh Đạt';
export const SITE_FOUNDER_FB_URL = 'https://www.facebook.com/profile.php?id=61592223457328';
export const SITE_FOUNDER_AVATAR = '/founder-avatar.jpg';

export function buildCanonicalUrl(pathname: string): string {
  if (!pathname || pathname === '/') return `${SITE_ORIGIN}/`;
  const normalized = pathname.startsWith('/') ? pathname : `/${pathname}`;
  const clean = normalized.replace(/\/+$/, '');
  return `${SITE_ORIGIN}${clean || '/'}`;
}
