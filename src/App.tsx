import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import { AboutPage } from './pages/AboutPage';
import { BooksPage } from './pages/BooksPage';
import { BrokersPage } from './pages/BrokersPage';
import { CategoryPage } from './pages/CategoryPage';
import { CoursePage } from './pages/CoursePage';
import { DetailPage } from './pages/DetailPage';
import { HomePage } from './pages/HomePage';
import { MacroTerminalPage } from './pages/MacroTerminalPage';
import { SearchPage } from './pages/SearchPage';

export const App: React.FC = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<HomePage />} />
          <Route path="/macro-terminal" element={<MacroTerminalPage />} />
          <Route path="/terminal" element={<MacroTerminalPage />} />
          <Route path="/san" element={<BrokersPage />} />
          <Route path="/khoa-hoc" element={<CoursePage />} />
          <Route path="/khoa-hoc/forex-101" element={<CoursePage />} />
          <Route path="/blog" element={<CategoryPage allBlog />} />
          <Route path="/chuyen-muc/review-sach" element={<BooksPage />} />

          {/* Broker category aliases matching sinvest.io URLs */}
          <Route path="/chuyen-muc/exness" element={<DetailPage brokerAliasId="exness" />} />
          <Route path="/chuyen-muc/icmarkets" element={<DetailPage brokerAliasId="icmarkets" />} />
          <Route path="/chuyen-muc/xm" element={<DetailPage brokerAliasId="xm" />} />
          <Route path="/chuyen-muc/tickmill" element={<DetailPage brokerAliasId="tickmill" />} />
          <Route path="/chuyen-muc/fbs" element={<DetailPage brokerAliasId="fbs" />} />
          <Route path="/chuyen-muc/nordfx" element={<DetailPage brokerAliasId="nordfx" />} />
          <Route path="/chuyen-muc/etoro" element={<DetailPage brokerAliasId="etoro" />} />

          <Route path="/chuyen-muc/:slug" element={<CategoryPage />} />
          <Route path="/tim-kiem" element={<SearchPage />} />
          <Route path="/gioi-thieu" element={<AboutPage />} />
          <Route path="/lien-he" element={<AboutPage />} />
          <Route path="/media-kit" element={<AboutPage />} />

          {/* Article, Broker Review & Course Lesson Detail */}
          <Route path="/:slug" element={<DetailPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
};

export default App;
