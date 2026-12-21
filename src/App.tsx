import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import { I18nProvider } from './i18n/I18nContext';
import { NON_DEFAULT_LOCALE_CODES } from './i18n/translations';
import { AboutPage } from './pages/AboutPage';
import { BooksPage } from './pages/BooksPage';
import { BrokersPage } from './pages/BrokersPage';
import { CategoryPage } from './pages/CategoryPage';
import { CoursePage } from './pages/CoursePage';
import { CtraderLicensePage } from './pages/CtraderLicensePage';
import { DetailPage } from './pages/DetailPage';
import { HomePage } from './pages/HomePage';
import { IbPartnersPage } from './pages/IbPartnersPage';
import { MacroTerminalPage } from './pages/MacroTerminalPage';
import { SearchPage } from './pages/SearchPage';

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
      <Route path={p('/ctrader-license')} element={<CtraderLicensePage />} />
      <Route path={p('/license')} element={<CtraderLicensePage />} />
      <Route path={p('/quan-ly-license')} element={<CtraderLicensePage />} />
      <Route path={p('/doi-tac-ib')} element={<IbPartnersPage />} />
      <Route path={p('/ib')} element={<IbPartnersPage />} />
      <Route path={p('/chuyen-muc/doi-tac-ib')} element={<IbPartnersPage />} />
      <Route path={p('/san')} element={<BrokersPage />} />
      <Route path={p('/khoa-hoc')} element={<CoursePage />} />
      <Route path={p('/khoa-hoc/forex-101')} element={<CoursePage />} />
      <Route path={p('/blog')} element={<CategoryPage allBlog />} />
      <Route path={p('/chuyen-muc/review-sach')} element={<BooksPage />} />

      {/* Broker category aliases */}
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
      <Route path={p('/gioi-thieu')} element={<AboutPage />} />
      <Route path={p('/lien-he')} element={<AboutPage />} />
      <Route path={p('/media-kit')} element={<AboutPage />} />

      {/* Article, Broker Review & Course Lesson Detail */}
      <Route path={p('/:slug')} element={<DetailPage />} />
    </>
  );
}

export const App: React.FC = () => {
  return (
    <BrowserRouter>
      <I18nProvider>
        <Routes>
          <Route element={<Layout />}>
            {/* Default Vietnamese (vi) routes */}
            {renderLocalizedChildRoutes('')}

            {/* Multilingual SEO routes (/en/*, /zh/*, /ja/*, /ko/*, /th/*) */}
            {NON_DEFAULT_LOCALE_CODES.map((code) => (
              <React.Fragment key={code}>
                {renderLocalizedChildRoutes(`/${code}`)}
              </React.Fragment>
            ))}

            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </I18nProvider>
    </BrowserRouter>
  );
};

export default App;
