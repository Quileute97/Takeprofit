import React, { useEffect, useState } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { BROKERS } from '../data/brokers';
import { BrokerBadge, DaoTraderCard, SinvestLogo } from './Visuals';
import { SeoHead } from './SeoHead';

export const Layout: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    if (typeof document !== 'undefined') {
      return document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
    }
    return 'dark';
  });

  // Scroll to top & close mobile drawer on route change
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    setMobileOpen(false);
    document.body.style.overflow = '';
  }, [location.pathname, location.search]);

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
        if (searchInput && window.location.pathname.startsWith('/tim-kiem')) {
          searchInput.focus();
        } else {
          navigate('/tim-kiem');
        }
      }
    };

    document.addEventListener('pointermove', onPointerMove);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [navigate]);

  // IntersectionObserver for [data-reveal] elements on every route
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('in');
            observer.unobserve(entry.target);
          }
        }
      },
      { rootMargin: '0px 0px -6% 0px' }
    );

    const nodes = document.querySelectorAll('[data-reveal]');
    nodes.forEach((n) => observer.observe(n));
    return () => observer.disconnect();
  }, [location.pathname, location.search]);

  const toggleTheme = () => {
    const next = theme === 'light' ? 'dark' : 'light';
    const root = document.documentElement;
    root.classList.add('theme-switching');
    root.setAttribute('data-theme', next);
    document
      .querySelectorAll('meta[name="theme-color"]')
      .forEach((m) => m.setAttribute('content', next === 'light' ? '#e9ecf1' : '#06070b'));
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

  const menuBrokers = ['exness', 'icmarkets', 'tickmill', 'xm', 'fbs']
    .map((id) => BROKERS.find((b) => b.id === id))
    .filter(Boolean) as typeof BROKERS;

  const themeLabel = theme === 'light' ? 'Chuyển sang giao diện tối' : 'Chuyển sang giao diện sáng';

  return (
    <div className="flex min-h-dvh flex-col">
      <SeoHead />
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[70] focus:rounded-full focus:bg-inverse focus:px-4 focus:py-2 focus:text-on-inverse"
      >
        Chuyển tới nội dung chính
      </a>

      {/* Fixed Glass Header */}
      <header id="site-header" className="fixed inset-x-0 top-0 z-50 transition-all duration-500">
        <div
          id="header-bg"
          className={`absolute inset-0 -z-10 border-b backdrop-blur-xl transition-all duration-500 ${
            scrolled || mobileOpen ? 'border-line opacity-100' : 'border-transparent opacity-0'
          }`}
          style={{ background: 'rgb(var(--bg-rgb) / 0.76)' }}
        />

        <div className="mx-auto flex h-[72px] max-w-[1240px] items-center justify-between gap-6 px-5 sm:px-8">
          <Link to="/" className="flex shrink-0 items-center" aria-label="TAKEPROFIT, trang chủ">
            <SinvestLogo height={34} />
          </Link>

          {/* Centered Desktop Pill Nav */}
          <nav
            className="nav-pill absolute left-1/2 hidden w-max -translate-x-1/2 items-center gap-1 whitespace-nowrap rounded-full border border-tint/[0.08] bg-tint/[0.04] p-1.5 backdrop-blur-xl lg:flex"
            aria-label="Menu chính"
          >
            {/* 1. Kiến thức Mega Menu */}
            <div className="group relative">
              <Link
                to="/chuyen-muc/kien-thuc-forex"
                className="flex items-center gap-1 rounded-full px-3 py-2 font-display text-[0.9rem] font-medium text-soft transition-colors hover:text-strong xl:px-4"
              >
                Kiến thức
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
                        to: '/chuyen-muc/kien-thuc-forex',
                        title: 'Kiến thức Forex',
                        desc: 'Phân tích kỹ thuật, nến, chỉ báo',
                        icon: 'M3 13.13C3 12.5 3.5 12 4.13 12h2.25c.62 0 1.12.5 1.12 1.13v6.75c0 .62-.5 1.12-1.12 1.12H4.13C3.5 21 3 20.5 3 19.88v-6.75ZM9.75 8.63c0-.63.5-1.13 1.13-1.13h2.25c.62 0 1.12.5 1.12 1.13v11.25c0 .62-.5 1.12-1.12 1.12h-2.25c-.63 0-1.13-.5-1.13-1.12V8.63ZM16.5 4.13c0-.63.5-1.13 1.13-1.13h2.25C20.5 3 21 3.5 21 4.13v15.75c0 .62-.5 1.12-1.12 1.12h-2.25c-.63 0-1.13-.5-1.13-1.12V4.13Z',
                      },
                      {
                        to: '/chuyen-muc/kien-thuc-chung-khoan',
                        title: 'Kiến thức chứng khoán',
                        desc: 'Cổ phiếu, định giá, đầu tư dài hạn',
                        icon: 'M2.25 18 9 11.25l4.3 4.3a11.95 11.95 0 0 1 5.81-5.52l2.74-1.22m0 0-5.94-2.28m5.94 2.28-2.28 5.94',
                      },
                      {
                        to: '/khoa-hoc/forex-101',
                        title: 'Khóa học cho người mới',
                        desc: 'Lộ trình bài bản từ con số 0',
                        icon: 'M4.26 10.15A50.6 50.6 0 0 0 2.66 15.6 60.4 60.4 0 0 1 12 20.9a60.4 60.4 0 0 1 9.34-5.3 50.6 50.6 0 0 0-1.6-5.45m-15.48 0A50.7 50.7 0 0 1 12 6.1a50.7 50.7 0 0 1 7.74 4.05M6.75 15a.75.75 0 1 0 0-1.5.75.75 0 0 0 0 1.5Zm0 0v-3.68A55.4 55.4 0 0 1 12 8.44',
                      },
                      {
                        to: '/chuyen-muc/huong-dan-mo-tai-khoan-forex',
                        title: 'Hướng dẫn mở tài khoản',
                        desc: 'Đăng ký, xác minh, nạp rút',
                        icon: 'M18 7.5v3m0 0v3m0-3h3m-3 0h-3m-2.25-4.13a3.38 3.38 0 1 1-6.75 0 3.38 3.38 0 0 1 6.75 0ZM3 19.24v-.12a6.38 6.38 0 0 1 12.75 0v.12A12.32 12.32 0 0 1 9.37 21c-2.33 0-4.5-.64-6.37-1.76Z',
                      },
                      {
                        to: '/chuyen-muc/ngoi-den-huyen-thoai',
                        title: 'Ngôi đền huyền thoại',
                        desc: 'Chân dung các trader huyền thoại',
                        icon: 'M11.48 3.5a.56.56 0 0 1 1.04 0l2.13 5.11c.08.2.27.33.47.34l5.52.45c.5.04.7.66.32.99l-4.2 3.6a.56.56 0 0 0-.18.56l1.28 5.38a.56.56 0 0 1-.84.61l-4.72-2.88a.56.56 0 0 0-.59 0l-4.72 2.88a.56.56 0 0 1-.84-.61l1.28-5.38a.56.56 0 0 0-.18-.56l-4.2-3.6a.56.56 0 0 1 .32-.99l5.52-.45c.2-.01.39-.14.47-.34L11.48 3.5Z',
                      },
                      {
                        to: '/chuyen-muc/bai-viet',
                        title: 'Chuyện Trading',
                        desc: 'Góc nhìn, tâm lý, bài học thực chiến',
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
                    to="/chuyen-muc/kien-thuc-forex"
                    className="flex items-center justify-between border-t border-tint/[0.07] bg-tint/[0.02] px-5 py-3.5 text-[0.84rem] text-soft transition-colors hover:text-strong"
                  >
                    Xem tất cả mục Kiến thức
                    <svg className="h-3.5 w-3.5" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6">
                      <path d="M3 8h10m-4-4 4 4-4 4" />
                    </svg>
                  </Link>
                </div>
              </div>
            </div>

            {/* 2. Sàn forex Mega Menu */}
            <div className="group relative">
              <Link
                to="/san"
                className="flex items-center gap-1 rounded-full px-3 py-2 font-display text-[0.9rem] font-medium text-soft transition-colors hover:text-strong xl:px-4"
              >
                Sàn forex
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
                <div className="menu-panel w-[600px] translate-y-2 overflow-hidden transition-transform duration-500 group-hover:translate-y-0">
                  <div className="grid grid-cols-2 gap-1 p-2.5">
                    <Link
                      to="/san"
                      className="group/item flex items-center gap-3.5 rounded-[14px] p-2.5 transition-colors hover:bg-tint/[0.06]"
                    >
                      <span className="grid h-[38px] w-[38px] shrink-0 place-items-center rounded-[11px] border border-tint/10 bg-gradient-to-br from-brand/15 to-royal/20 text-accent transition-colors group-hover/item:border-accent/40">
                        <svg className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="1.6" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 6.75h12M8.25 12h12m-12 5.25h12M3.75 6.75h.01v.01h-.01v-.01ZM3.75 12h.01v.01h-.01V12Zm0 5.25h.01v.01h-.01v-.01Z" />
                        </svg>
                      </span>
                      <span className="min-w-0">
                        <span className="block text-[0.9rem] font-semibold text-strong">Bảng xếp hạng sàn</span>
                        <span className="block truncate text-[0.78rem] text-muted">56 sàn, xếp theo Trustpilot và FPA</span>
                      </span>
                    </Link>

                    <Link
                      to="/chuyen-muc/danh-gia-chi-tiet-cac-san-forex"
                      className="group/item flex items-center gap-3.5 rounded-[14px] p-2.5 transition-colors hover:bg-tint/[0.06]"
                    >
                      <span className="grid h-[38px] w-[38px] shrink-0 place-items-center rounded-[11px] border border-tint/10 bg-gradient-to-br from-brand/15 to-royal/20 text-accent transition-colors group-hover/item:border-accent/40">
                        <svg className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="1.6" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75 11.25 15 15 9.75m-3-7.04A11.96 11.96 0 0 1 3.6 6 12 12 0 0 0 3 9.75c0 5.6 3.82 10.3 9 11.62 5.18-1.33 9-6.03 9-11.62 0-1.31-.21-2.57-.6-3.75h-.15c-3.2 0-6.1-1.25-8.25-3.29Z" />
                        </svg>
                      </span>
                      <span className="min-w-0">
                        <span className="block text-[0.9rem] font-semibold text-strong">Tất cả đánh giá sàn</span>
                        <span className="block truncate text-[0.78rem] text-muted">Giấy phép, phí, nạp rút từng sàn</span>
                      </span>
                    </Link>

                    {menuBrokers.map((b) => (
                      <Link
                        key={b.id}
                        to={`/${b.slug}`}
                        className="group/item flex items-center gap-3.5 rounded-[14px] p-2.5 transition-colors hover:bg-tint/[0.06]"
                      >
                        <BrokerBadge name={b.name} shortCode={b.shortCode} bg={b.brandBg} fg={b.brandFg} size={38} radius={9} />
                        <span className="min-w-0">
                          <span className="block text-[0.9rem] font-semibold text-strong">{b.name}</span>
                          <span className="block truncate text-[0.78rem] text-muted">Đánh giá chi tiết sàn {b.name}</span>
                        </span>
                      </Link>
                    ))}
                  </div>
                  <Link
                    to="/san"
                    className="flex items-center justify-between border-t border-tint/[0.07] bg-tint/[0.02] px-5 py-3.5 text-[0.84rem] text-soft transition-colors hover:text-strong"
                  >
                    Xem bảng xếp hạng đầy đủ
                    <svg className="h-3.5 w-3.5" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6">
                      <path d="M3 8h10m-4-4 4 4-4 4" />
                    </svg>
                  </Link>
                </div>
              </div>
            </div>

            {/* 3. Ưu đãi & Sự kiện */}
            <div className="group relative">
              <Link
                to="/chuyen-muc/tong-hop-khuyen-mai-forex"
                className="flex items-center gap-1 rounded-full px-3 py-2 font-display text-[0.9rem] font-medium text-soft transition-colors hover:text-strong xl:px-4"
              >
                Ưu đãi &amp; Sự kiện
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
                <div className="menu-panel w-[380px] translate-y-2 overflow-hidden transition-transform duration-500 group-hover:translate-y-0">
                  <div className="grid gap-1 p-2.5">
                    {[
                      {
                        to: '/chuyen-muc/tong-hop-khuyen-mai-forex',
                        title: 'Khuyến mãi Forex',
                        desc: 'Bonus, hoàn phí đang diễn ra',
                        icon: 'M21 11.25v8.25a1.5 1.5 0 0 1-1.5 1.5H5.25a1.5 1.5 0 0 1-1.5-1.5v-8.25M12 4.88A2.63 2.63 0 1 0 9.38 7.5H12m0-2.63V7.5m0-2.63A2.63 2.63 0 1 1 14.63 7.5H12m0 0V21m-8.63-9.75h17.25c.62 0 1.13-.5 1.13-1.13v-1.5c0-.62-.5-1.12-1.13-1.12H3.38c-.63 0-1.13.5-1.13 1.13v1.5c0 .62.5 1.12 1.13 1.12Z',
                      },
                      {
                        to: '/chuyen-muc/tong-hop-cuoc-thi-forex',
                        title: 'Cuộc thi Forex',
                        desc: 'Giải đấu trading có thưởng',
                        icon: 'M16.5 18.75h-9m9 0a3 3 0 0 1 3 3h-15a3 3 0 0 1 3-3m9 0v-3.38c0-.62-.5-1.12-1.12-1.12h-.87m-5.76 0h-.87c-.62 0-1.13.5-1.13 1.13v3.37m2-4.5a6.02 6.02 0 0 0 2.25.45c.81 0 1.58-.16 2.25-.45m-4.5 0a6.01 6.01 0 0 1-3.5-5.48V4.24A49 49 0 0 1 12 3.75c1.62 0 3.21.08 4.77.24v5.03a6.01 6.01 0 0 1-3.5 5.48',
                      },
                      {
                        to: '/chuyen-muc/tin-doi-tac',
                        title: 'Tin đối tác',
                        desc: 'Cập nhật nền tảng & thông báo sàn',
                        icon: 'M12 6.04A8.97 8.97 0 0 0 6 3.75c-1.05 0-2.06.18-3 .51v14.25A8.99 8.99 0 0 1 6 18c2.3 0 4.4.87 6 2.29m0-14.25a8.97 8.97 0 0 1 6-2.29c1.05 0 2.06.18 3 .51v14.25A8.99 8.99 0 0 0 18 18a8.97 8.97 0 0 0-6 2.29m0-14.25v14.25',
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
                </div>
              </div>
            </div>

            <Link
              to="/macro-terminal"
              className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 font-display text-[0.9rem] font-medium text-accent transition-colors hover:bg-tint/[0.06] hover:text-strong xl:px-4"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-[#00e676] shadow-[0_0_8px_#00e676]" />
              Macro Terminal
            </Link>
            <Link
              to="/chuyen-muc/review-sach"
              className="rounded-full px-3 py-2 font-display text-[0.9rem] font-medium text-soft transition-colors hover:text-strong xl:px-4"
            >
              Review sách
            </Link>
            <Link
              to="/gioi-thieu"
              className="rounded-full px-3 py-2 font-display text-[0.9rem] font-medium text-soft transition-colors hover:text-strong xl:px-4"
            >
              Giới thiệu
            </Link>
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-2">
            <Link
              to="/tim-kiem"
              className="hdr-search hidden h-10 items-center gap-2 rounded-full border border-tint/[0.08] bg-tint/[0.03] px-4 text-sm text-soft transition-colors hover:border-tint/20 hover:text-strong sm:flex lg:max-xl:px-3"
              aria-label="Tìm kiếm (phím tắt /)"
              title="Tìm kiếm (nhấn phím /)"
            >
              <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                <path strokeLinecap="round" d="m20 20-4.2-4.2M10.8 17.6a6.8 6.8 0 1 0 0-13.6 6.8 6.8 0 0 0 0 13.6Z" />
              </svg>
              <span className="lg:max-xl:hidden">Tìm kiếm</span>
            </Link>

            <Link
              to="/tim-kiem"
              className="flex h-10 w-10 items-center justify-center rounded-full text-soft sm:hidden"
              aria-label="Tìm kiếm"
            >
              <svg className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                <path strokeLinecap="round" d="m20 20-4.2-4.2M10.8 17.6a6.8 6.8 0 1 0 0-13.6 6.8 6.8 0 0 0 0 13.6Z" />
              </svg>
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
              href="https://www.facebook.com/groups/daotrader/"
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-primary hidden !px-4 !py-2 !text-sm sm:inline-flex"
            >
              Tham gia
            </a>

            <button
              type="button"
              onClick={toggleMobile}
              className="hdr-icon flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-tint/10 bg-tint/[0.04] text-strong lg:hidden"
              aria-label={mobileOpen ? 'Đóng menu' : 'Mở menu'}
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
            <nav className="relative px-5 pb-12 pt-3 sm:px-8" aria-label="Menu mobile">
              <div className="flex items-stretch gap-2">
                <Link
                  to="/tim-kiem"
                  className="flex min-w-0 flex-1 items-center gap-3 rounded-2xl border border-tint/10 bg-tint/[0.04] px-4 py-3.5 text-[0.95rem] text-faint"
                >
                  <svg className="h-[18px] w-[18px] text-soft" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                    <path strokeLinecap="round" d="m20 20-4.2-4.2M10.8 17.6a6.8 6.8 0 1 0 0-13.6 6.8 6.8 0 0 0 0 13.6Z" />
                  </svg>
                  <span className="truncate">Tìm bài viết, sàn, kiến thức...</span>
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

              <div className="mt-3 grid grid-cols-2 gap-2.5">
                {[
                  { to: '/macro-terminal', label: 'Macro Terminal' },
                  { to: '/san', label: 'Xếp hạng sàn' },
                  { to: '/chuyen-muc/kien-thuc-forex', label: 'Kiến thức Forex' },
                  { to: '/khoa-hoc/forex-101', label: 'Khóa học người mới' },
                ].map((q) => (
                  <Link
                    key={q.to}
                    to={q.to}
                    className="glass flex min-h-[58px] items-center gap-2.5 !rounded-[18px] px-3 py-2.5 font-display text-[0.86rem] font-semibold text-strong"
                  >
                    <span className="h-2 w-2 rounded-full bg-accent" />
                    {q.label}
                  </Link>
                ))}
              </div>

              <div className="mt-6 space-y-1 border-t border-tint/[0.08] pt-4">
                {[
                  { to: '/chuyen-muc/kien-thuc-chung-khoan', title: 'Kiến thức chứng khoán', sub: 'Cổ phiếu, P/E, ROE, báo cáo tài chính' },
                  { to: '/chuyen-muc/danh-gia-chi-tiet-cac-san-forex', title: 'Đánh giá sàn Forex', sub: 'Giấy phép FCA, ASIC, CySEC & nạp rút' },
                  { to: '/chuyen-muc/bai-viet', title: 'Chuyện Trading', sub: 'Tâm lý giao dịch, kinh nghiệm thi quỹ' },
                  { to: '/chuyen-muc/tong-hop-khuyen-mai-forex', title: 'Khuyến mãi & Sự kiện', sub: 'Bonus sàn & giải đấu trading' },
                  { to: '/gioi-thieu', title: 'Giới thiệu TAKEPROFIT', sub: 'Về đội ngũ sáng lập từ 2019' },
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

              <div className="mt-7">
                <DaoTraderCard />
              </div>
            </nav>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main id="main" className="flex-1">
        <Outlet />
      </main>

      {/* TAKEPROFIT Footer (takeprofit.cloud) */}
      <footer className="relative mt-24 overflow-hidden border-t border-line sm:mt-32">
        <div className="aurora aurora-soft !top-auto !-bottom-[500px]" />
        <div className="relative mx-auto max-w-[1240px] px-5 pb-10 pt-20 sm:px-8">
          <div className="grid gap-14 lg:grid-cols-[1.2fr_2fr]">
            <div>
              <Link to="/" className="flex shrink-0 items-center" aria-label="TAKEPROFIT, trang chủ">
                <SinvestLogo height={40} />
              </Link>
              <p className="mt-6 max-w-sm leading-relaxed text-muted">
                Nền tảng kiến thức giao dịch, đánh giá sàn minh bạch &amp; phân tích vĩ mô định lượng cho trader Việt tại <strong className="font-semibold text-soft">takeprofit.cloud</strong>.
              </p>
              <div className="mt-7 flex items-center gap-2.5">
                <a
                  href="https://www.facebook.com/Sinvestvn/"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Facebook"
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-tint/10 bg-tint/[0.03] text-muted transition-colors hover:border-tint/25 hover:text-strong"
                >
                  <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M13.5 21v-7.5h2.6l.4-3h-3V8.6c0-.9.3-1.5 1.5-1.5h1.6V4.4a21 21 0 0 0-2.3-.1c-2.3 0-3.9 1.4-3.9 4v2.2H7.8v3h2.6V21h3.1Z" />
                  </svg>
                </a>
                <a
                  href="https://x.com/sinvestvn"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="X"
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-tint/10 bg-tint/[0.03] text-muted transition-colors hover:border-tint/25 hover:text-strong"
                >
                  <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M18.9 1.2h3.7l-8 9.1 9.4 12.5h-7.4l-5.8-7.6-6.6 7.6H.5l8.6-9.8L0 1.2h7.6l5.2 6.9 6.1-6.9Zm-1.3 19.5h2L6.5 3.2H4.3l13.3 17.5Z" />
                  </svg>
                </a>
                <a
                  href="https://m.me/Sinvestvn"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Messenger"
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-tint/10 bg-tint/[0.03] transition-colors hover:border-tint/25"
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
                    <defs>
                      <radialGradient id="msgr" cx="0.19" cy="0.99" r="1.1">
                        <stop offset="0" stopColor="#0099FF" />
                        <stop offset="0.6" stopColor="#A033FF" />
                        <stop offset="0.9" stopColor="#FF5280" />
                        <stop offset="1" stopColor="#FF7061" />
                      </radialGradient>
                    </defs>
                    <path
                      fill="url(#msgr)"
                      d="M.001 11.639C.001 4.949 5.241 0 12.001 0S24 4.95 24 11.639c0 6.689-5.24 11.638-12 11.638-1.21 0-2.38-.16-3.47-.46a.96.96 0 0 0-.64.05l-2.39 1.05a.96.96 0 0 1-1.35-.85l-.07-2.14a.97.97 0 0 0-.32-.68A11.39 11.39 0 0 1 .002 11.64Z"
                    />
                    <path
                      fill="#fff"
                      d="m8.321 9.449-3.52 5.6c-.35.53.32 1.139.82.75l3.79-2.87c.26-.2.6-.2.87 0l2.8 2.1c.84.63 2.04.4 2.6-.48l3.52-5.6c.35-.53-.32-1.13-.82-.75l-3.79 2.87c-.25.2-.6.2-.86 0l-2.8-2.1a1.8 1.8 0 0 0-2.61.48Z"
                    />
                  </svg>
                </a>
                <a
                  href="https://zalo.me/0888919198"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ml-1 inline-flex items-center gap-2 text-sm text-muted transition-colors hover:text-strong"
                >
                  <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
                    <rect width="24" height="24" rx="6" fill="#0068FF" />
                    <text
                      x="12"
                      y="15.4"
                      fill="#fff"
                      fontFamily="Arial, Helvetica, sans-serif"
                      fontSize="8.6"
                      fontWeight="700"
                      textAnchor="middle"
                    >
                      Zalo
                    </text>
                  </svg>
                  Nhắn Zalo
                </a>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3 sm:gap-10">
              <div>
                <p className="font-display text-sm font-semibold text-strong">Chủ đề</p>
                <ul className="mt-5 space-y-3.5 leading-snug">
                  <li>
                    <Link to="/chuyen-muc/kien-thuc-forex" className="text-sm text-muted transition-colors hover:text-accent">
                      Kiến thức Forex
                    </Link>
                  </li>
                  <li>
                    <Link to="/chuyen-muc/kien-thuc-chung-khoan" className="text-sm text-muted transition-colors hover:text-accent">
                      Kiến thức chứng khoán
                    </Link>
                  </li>
                  <li>
                    <Link to="/khoa-hoc/forex-101" className="text-sm text-muted transition-colors hover:text-accent">
                      Khóa học Forex cho người mới
                    </Link>
                  </li>
                  <li>
                    <Link to="/chuyen-muc/danh-gia-chi-tiet-cac-san-forex" className="text-sm text-muted transition-colors hover:text-accent">
                      Đánh giá sàn Forex
                    </Link>
                  </li>
                  <li>
                    <Link to="/chuyen-muc/review-sach" className="text-sm text-muted transition-colors hover:text-accent">
                      Review sách tài chính, trading
                    </Link>
                  </li>
                </ul>
              </div>

              <div>
                <p className="font-display text-sm font-semibold text-strong">Sàn forex</p>
                <ul className="mt-5 space-y-3.5 leading-snug">
                  <li>
                    <Link to="/san" className="text-sm text-muted transition-colors hover:text-accent">
                      Xếp hạng sàn
                    </Link>
                  </li>
                  <li>
                    <Link to="/chuyen-muc/danh-gia-chi-tiet-cac-san-forex" className="text-sm text-muted transition-colors hover:text-accent">
                      Đánh giá sàn
                    </Link>
                  </li>
                  <li>
                    <Link to="/chuyen-muc/tong-hop-khuyen-mai-forex" className="text-sm text-muted transition-colors hover:text-accent">
                      Khuyến mãi
                    </Link>
                  </li>
                </ul>
              </div>

              <div>
                <p className="font-display text-sm font-semibold text-strong">TAKEPROFIT</p>
                <ul className="mt-5 space-y-3.5 leading-snug">
                  <li>
                    <Link to="/gioi-thieu" className="text-sm text-muted transition-colors hover:text-accent">
                      Giới thiệu
                    </Link>
                  </li>
                  <li>
                    <Link to="/lien-he" className="text-sm text-muted transition-colors hover:text-accent">
                      Liên hệ
                    </Link>
                  </li>
                  <li>
                    <Link to="/blog" className="text-sm text-muted transition-colors hover:text-accent">
                      Tất cả bài viết
                    </Link>
                  </li>
                  <li>
                    <Link to="/macro-terminal" className="text-sm font-medium text-accent transition-colors hover:underline">
                      Macro &amp; Rate Spread Terminal
                    </Link>
                  </li>
                  <li>
                    <Link to="/tim-kiem" className="text-sm text-muted transition-colors hover:text-accent">
                      Tìm kiếm nhanh
                    </Link>
                  </li>
                </ul>
              </div>
            </div>
          </div>

          <div className="mt-20 flex flex-col gap-4 border-t border-line pt-8 text-xs leading-relaxed text-faint sm:flex-row sm:items-start sm:justify-between">
            <p>© 2019–2026 TAKEPROFIT (takeprofit.cloud). Bảo lưu mọi quyền.</p>
            <p className="max-w-xl sm:text-right">
              Giao dịch forex và CFD có rủi ro cao, bạn có thể mất toàn bộ vốn. Nội dung trên TAKEPROFIT (takeprofit.cloud) chỉ nhằm chia sẻ kiến thức &amp; dữ liệu tham khảo, không phải lời khuyên đầu tư. TAKEPROFIT là nền tảng thông tin độc lập và không thuộc sở hữu của bất kỳ sàn giao dịch nào được nhắc tới.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};
