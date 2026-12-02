import { lazy, Suspense } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import ErrorBoundary from "./components/ui/ErrorBoundary";
import PageLoader from "./components/ui/PageLoader";
import BackToTop from "./components/ui/BackToTop";

const MainPage = lazy(() => import("./components/pages/MainPage"));
const AboutPage = lazy(() => import("./components/pages/AboutPage"));
const CareersPage = lazy(() => import("./components/pages/CareersPage"));
const NewsPage = lazy(() => import("./components/pages/NewsPage"));
const ContactPage = lazy(() => import("./components/pages/ContactPage"));
const WarrantyPage = lazy(() => import("./components/pages/WarrantyPage"));
const WarrantyDocPage = lazy(() =>
  import("./components/pages/WarrantyDocPage")
);

// The catalog and brochures (/catalog, /catalog/:slug, /brochures/:id) are
// withdrawn from 2026-12-01 while management decides who may see them; their
// files sit in _withdrawn/brochures, outside public/, so nothing serves them.
// Old links fall through to the home page below. Reverting the withdrawal
// commit puts all of it back.
const App = () => (
  <ErrorBoundary>
    <BrowserRouter>
      <Suspense fallback={<PageLoader />}>
        <Routes>
          <Route path="/" element={<MainPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/careers" element={<CareersPage />} />
          <Route path="/news" element={<NewsPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/warranty" element={<WarrantyPage />} />
          <Route path="/warranty/:id" element={<WarrantyDocPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
      <BackToTop />
    </BrowserRouter>
  </ErrorBoundary>
);

export default App;
