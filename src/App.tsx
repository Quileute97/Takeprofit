import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AuthProvider } from './auth/AuthContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Layout } from './components/Layout';
import { I18nProvider } from './i18n/I18nContext';
import { NON_DEFAULT_LOCALE_CODES } from './i18n/translations';
import { AboutPage } from './pages/AboutPage';
import { BooksPage } from './pages/BooksPage';
import { BrokersPage } from './pages/BrokersPage';
import { CategoryPage } from './pages/CategoryPage';
import { CoursePage } from './pages/CoursePage';
import { DetailPage } from './pages/DetailPage';
import { HomePage } from './pages/HomePage';
import { IbPartnersPage } from './pages/IbPartnersPage';
import { LegalPage } from './pages/LegalPage';
import { MacroTerminalPage } from './pages/MacroTerminalPage';
import { SearchPage } from './pages/SearchPage';

const CtraderLicensePage = lazy(() =>
  import('./pages/CtraderLicensePage').then((m) => ({ default: m.CtraderLicensePage }))
);
const AlgoBotsPage = lazy(() =>
  import('./pages/AlgoBotsPage').then((m) => ({ default: m.AlgoBotsPage }))
);
const AlgoBotDetailPage = lazy(() =>
  import('./pages/AlgoBotDetailPage').then((m) => ({ default: m.AlgoBotDetailPage }))
);
const AdminPage = lazy(() =>
  import('./pages/AdminPage').then((m) => ({ default: m.AdminPage }))
);
const AuthPage = lazy(() =>
  import('./pages/AuthPage').then((m) => ({ default: m.AuthPage }))
);
const ForexNewsPage = lazy(() =>
  import('./pages/ForexNewsPage').then((m) => ({ default: m.ForexNewsPage }))
);

const RouteLoadingFallback: React.FC = () => (
  <div className="flex min-h-[60vh] items-center justify-center px-5 pt-28 text-center">
    <div className="inline-flex items-center gap-3 rounded-full border border-tint/10 bg-tint/[0.04] px-5 py-2.5 text-sm font-medium text-soft">
      <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-accent shadow-[0_0_10px_#7cc8ff]" />
      <span>Loading TAKEPROFIT...</span>
    </div>
  </div>
);

/** Redirects legacy /en and /en/* paths to canonical root /* so Google indexes English at / without duplicates */
const LegacyEnRedirect: React.FC = () => {
  const location = useLocation();
  const stripped = location.pathname.replace(/^\/en(?=\/|$)/i, '') || '/';
  return <Navigate to={`${stripped}${location.search}${location.hash}`} replace />;
};

function renderLocalizedChildRoutes(prefix = '') {
  const p = (sub: string) => (prefix ? `${prefix}${sub}` : sub);
  return (
    <>
      {prefix ? (
        <Route path={prefix} element={<HomePage />} />
      ) : (
        <Route index element={<HomePage />} />
      )}
      <Route path={p('/macro-terminal')} element={<MacroTerminalPage />} />
      <Route path={p('/terminal')} element={<MacroTerminalPage />} />
      <Route path={p('/news')} element={<ForexNewsPage />} />
      <Route path={p('/forex-news')} element={<ForexNewsPage />} />
      <Route path={p('/algo-bots')} element={<AlgoBotsPage />} />
      <Route path={p('/algo-bots/:slug')} element={<AlgoBotDetailPage />} />
      <Route path={p('/algo-trade')} element={<AlgoBotsPage />} />
      <Route path={p('/algo-trade/:slug')} element={<AlgoBotDetailPage />} />
      <Route path={p('/bots')} element={<AlgoBotsPage />} />
      <Route path={p('/bots/:slug')} element={<AlgoBotDetailPage />} />
      <Route path={p('/chuyen-muc/algo-trade')} element={<AlgoBotsPage />} />
      <Route path={p('/ctrader-license')} element={<CtraderLicensePage />} />
      <Route path={p('/license')} element={<CtraderLicensePage />} />
      <Route path={p('/quan-ly-license')} element={<CtraderLicensePage />} />
      <Route path={p('/admin')} element={<AdminPage />} />
      <Route path={p('/admin/*')} element={<AdminPage />} />
      <Route path={p('/login')} element={<AuthPage initialMode="signin" />} />
      <Route path={p('/signup')} element={<AuthPage initialMode="signup" />} />
      <Route path={p('/auth')} element={<AuthPage initialMode="signin" />} />
      <Route path={p('/auth/callback')} element={<AuthPage isCallback />} />
      <Route path={p('/doi-tac-ib')} element={<IbPartnersPage />} />
      <Route path={p('/ib-partners')} element={<IbPartnersPage />} />
      <Route path={p('/ib')} element={<IbPartnersPage />} />
      <Route path={p('/chuyen-muc/doi-tac-ib')} element={<IbPartnersPage />} />
      <Route path={p('/san')} element={<BrokersPage />} />
      <Route path={p('/brokers')} element={<BrokersPage />} />
      <Route path={p('/khoa-hoc')} element={<CoursePage />} />
      <Route path={p('/course')} element={<CoursePage />} />
      <Route path={p('/khoa-hoc/forex-101')} element={<CoursePage />} />
      <Route path={p('/blog')} element={<CategoryPage allBlog />} />
      <Route path={p('/chuyen-muc/review-sach')} element={<BooksPage />} />
      <Route path={p('/books')} element={<BooksPage />} />

      {/* Canonical English Category & Broker Alias Routes */}
      <Route path={p('/category/exness')} element={<DetailPage brokerAliasId="exness" />} />
      <Route path={p('/category/icmarkets')} element={<DetailPage brokerAliasId="icmarkets" />} />
      <Route path={p('/category/fxpro')} element={<DetailPage brokerAliasId="fxpro" />} />
      <Route path={p('/category/xm')} element={<DetailPage brokerAliasId="xm" />} />
      <Route path={p('/category/tickmill')} element={<DetailPage brokerAliasId="tickmill" />} />
      <Route path={p('/category/fbs')} element={<DetailPage brokerAliasId="fbs" />} />
      <Route path={p('/category/nordfx')} element={<DetailPage brokerAliasId="nordfx" />} />
      <Route path={p('/category/etoro')} element={<DetailPage brokerAliasId="etoro" />} />
      <Route path={p('/category/:slug')} element={<CategoryPage />} />

      {/* Legacy Vietnamese Category Aliases (Edge Worker also issues HTTP 301) */}
      <Route path={p('/chuyen-muc/exness')} element={<DetailPage brokerAliasId="exness" />} />
      <Route path={p('/chuyen-muc/icmarkets')} element={<DetailPage brokerAliasId="icmarkets" />} />
      <Route path={p('/chuyen-muc/fxpro')} element={<DetailPage brokerAliasId="fxpro" />} />
      <Route path={p('/chuyen-muc/xm')} element={<DetailPage brokerAliasId="xm" />} />
      <Route path={p('/chuyen-muc/tickmill')} element={<DetailPage brokerAliasId="tickmill" />} />
      <Route path={p('/chuyen-muc/fbs')} element={<DetailPage brokerAliasId="fbs" />} />
      <Route path={p('/chuyen-muc/nordfx')} element={<DetailPage brokerAliasId="nordfx" />} />
      <Route path={p('/chuyen-muc/etoro')} element={<DetailPage brokerAliasId="etoro" />} />
      <Route path={p('/chuyen-muc/:slug')} element={<CategoryPage />} />
      <Route path={p('/tim-kiem')} element={<SearchPage />} />
      <Route path={p('/search')} element={<SearchPage />} />
      <Route path={p('/gioi-thieu')} element={<AboutPage />} />
      <Route path={p('/about')} element={<AboutPage />} />
      <Route path={p('/lien-he')} element={<AboutPage />} />
      <Route path={p('/media-kit')} element={<AboutPage />} />

      {/* Legal & Compliance Pages (AdSense, GDPR, Affiliate Disclosure) */}
      <Route path={p('/privacy')} element={<LegalPage docKey="privacy" />} />
      <Route path={p('/privacy-policy')} element={<Navigate to={p('/privacy')} replace />} />
      <Route path={p('/terms')} element={<LegalPage docKey="terms" />} />
      <Route path={p('/terms-of-service')} element={<Navigate to={p('/terms')} replace />} />
      <Route path={p('/affiliate-disclosure')} element={<LegalPage docKey="affiliate-disclosure" />} />
      <Route path={p('/cookie-policy')} element={<LegalPage docKey="cookie-policy" />} />
      <Route path={p('/disclaimer')} element={<LegalPage docKey="disclaimer" />} />
      <Route path={p('/gdpr')} element={<LegalPage docKey="gdpr" />} />

      {/* Article, Broker Review & Course Lesson Detail */}
      <Route path={p('/:slug')} element={<DetailPage />} />
    </>
  );
}

export const App: React.FC = () => {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <AuthProvider>
          <I18nProvider>
            <Suspense fallback={<RouteLoadingFallback />}>
              <Routes>
                {/* Canonicalize legacy /en & /en/* URLs to root English URLs */}
                <Route path="/en" element={<LegacyEnRedirect />} />
                <Route path="/en/*" element={<LegacyEnRedirect />} />

                <Route element={<Layout />}>
                  {/* Official Primary English (en) routes at / */}
                  {renderLocalizedChildRoutes('')}

                  {/* Localized SEO subpaths (/vi/*, /zh/*, /ja/*, /ko/*, /th/*) */}
                  {NON_DEFAULT_LOCALE_CODES.map((code) => (
                    <React.Fragment key={code}>
                      {renderLocalizedChildRoutes(`/${code}`)}
                    </React.Fragment>
                  ))}

                  <Route path="*" element={<Navigate to="/" replace />} />
                </Route>
              </Routes>
            </Suspense>
          </I18nProvider>
        </AuthProvider>
      </BrowserRouter>
    </ErrorBoundary>
  );
};

export default App;
