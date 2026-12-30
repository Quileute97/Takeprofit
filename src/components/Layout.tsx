import React, { useEffect, useRef, useState } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { SITE_FB_GROUP_URL, SITE_TG_CHANNEL_URL, SITE_TG_GROUP_URL } from '../config/site';
import { BROKERS } from '../data/brokers';
import { useI18n } from '../i18n/I18nContext';
import { SUPPORTED_LOCALES, buildLocalizedPath } from '../i18n/translations';
import { SeoHead } from './SeoHead';
import { BrokerBadge, DaoTraderCard, SinvestLogo } from './Visuals';

export const Layout: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { locale, localeMeta, basePath, t, lp, switchLocale } = useI18n();
  const { user, profile, isAdmin, signOut } = useAuth();
  const isVi = locale === 'vi';

  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const langMenuRef = useRef<HTMLDivElement | null>(null);
  const userMenuRef = useRef<HTMLDivElement | null>(null);

  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    if (typeof document !== 'undefined') {
      return document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
    }
    return 'dark';
  });

  // Scroll to top & close drawers on route change
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    setMobileOpen(false);
    setLangMenuOpen(false);
    setUserMenuOpen(false);
    document.body.style.overflow = '';
  }, [location.pathname, location.search]);

  // Close language & user menus on outside click
  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (langMenuRef.current && !langMenuRef.current.contains(e.target as Node)) {
        setLangMenuOpen(false);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  // Header scroll blur
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Global spotlight cursor tracker (.spot) & '/' search shortcut
  useEffect(() => {
    const onPointerMove = (e: PointerEvent) => {
      const target = (e.target as HTMLElement | null)?.closest?.('.spot') as HTMLElement | null;
      if (!target) return;
      const rect = target.getBoundingClientRect();
      target.style.setProperty('--mx', `${e.clientX - rect.left}px`);
      target.style.setProperty('--my', `${e.clientY - rect.top}px`);
    };

    const onKeyDown = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null;
      if (
        e.key === '/' &&
        el &&
        !/INPUT|TEXTAREA|SELECT/.test(el.tagName) &&
        !el.isContentEditable
      ) {
        e.preventDefault();
        const searchInput = document.getElementById('q') as HTMLInputElement | null;
        if (searchInput && (window.location.pathname.includes('/search') || window.location.pathname.includes('/tim-kiem'))) {
          searchInput.focus();
        } else {
          navigate(lp('/search'));
        }
      }
    };

    document.addEventListener('pointermove', onPointerMove);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [lp, navigate]);

  // IntersectionObserver for [data-reveal] elements on every route (with immediate above-fold reveal & fallback)
  useEffect(() => {
    const revealImmediatelyIfVisible = (el: Element) => {
      const rect = el.getBoundingClientRect();
      if (rect.top <= (window.innerHeight || 900) * 1.05 && rect.bottom >= -50) {
        el.classList.add('in');
        return true;
      }
      return false;
    };

    const nodes = Array.from(document.querySelectorAll('[data-reveal]'));
    if (typeof IntersectionObserver === 'undefined') {
      nodes.forEach((n) => n.classList.add('in'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('in');
            observer.unobserve(entry.target);
          }
        }
      },
      { rootMargin: '0px 0px 48px 0px', threshold: 0.01 }
    );

    nodes.forEach((n) => {
      if (!revealImmediatelyIfVisible(n)) {
        observer.observe(n);
      }
    });

    const raf = requestAnimationFrame(() => {
      document.querySelectorAll('[data-reveal]:not(.in)').forEach((n) => {
        if (revealImmediatelyIfVisible(n)) {
          observer.unobserve(n);
        }
      });
    });

    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
    };
  }, [location.pathname, location.search]);

  const toggleTheme = () => {
    const next = theme === 'light' ? 'dark' : 'light';
    const root = document.documentElement;
    root.classList.add('theme-switching');
    root.setAttribute('data-theme', next);
    document
      .querySelectorAll('meta[name="theme-color"]')
      .forEach((m) => m.setAttribute('content', next === 'light' ? '#f4f3fb' : '#07060d'));
    try {
      localStorage.setItem('sinvest-theme', next);
    } catch {}
    setTheme(next);
    requestAnimationFrame(() =>
      requestAnimationFrame(() => root.classList.remove('theme-switching'))
    );
  };

  const toggleMobile = () => {
    const next = !mobileOpen;
    setMobileOpen(next);
    document.body.style.overflow = next ? 'hidden' : '';
  };

  // Put IC Markets & FxPro right at the top of the Brokers Mega Menu alongside top peers
  const menuBrokers = ['icmarkets', 'fxpro', 'exness', 'tickmill', 'xm']
    .map((id) => BROKERS.find((b) => b.id === id))
    .filter(Boolean) as typeof BROKERS;

  const themeLabel = theme === 'light' ? 'Dark mode' : 'Light mode';

  return (
    <div className="flex min-h-dvh flex-col">
      <SeoHead />
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[70] focus:rounded-full focus:bg-inverse focus:px-4 focus:py-2 focus:text-on-inverse"
      >
        Skip to main content
      </a>

      {/* Fixed Glass Header */}
      <header id="site-header" className="fixed inset-x-0 top-0 z-50 transition-all duration-500">
        <div
          id="header-bg"
          className={`absolute inset-0 -z-10 border-b backdrop-blur-xl transition-all duration-500 ${
            scrolled || mobileOpen ? 'border-line opacity-100' : 'border-transparent opacity-0'
          }`}
          style={{ background: 'rgb(var(--bg-rgb) / 0.78)' }}
        />

        <div className="mx-auto flex h-[72px] max-w-[1360px] items-center justify-between gap-2 px-4 sm:px-6">
          <Link to={lp('/')} className="flex shrink-0 items-center" aria-label="TAKEPROFIT, home">
            <SinvestLogo height={34} />
          </Link>

          {/* Centered Desktop Pill Nav (ForTraders Glass Bar) */}
          <nav
            className="nav-pill hidden items-center gap-0.5 whitespace-nowrap rounded-full border border-accent/20 bg-card/75 p-1.5 shadow-[0_8px_32px_-12px_rgba(124,58,237,0.32)] backdrop-blur-2xl lg:flex"
            aria-label="Primary Navigation"
          >
            {/* 1. Kiến thức Mega Menu */}
            <div className="group relative">
              <Link
                to={lp('/category/forex-academy')}
                className="flex items-center gap-1 rounded-full px-3 py-2 font-display text-[0.86rem] font-medium text-soft transition-colors hover:text-strong xl:px-3.5"
              >
                {t.nav.knowledge}
                <svg
                  className="h-3 w-3 opacity-60 transition-transform duration-300 group-hover:rotate-180"
                  viewBox="0 0 12 12"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  aria-hidden="true"
                >
                  <path d="m3 4.5 3 3 3-3" />
                </svg>
              </Link>

              <div className="invisible absolute left-1/2 top-full -translate-x-1/2 pt-4 opacity-0 transition-all duration-300 group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100">
                <div className="menu-panel w-[600px] translate-y-2 overflow-hidden transition-transform duration-500 group-hover:translate-y-0">
                  <div className="grid grid-cols-2 gap-1 p-2.5">
                    {[
                      {
                        to: lp('/category/forex-academy'),
                        title: isVi ? 'Kiến thức Forex' : 'Forex Academy',
                        desc: isVi ? 'Phân tích kỹ thuật, nến, chỉ báo' : 'Price Action, SMC, candlesticks & indicators',
                        icon: 'M3 13.13C3 12.5 3.5 12 4.13 12h2.25c.62 0 1.12.5 1.12 1.13v6.75c0 .62-.5 1.12-1.12 1.12H4.13C3.5 21 3 20.5 3 19.88v-6.75ZM9.75 8.63c0-.63.5-1.13 1.13-1.13h2.25c.62 0 1.12.5 1.12 1.13v11.25c0 .62-.5 1.12-1.12 1.12h-2.25c-.63 0-1.13-.5-1.13-1.12V8.63ZM16.5 4.13c0-.63.5-1.13 1.13-1.13h2.25C20.5 3 21 3.5 21 4.13v15.75c0 .62-.5 1.12-1.12 1.12h-2.25c-.63 0-1.13-.5-1.13-1.12V4.13Z',
                      },
                      {
                        to: lp('/category/stock-investing'),
                        title: isVi ? 'Kiến thức chứng khoán' : 'Equities & Investing',
                        desc: isVi ? 'Cổ phiếu, định giá, đầu tư dài hạn' : 'Stocks, valuation ratios & macro cycles',
                        icon: 'M2.25 18 9 11.25l4.3 4.3a11.95 11.95 0 0 1 5.81-5.52l2.74-1.22m0 0-5.94-2.28m5.94 2.28-2.28 5.94',
                      },
                      {
                        to: lp('/course'),
                        title: 'Forex 101 Course',
                        desc: isVi ? '9 chương · 39 bài từ con số 0' : '9 chapters · 39 structured lessons from zero',
                        icon: 'M4.26 10.15A50.6 50.6 0 0 0 2.66 15.6 60.4 60.4 0 0 1 12 20.9a60.4 60.4 0 0 1 9.34-5.3 50.6 50.6 0 0 0-1.6-5.45m-15.48 0A50.7 50.7 0 0 1 12 6.1a50.7 50.7 0 0 1 7.74 4.05M6.75 15a.75.75 0 1 0 0-1.5.75.75 0 0 0 0 1.5Zm0 0v-3.68A55.4 55.4 0 0 1 12 8.44',
                      },
                      {
                        to: lp('/category/account-guides'),
                        title: isVi ? 'Hướng dẫn mở tài khoản' : 'Account & KYC Guides',
                        desc: isVi ? 'Đăng ký, xác minh KYC, nạp rút' : 'Registration, KYC verification & funding',
                        icon: 'M18 7.5v3m0 0v3m0-3h3m-3 0h-3m-2.25-4.13a3.38 3.38 0 1 1-6.75 0 3.38 3.38 0 0 1 6.75 0ZM3 19.24v-.12a6.38 6.38 0 0 1 12.75 0v.12A12.32 12.32 0 0 1 9.37 21c-2.33 0-4.5-.64-6.37-1.76Z',
                      },
                      {
                        to: lp('/category/market-legends'),
                        title: isVi ? 'Ngôi đền huyền thoại' : 'Market Legends',
                        desc: isVi ? 'Chân dung các trader huyền thoại' : 'Profiles of legendary macro & quant traders',
                        icon: 'M11.48 3.5a.56.56 0 0 1 1.04 0l2.13 5.11c.08.2.27.33.47.34l5.52.45c.5.04.7.66.32.99l-4.2 3.6a.56.56 0 0 0-.18.56l1.28 5.38a.56.56 0 0 1-.84.61l-4.72-2.88a.56.56 0 0 0-.59 0l-4.72 2.88a.56.56 0 0 1-.84-.61l1.28-5.38a.56.56 0 0 0-.18-.56l-4.2-3.6a.56.56 0 0 1 .32-.99l5.52-.45c.2-.01.39-.14.47-.34L11.48 3.5Z',
                      },
                      {
                        to: lp('/category/trading-platforms'),
                        title: isVi ? 'Nền tảng Trade' : 'Trading Platforms',
                        desc: isVi ? 'cTrader, MT5, nền tảng ECN & Algo' : 'cTrader, MT5, ECN execution & Algo tools',
                        icon: 'M9 17.25v1.007a3 3 0 0 1-.879 2.122L7.5 21h9l-.621-.621A3 3 0 0 1 15 18.257V17.25m6-12V15a2.25 2.25 0 0 1-2.25 2.25H5.25A2.25 2.25 0 0 1 3 15V5.25m18 0A2.25 2.25 0 0 0 18.75 3H5.25A2.25 2.25 0 0 0 3 5.25m18 0V12a2.25 2.25 0 0 1-2.25 2.25H5.25A2.25 2.25 0 0 1 3 12V5.25',
                      },
                      {
                        to: lp('/category/trading-insights'),
                        title: isVi ? 'Chuyện Trading' : 'Trading Insights',
                        desc: isVi ? 'Góc nhìn, tâm lý, bài học thực chiến' : 'Psychology, prop-firm risk & real lessons',
                        icon: 'M8.63 12a.38.38 0 1 1-.75 0 .38.38 0 0 1 .75 0Zm4.13 0a.38.38 0 1 1-.75 0 .38.38 0 0 1 .75 0Zm4.12 0a.38.38 0 1 1-.75 0 .38.38 0 0 1 .75 0ZM21 12c0 4.56-4.03 8.25-9 8.25a9.76 9.76 0 0 1-2.54-.33 5.97 5.97 0 0 1-3.9 1.29c.32-.38.56-.84.68-1.33.08-.37-.03-.75-.29-1.02C4.53 17.24 3 14.82 3 12c0-4.56 4.03-8.25 9-8.25s9 3.69 9 8.25Z',
                      },
                    ].map((item) => (
                      <Link
                        key={item.to}
                        to={item.to}
                        className="group/item flex items-center gap-3.5 rounded-[14px] p-2.5 transition-colors hover:bg-tint/[0.06]"
                      >
                        <span className="grid h-[38px] w-[38px] shrink-0 place-items-center rounded-[11px] border border-tint/10 bg-gradient-to-br from-brand/15 to-royal/20 text-accent transition-colors group-hover/item:border-accent/40">
                          <svg className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="1.6" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" d={item.icon} />
                          </svg>
                        </span>
                        <span className="min-w-0">
                          <span className="block text-[0.9rem] font-semibold text-strong">{item.title}</span>
                          <span className="block truncate text-[0.78rem] text-muted">{item.desc}</span>
                        </span>
                      </Link>
                    ))}
                  </div>
                  <Link
                    to={lp('/category/forex-academy')}
                    className="flex items-center justify-between border-t border-tint/[0.07] bg-tint/[0.02] px-5 py-3.5 text-[0.84rem] text-soft transition-colors hover:text-strong"
                  >
                    {t.nav.viewAllKnowledge}
                    <svg className="h-3.5 w-3.5" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6">
                      <path d="M3 8h10m-4-4 4 4-4 4" />
                    </svg>
                  </Link>
                </div>
              </div>
            </div>

            {/* 2. Sàn forex Mega Menu (with Official Logos + IB Hub) */}
            <div className="group relative">
              <Link
                to={lp('/brokers')}
                className="flex items-center gap-1 rounded-full px-3 py-2 font-display text-[0.86rem] font-medium text-soft transition-colors hover:text-strong xl:px-3.5"
              >
                {t.nav.brokers}
                <svg
                  className="h-3 w-3 opacity-60 transition-transform duration-300 group-hover:rotate-180"
                  viewBox="0 0 12 12"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                >
                  <path d="m3 4.5 3 3 3-3" />
                </svg>
              </Link>

              <div className="invisible absolute left-1/2 top-full -translate-x-1/2 pt-4 opacity-0 transition-all duration-300 group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100">
                <div className="menu-panel w-[620px] translate-y-2 overflow-hidden transition-transform duration-500 group-hover:translate-y-0">
                  <div className="grid grid-cols-2 gap-1 p-2.5">
                    <Link
                      to={lp('/brokers')}
                      className="group/item flex items-center gap-3.5 rounded-[14px] p-2.5 transition-colors hover:bg-tint/[0.06]"
                    >
                      <span className="grid h-[38px] w-[38px] shrink-0 place-items-center rounded-[11px] border border-tint/10 bg-gradient-to-br from-brand/15 to-royal/20 text-accent transition-colors group-hover/item:border-accent/40">
                        <svg className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="1.6" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 6.75h12M8.25 12h12m-12 5.25h12M3.75 6.75h.01v.01h-.01v-.01ZM3.75 12h.01v.01h-.01V12Zm0 5.25h.01v.01h-.01v-.01Z" />
                        </svg>
                      </span>
                      <span className="min-w-0">
                        <span className="block text-[0.9rem] font-semibold text-strong">{t.nav.brokerRankingTitle}</span>
                        <span className="block truncate text-[0.78rem] text-muted">{t.nav.brokerRankingDesc}</span>
                      </span>
                    </Link>

                    <Link
                      to={lp('/ib-partners')}
                      className="group/item flex items-center gap-3.5 rounded-[14px] border border-[#00e676]/25 bg-[#00e676]/[0.05] p-2.5 transition-colors hover:bg-[#00e676]/[0.1]"
                    >
                      <span className="grid h-[38px] w-[38px] shrink-0 place-items-center rounded-[11px] border border-[#00e676]/30 bg-[#00e676]/15 text-[#00e676]">
                        <svg className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="1.7" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M18 18.72a9.094 9.094 0 0 0 3.741-.479 3 3 0 0 0-4.682-2.72m.94 3.198.001.031c0 .225-.012.447-.037.666A11.944 11.944 0 0 1 12 21c-2.17 0-4.207-.576-5.963-1.584A6.062 6.062 0 0 1 6 18.719m12 0a5.971 5.971 0 0 0-.941-3.197m0 0A5.995 5.995 0 0 0 12 12.75a5.995 5.995 0 0 0-5.058 2.772m0 0a3 3 0 0 0-4.681 2.72 8.986 8.986 0 0 0 3.74.477m.94-3.197a5.971 5.971 0 0 0-.94 3.197M15 6.75a3 3 0 1 1-6 0 3 3 0 0 1 6 0Zm6 3a2.25 2.25 0 1 1-4.5 0 2.25 2.25 0 0 1 4.5 0Zm-13.5 0a2.25 2.25 0 1 1-4.5 0 2.25 2.25 0 0 1 4.5 0Z" />
                        </svg>
                      </span>
                      <span className="min-w-0">
                        <span className="block text-[0.9rem] font-semibold text-[#00e676]">{t.nav.ibMenuTitle}</span>
                        <span className="block truncate text-[0.78rem] text-muted">{t.nav.ibMenuDesc}</span>
                      </span>
                    </Link>

                    {menuBrokers.map((b) => (
                      <Link
                        key={b.id}
                        to={lp(`/${b.slug}`)}
                        className="group/item flex items-center gap-3.5 rounded-[14px] p-2.5 transition-colors hover:bg-tint/[0.06]"
                      >
                        <BrokerBadge
                          name={b.name}
                          shortCode={b.shortCode}
                          bg={b.brandBg}
                          fg={b.brandFg}
                          logoUrl={b.logoUrl}
                          size={38}
                          radius={9}
                        />
                        <span className="min-w-0">
                          <span className="flex items-center gap-1.5 text-[0.9rem] font-semibold text-strong">
                            <span>{b.name}</span>
                            {b.ibRefUrl && (
                              <span className="rounded bg-[#00e676]/15 px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#00e676]">
                                IB
                              </span>
                            )}
                          </span>
                          <span className="block truncate text-[0.78rem] text-muted">
                            ★ {b.tpScore?.toFixed(1)} · {b.licenses[0]}
                          </span>
                        </span>
                      </Link>
                    ))}

                    <Link
                      to={lp('/category/broker-reviews')}
                      className="group/item flex items-center gap-3.5 rounded-[14px] p-2.5 transition-colors hover:bg-tint/[0.06]"
                    >
                      <span className="grid h-[38px] w-[38px] shrink-0 place-items-center rounded-[11px] border border-tint/10 bg-gradient-to-br from-brand/15 to-royal/20 text-accent transition-colors group-hover/item:border-accent/40">
                        <svg className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="1.6" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75 11.25 15 15 9.75m-3-7.04A11.96 11.96 0 0 1 3.6 6 12 12 0 0 0 3 9.75c0 5.6 3.82 10.3 9 11.62 5.18-1.33 9-6.03 9-11.62 0-1.31-.21-2.57-.6-3.75h-.15c-3.2 0-6.1-1.25-8.25-3.29Z" />
                        </svg>
                      </span>
                      <span className="min-w-0">
                        <span className="block text-[0.9rem] font-semibold text-strong">{t.nav.allBrokerReviewsTitle}</span>
                        <span className="block truncate text-[0.78rem] text-muted">{t.nav.allBrokerReviewsDesc}</span>
                      </span>
                    </Link>
                  </div>
                  <Link
                    to={lp('/brokers')}
                    className="flex items-center justify-between border-t border-tint/[0.07] bg-tint/[0.02] px-5 py-3.5 text-[0.84rem] text-soft transition-colors hover:text-strong"
                  >
                    {t.nav.viewFullRanking}
                    <svg className="h-3.5 w-3.5" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6">
                      <path d="M3 8h10m-4-4 4 4-4 4" />
                    </svg>
                  </Link>
                </div>
              </div>
            </div>

            {/* 3. Dedicated IB Partners Nav Pill */}
            <Link
              to={lp('/ib-partners')}
              className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 font-display text-[0.86rem] font-semibold text-[#00e676] transition-colors hover:bg-[#00e676]/10 xl:px-3.5"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-[#00e676] shadow-[0_0_8px_#00e676]" />
              {t.nav.ibPartners}
            </Link>

            {/* 4. Macro Terminal */}
            <Link
              to={lp('/macro-terminal')}
              className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 font-display text-[0.86rem] font-medium text-accent transition-colors hover:bg-tint/[0.06] hover:text-strong xl:px-3.5"
            >
              {t.nav.macroTerminal}
            </Link>

            {/* 4A. Algo Trade & Bot Trade Showcase */}
            <Link
              to={lp('/algo-bots')}
              className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 font-display text-[0.86rem] font-medium text-soft transition-colors hover:bg-tint/[0.06] hover:text-strong xl:px-3.5"
            >
              🤖 Algo &amp; Bots
            </Link>

            {/* 4B. Live Forex News Wire */}
            <Link
              to={lp('/news')}
              className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 font-display text-[0.86rem] font-medium text-soft transition-colors hover:bg-tint/[0.06] hover:text-strong xl:px-3.5"
            >
              {isVi ? 'Tin Forex' : 'News'}
            </Link>

            {/* 5. Review sách */}
            <Link
              to={lp('/books')}
              className="rounded-full px-3 py-2 font-display text-[0.86rem] font-medium text-soft transition-colors hover:text-strong xl:px-3.5"
            >
              {t.nav.books}
            </Link>

            {/* 6. Giới thiệu */}
            <Link
              to={lp('/about')}
              className="rounded-full px-3 py-2 font-display text-[0.86rem] font-medium text-soft transition-colors hover:text-strong xl:px-3.5"
            >
              {t.nav.about}
            </Link>
          </nav>

          {/* Right Actions: Language Switcher + Search + Theme + CTA */}
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            {/* Multilingual Switcher Dropdown */}
            <div ref={langMenuRef} className="relative">
              <button
                type="button"
                onClick={() => setLangMenuOpen((v) => !v)}
                aria-expanded={langMenuOpen}
                aria-label="Select language"
                className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-full border border-tint/10 bg-tint/[0.04] px-3 font-mono text-xs font-bold text-strong transition-colors hover:border-tint/25"
              >
                <span className="text-sm leading-none">{localeMeta.flag}</span>
                <span>{localeMeta.shortLabel}</span>
                <svg
                  className={`h-3 w-3 opacity-60 transition-transform ${langMenuOpen ? 'rotate-180' : ''}`}
                  viewBox="0 0 12 12"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                >
                  <path d="m3 4.5 3 3 3-3" />
                </svg>
              </button>

              {langMenuOpen && (
                <div className="absolute right-0 top-full z-[80] mt-2 w-44">
                  <div className="menu-panel p-1.5">
                    {SUPPORTED_LOCALES.map((loc) => {
                      const active = loc.code === locale;
                      return (
                        <button
                          key={loc.code}
                          type="button"
                          onClick={() => {
                            switchLocale(loc.code);
                            setLangMenuOpen(false);
                          }}
                          className={`flex w-full cursor-pointer items-center justify-between rounded-xl px-3 py-2 text-left text-xs font-medium transition ${
                            active
                              ? 'bg-brand/15 font-bold text-accent'
                              : 'text-soft hover:bg-tint/[0.06] hover:text-strong'
                          }`}
                        >
                          <span className="flex items-center gap-2">
                            <span className="text-sm">{loc.flag}</span>
                            <span>{loc.label}</span>
                          </span>
                          {active && <span>✓</span>}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            <Link
              to={lp('/search')}
              className="hdr-search hidden h-10 items-center gap-2 rounded-full border border-tint/[0.08] bg-tint/[0.03] px-3.5 text-sm text-soft transition-colors hover:border-tint/20 hover:text-strong sm:flex"
              aria-label={t.nav.search}
              title={`${t.nav.search} (/)`}
            >
              <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                <path strokeLinecap="round" d="m20 20-4.2-4.2M10.8 17.6a6.8 6.8 0 1 0 0-13.6 6.8 6.8 0 0 0 0 13.6Z" />
              </svg>
              <span className="hidden xl:inline">{t.nav.search}</span>
            </Link>

            <button
              type="button"
              onClick={toggleTheme}
              className="hdr-icon hidden h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full border border-tint/10 bg-tint/[0.04] text-strong transition-colors hover:border-tint/25 sm:flex"
              aria-label={themeLabel}
              title={themeLabel}
            >
              {theme === 'dark' ? (
                <svg className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="1.7" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M21.75 15A9.72 9.72 0 0 1 18 15.75c-5.39 0-9.75-4.37-9.75-9.75 0-1.33.27-2.6.75-3.75A9.75 9.75 0 0 0 3 11.25C3 16.64 7.37 21 12.75 21a9.75 9.75 0 0 0 9-6Z"
                  />
                </svg>
              ) : (
                <svg className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="1.7" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M12 3v2.25m6.36.39-1.59 1.59M21 12h-2.25m-.39 6.36-1.59-1.59M12 18.75V21m-4.77-4.23-1.59 1.59M5.25 12H3m4.23-4.77L5.64 5.64M15.75 12a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0Z"
                  />
                </svg>
              )}
            </button>

            <a
              href={SITE_FB_GROUP_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="TAKEPROFIT Facebook Group"
              title="Group Facebook TAKEPROFIT"
              className="hdr-icon hidden h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#1877F2]/35 bg-[#1877F2]/15 text-[#60a5fa] transition-colors hover:bg-[#1877F2]/25 sm:flex"
            >
              <svg className="h-[17px] w-[17px]" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M9.101 23.691v-7.98H6.627v-3.667h2.474v-1.58c0-4.085 1.848-5.978 5.858-5.978.401 0 .955.042 1.468.103a8.68 8.68 0 0 1 1.141.195v3.325a8.623 8.623 0 0 0-.653-.036 26.805 26.805 0 0 0-.733-.009c-.707 0-1.259.096-1.675.309a1.686 1.686 0 0 0-.679.622c-.258.42-.374.995-.374 1.752v1.297h3.919l-.386 2.103-.287 1.564h-3.246v8.245C19.396 23.238 24 18.179 24 12.044c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.628 3.874 10.35 9.101 11.647Z" />
              </svg>
            </a>

            <a
              href={SITE_TG_CHANNEL_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="TAKEPROFIT Telegram Channel"
              title="Telegram Channel TAKEPROFIT"
              className="hdr-icon hidden h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#26A5E4]/35 bg-[#26A5E4]/15 text-[#38bdf8] transition-colors hover:bg-[#26A5E4]/25 sm:flex"
            >
              <svg className="h-[17px] w-[17px]" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z" />
              </svg>
            </a>

            {/* User Account / Google Sign-In Button */}
            {user ? (
              <div ref={userMenuRef} className="relative shrink-0">
                <button
                  type="button"
                  onClick={() => setUserMenuOpen((v) => !v)}
                  aria-expanded={userMenuOpen}
                  aria-label="Account profile menu"
                  className="inline-flex h-10 shrink-0 cursor-pointer items-center gap-2 rounded-full border border-tint/15 bg-tint/[0.05] pl-1.5 pr-2.5 text-xs font-semibold text-strong transition hover:border-accent/40 sm:pr-3"
                >
                  {profile?.avatar_url ? (
                    <img
                      src={profile.avatar_url}
                      alt={profile.full_name || 'User'}
                      className="h-7 w-7 shrink-0 rounded-full object-cover"
                    />
                  ) : (
                    <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-brand/25 font-mono text-xs font-bold text-accent">
                      {(profile?.full_name || user.email || 'U')[0].toUpperCase()}
                    </span>
                  )}
                  <span className="hidden max-w-[96px] truncate sm:inline">
                    {profile?.full_name || user.email?.split('@')[0]}
                  </span>
                  {isAdmin && (
                    <span className="hidden rounded bg-[#00e676]/20 px-1.5 py-0.5 font-mono text-[9px] font-bold text-[#00e676] sm:inline">
                      ADMIN
                    </span>
                  )}
                  <svg
                    className={`h-3 w-3 shrink-0 opacity-60 transition-transform ${userMenuOpen ? 'rotate-180' : ''}`}
                    viewBox="0 0 12 12"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    aria-hidden="true"
                  >
                    <path d="m3 4.5 3 3 3-3" />
                  </svg>
                </button>

                {userMenuOpen && (
                  <div className="absolute right-0 top-full z-[80] mt-2 w-60 max-w-[calc(100vw-2rem)]">
                    <div className="menu-panel overflow-hidden p-2">
                      <div className="border-b border-line px-3 py-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <p className="truncate text-xs font-bold text-strong">
                            {profile?.full_name || 'Trader'}
                          </p>
                          {isAdmin && (
                            <span className="shrink-0 rounded bg-[#00e676]/20 px-1.5 py-0.5 font-mono text-[9px] font-bold text-[#00e676]">
                              ADMIN
                            </span>
                          )}
                        </div>
                        <p className="mt-0.5 truncate font-mono text-[11px] text-muted">{user.email}</p>
                      </div>
                      <div className="mt-1.5 space-y-1">
                        {isAdmin && (
                          <Link
                            to={lp('/admin')}
                            onClick={() => setUserMenuOpen(false)}
                            className="flex items-center justify-between rounded-xl px-3 py-2 text-xs font-semibold text-[#00e676] hover:bg-[#00e676]/10"
                          >
                            <span>⚙️ Admin Console</span>
                            <span>●</span>
                          </Link>
                        )}
                        <Link
                          to={lp('/ctrader-license')}
                          onClick={() => setUserMenuOpen(false)}
                          className="flex items-center justify-between rounded-xl px-3 py-2 text-xs font-semibold text-soft hover:bg-tint/[0.06] hover:text-strong"
                        >
                          <span>🔑 cTrader Licenses</span>
                        </Link>
                        <button
                          type="button"
                          onClick={async () => {
                            setUserMenuOpen(false);
                            await signOut();
                          }}
                          className="flex w-full cursor-pointer items-center rounded-xl px-3 py-2 text-left text-xs font-semibold text-rose hover:bg-rose/10"
                        >
                          Sign Out
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <Link
                to={lp('/login')}
                className="btn btn-primary hidden shrink-0 !px-4 !py-2 !text-sm sm:inline-flex"
              >
                {isVi ? 'Đăng nhập' : 'Sign In'}
              </Link>
            )}

            <button
              type="button"
              onClick={toggleMobile}
              className="hdr-icon flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-tint/10 bg-tint/[0.04] text-strong lg:hidden"
              aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileOpen}
            >
              <svg className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                {mobileOpen ? (
                  <path strokeLinecap="round" d="M6 6l12 12M18 6 6 18" />
                ) : (
                  <path strokeLinecap="round" d="M4 9h16M4 15h16" />
                )}
              </svg>
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="relative h-[calc(100dvh-72px)] overflow-y-auto overscroll-contain bg-bg/95 backdrop-blur-2xl lg:hidden">
            <nav className="relative px-5 pb-12 pt-3 sm:px-8" aria-label="Mobile menu">
              <div className="flex items-stretch gap-2">
                <Link
                  to={lp('/search')}
                  className="flex min-w-0 flex-1 items-center gap-3 rounded-2xl border border-tint/10 bg-tint/[0.04] px-4 py-3 text-[0.92rem] text-faint"
                >
                  <svg className="h-[18px] w-[18px] text-soft" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                    <path strokeLinecap="round" d="m20 20-4.2-4.2M10.8 17.6a6.8 6.8 0 1 0 0-13.6 6.8 6.8 0 0 0 0 13.6Z" />
                  </svg>
                  <span className="truncate">{t.nav.search}...</span>
                </Link>
                <button
                  type="button"
                  onClick={toggleTheme}
                  className="hdr-icon flex w-12 shrink-0 items-center justify-center rounded-2xl border border-tint/10 bg-tint/[0.04] text-strong sm:hidden"
                  aria-label={themeLabel}
                >
                  {theme === 'dark' ? '🌙' : '☀️'}
                </button>
              </div>

              {/* Mobile Auth Bar */}
              <div className="mt-3">
                {user ? (
                  <div className="flex items-center justify-between gap-2 rounded-2xl border border-tint/10 bg-tint/[0.04] px-3.5 py-2.5">
                    <div className="min-w-0">
                      <p className="truncate text-xs font-bold text-strong">
                        {profile?.full_name || user.email}
                      </p>
                      <p className="truncate font-mono text-[10.5px] text-muted">{user.email}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => void signOut()}
                      className="shrink-0 cursor-pointer rounded-xl border border-rose/35 bg-rose/10 px-3 py-1.5 text-xs font-semibold text-rose"
                    >
                      Sign Out
                    </button>
                  </div>
                ) : (
                  <Link
                    to={lp('/login')}
                    className="btn btn-primary flex w-full items-center justify-center !py-2.5 !text-sm"
                  >
                    {isVi ? 'Đăng nhập / Đăng nhập Google' : 'Sign In / Continue with Google'}
                  </Link>
                )}
              </div>

              {/* Mobile 6-Language Switcher Bar */}
              <div className="mt-3 flex flex-wrap gap-1.5 rounded-2xl border border-tint/10 bg-tint/[0.03] p-2">
                {SUPPORTED_LOCALES.map((loc) => (
                  <button
                    key={loc.code}
                    type="button"
                    onClick={() => switchLocale(loc.code)}
                    className={`flex-1 cursor-pointer rounded-xl px-2 py-1.5 font-mono text-xs font-bold transition ${
                      loc.code === locale
                        ? 'bg-brand text-white'
                        : 'text-soft hover:bg-tint/10 hover:text-strong'
                    }`}
                  >
                    {loc.flag} {loc.shortLabel}
                  </button>
                ))}
              </div>

              <div className="mt-3 grid grid-cols-2 gap-2.5">
                {[
                  { to: lp('/ib-partners'), label: t.nav.ibPartners, green: true },
                  { to: lp('/algo-bots'), label: 'Algo & Bot Trade', green: true },
                  { to: lp('/news'), label: isVi ? 'Tin Forex Live' : 'Forex News Wire', green: false },
                  { to: lp('/macro-terminal'), label: t.nav.macroTerminal, green: false },
                  { to: lp('/brokers'), label: t.nav.brokers, green: false },
                  ...(isAdmin ? [{ to: lp('/admin'), label: 'Admin CMS', green: true }] : []),
                ].map((q) => (
                  <Link
                    key={q.to}
                    to={q.to}
                    className="glass flex min-h-[56px] items-center gap-2.5 !rounded-[18px] px-3 py-2.5 font-display text-[0.86rem] font-semibold text-strong"
                  >
                    <span className={`h-2 w-2 rounded-full ${q.green ? 'bg-[#00e676]' : 'bg-accent'}`} />
                    {q.label}
                  </Link>
                ))}
              </div>

              <div className="mt-5 space-y-1 border-t border-tint/[0.08] pt-4">
                {[
                  { to: lp('/category/forex-academy'), title: t.nav.knowledge, sub: 'Price Action, SMC, Risk Management' },
                  { to: lp('/category/trading-platforms'), title: isVi ? 'Nền tảng Trade' : 'Trading Platforms', sub: 'cTrader, MT5 & ECN Execution Guides' },
                  { to: lp('/books'), title: t.nav.books, sub: 'Classic Trading & Investing Books' },
                  { to: lp('/category/forex-promotions'), title: t.nav.promos, sub: 'Broker Bonuses & Contests' },
                  { to: lp('/about'), title: t.nav.about, sub: 'takeprofit.cloud' },
                ].map((m) => (
                  <Link
                    key={m.to}
                    to={m.to}
                    className="flex items-center justify-between rounded-2xl px-2 py-3 transition-colors hover:bg-tint/[0.05]"
                  >
                    <span>
                      <span className="block font-display text-[1rem] font-semibold text-strong">{m.title}</span>
                      <span className="block text-[0.8rem] text-muted">{m.sub}</span>
                    </span>
                    <span className="text-muted">→</span>
                  </Link>
                ))}
              </div>

              <div className="mt-6">
                <DaoTraderCard />
              </div>
            </nav>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main id="main" className="flex-1">
        <React.Suspense
          fallback={
            <div className="flex min-h-[60vh] items-center justify-center px-5 pt-28 text-center">
              <div className="inline-flex items-center gap-3 rounded-full border border-tint/10 bg-tint/[0.04] px-5 py-2.5 text-sm font-medium text-soft">
                <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-accent shadow-[0_0_10px_#a78bfa]" />
                <span>{isVi ? 'Đang tải dữ liệu TAKEPROFIT...' : 'Loading TAKEPROFIT...'}</span>
              </div>
            </div>
          }
        >
          <Outlet />
        </React.Suspense>
      </main>

      {/* TAKEPROFIT Multilingual Footer (takeprofit.cloud) */}
      <footer className="relative mt-24 overflow-hidden border-t border-line sm:mt-32">
        <div className="aurora aurora-soft !top-auto !-bottom-[500px]" />
        <div className="relative mx-auto max-w-[1240px] px-5 pb-10 pt-20 sm:px-8">
          <div className="grid gap-14 lg:grid-cols-[1.2fr_2fr]">
            <div>
              <Link to={lp('/')} className="flex shrink-0 items-center" aria-label="TAKEPROFIT, home">
                <SinvestLogo height={40} />
              </Link>
              <p className="mt-6 max-w-sm leading-relaxed text-muted">{t.footer.tagline}</p>

              {/* Official Community CTAs: Facebook Group + Telegram Group & Channel */}
              <div className="mt-5 flex flex-wrap gap-2">
                <a
                  href={SITE_FB_GROUP_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-[#1877F2]/40 bg-[#1877F2]/15 px-3.5 py-2 font-display text-xs font-bold text-[#93c5fd] transition hover:bg-[#1877F2]/25 hover:text-white"
                >
                  <svg className="h-3.5 w-3.5 text-[#1877F2]" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M9.101 23.691v-7.98H6.627v-3.667h2.474v-1.58c0-4.085 1.848-5.978 5.858-5.978.401 0 .955.042 1.468.103a8.68 8.68 0 0 1 1.141.195v3.325a8.623 8.623 0 0 0-.653-.036 26.805 26.805 0 0 0-.733-.009c-.707 0-1.259.096-1.675.309a1.686 1.686 0 0 0-.679.622c-.258.42-.374.995-.374 1.752v1.297h3.919l-.386 2.103-.287 1.564h-3.246v8.245C19.396 23.238 24 18.179 24 12.044c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.628 3.874 10.35 9.101 11.647Z" />
                  </svg>
                  <span>Facebook Group ↗</span>
                </a>
                <a
                  href={SITE_TG_GROUP_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-[#26A5E4]/40 bg-[#26A5E4]/15 px-3.5 py-2 font-display text-xs font-bold text-[#38bdf8] transition hover:bg-[#26A5E4]/25 hover:text-white"
                >
                  <svg className="h-3.5 w-3.5 text-[#26A5E4]" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z" />
                  </svg>
                  <span>Telegram Group ↗</span>
                </a>
                <a
                  href={SITE_TG_CHANNEL_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-[#00e676]/40 bg-[#00e676]/12 px-3.5 py-2 font-display text-xs font-bold text-[#00e676] transition hover:bg-[#00e676]/22 hover:text-white"
                >
                  <span>📣 Telegram Channel ↗</span>
                </a>
              </div>

              {/* Crawlable Multilingual SEO Hreflang Internal Link Mesh */}
              <div className="mt-6 flex flex-wrap items-center gap-1.5">
                {SUPPORTED_LOCALES.map((loc) => (
                  <Link
                    key={loc.code}
                    to={buildLocalizedPath(basePath, loc.code)}
                    hrefLang={loc.hreflang}
                    className={`rounded-lg border px-2.5 py-1 font-mono text-xs transition ${
                      loc.code === locale
                        ? 'border-accent/40 bg-brand/15 font-bold text-accent'
                        : 'border-tint/10 bg-tint/[0.03] text-muted hover:text-strong'
                    }`}
                  >
                    {loc.flag} {loc.label}
                  </Link>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3 sm:gap-10">
              <div>
                <p className="font-display text-sm font-semibold text-strong">{t.footer.topicsCol}</p>
                <ul className="mt-5 space-y-3.5 leading-snug">
                  <li>
                    <Link to={lp('/category/forex-academy')} className="text-sm text-muted transition-colors hover:text-accent">
                      {isVi ? 'Kiến thức Forex' : 'Forex Academy'}
                    </Link>
                  </li>
                  <li>
                    <Link to={lp('/category/stock-investing')} className="text-sm text-muted transition-colors hover:text-accent">
                      {isVi ? 'Kiến thức chứng khoán' : 'Equities & Investing'}
                    </Link>
                  </li>
                  <li>
                    <Link to={lp('/category/trading-platforms')} className="text-sm font-medium text-accent transition-colors hover:underline">
                      {isVi ? 'Nền tảng Trade (cTrader / MT5)' : 'Trading Platforms (cTrader / MT5)'}
                    </Link>
                  </li>
                  <li>
                    <Link to={lp('/course')} className="text-sm text-muted transition-colors hover:text-accent">
                      Forex 101 Course
                    </Link>
                  </li>
                  <li>
                    <Link to={lp('/books')} className="text-sm text-muted transition-colors hover:text-accent">
                      {t.nav.books}
                    </Link>
                  </li>
                </ul>
              </div>

              <div>
                <p className="font-display text-sm font-semibold text-strong">{t.footer.brokersCol}</p>
                <ul className="mt-5 space-y-3.5 leading-snug">
                  <li>
                    <Link to={lp('/ib-partners')} className="text-sm font-semibold text-[#00e676] transition-colors hover:underline">
                      {t.nav.ibPartners} (IC Markets &amp; FxPro)
                    </Link>
                  </li>
                  <li>
                    <Link to={lp('/brokers')} className="text-sm text-muted transition-colors hover:text-accent">
                      {t.nav.brokerRankingTitle}
                    </Link>
                  </li>
                  <li>
                    <Link to={lp('/ic-markets-review')} className="text-sm text-muted transition-colors hover:text-accent">
                      IC Markets
                    </Link>
                  </li>
                  <li>
                    <Link to={lp('/fxpro-review')} className="text-sm text-muted transition-colors hover:text-accent">
                      FxPro
                    </Link>
                  </li>
                </ul>
              </div>

              <div>
                <p className="font-display text-sm font-semibold text-strong">{t.footer.platformCol}</p>
                <ul className="mt-5 space-y-3.5 leading-snug">
                  <li>
                    <Link to={lp('/macro-terminal')} className="text-sm font-medium text-accent transition-colors hover:underline">
                      Macro &amp; Rate Spread Terminal
                    </Link>
                  </li>
                  <li>
                    <Link to={lp('/news')} className="text-sm font-medium text-accent transition-colors hover:underline">
                      {isVi ? 'Tin Tức Thị Trường Live' : 'Live Market News Wire'}
                    </Link>
                  </li>
                  <li>
                    <Link to={lp('/algo-bots')} className="text-sm font-medium text-[#00e5ff] transition-colors hover:underline">
                      Algo Trade &amp; Bot Trade (Free Trials)
                    </Link>
                  </li>
                  <li>
                    <Link to={lp('/ctrader-license')} className="text-sm font-medium text-[#00e676] transition-colors hover:underline">
                      cTrader Algo / Tool License Manager
                    </Link>
                  </li>
                  <li>
                    <Link to={lp('/about')} className="text-sm text-muted transition-colors hover:text-accent">
                      {t.nav.about}
                    </Link>
                  </li>
                  <li>
                    <Link to={lp('/blog')} className="text-sm text-muted transition-colors hover:text-accent">
                      Blog
                    </Link>
                  </li>
                  <li>
                    <Link to={lp('/search')} className="text-sm text-muted transition-colors hover:text-accent">
                      {t.nav.search}
                    </Link>
                  </li>
                </ul>
              </div>
            </div>
          </div>

          <div className="mt-16 border-t border-line pt-8">
            {/* Legal & Compliance Navigation Row (AdSense / GDPR / Affiliate Disclosure) */}
            <nav
              aria-label="Legal and compliance"
              className="mb-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-muted"
            >
              <Link to={lp('/privacy')} className="transition-colors hover:text-accent">
                {isVi ? 'Chính sách bảo mật' : 'Privacy Policy'}
              </Link>
              <Link to={lp('/terms')} className="transition-colors hover:text-accent">
                {isVi ? 'Điều khoản sử dụng' : 'Terms of Service'}
              </Link>
              <Link to={lp('/affiliate-disclosure')} className="transition-colors hover:text-accent">
                {isVi ? 'Công bố Affiliate & IB' : 'Affiliate & IB Disclosure'}
              </Link>
              <Link to={lp('/cookie-policy')} className="transition-colors hover:text-accent">
                {isVi ? 'Chính sách Cookie' : 'Cookie Policy'}
              </Link>
              <Link to={lp('/disclaimer')} className="transition-colors hover:text-accent">
                {isVi ? 'Cảnh báo rủi ro' : 'Risk Disclaimer'}
              </Link>
              <Link to={lp('/gdpr')} className="transition-colors hover:text-accent">
                GDPR
              </Link>
            </nav>

            <div className="flex flex-col gap-4 text-xs leading-relaxed text-faint sm:flex-row sm:items-start sm:justify-between">
              <p>{t.footer.copyright}</p>
              <p className="max-w-xl sm:text-right">{t.footer.disclaimer}</p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};
