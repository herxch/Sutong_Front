import { lazy, Suspense } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import ErrorBoundary from "./components/ui/ErrorBoundary";
import PageLoader from "./components/ui/PageLoader";
import BackToTop from "./components/ui/BackToTop";
import LegacyCatalogRedirect from "./components/pages/LegacyCatalogRedirect";
import ExternalRedirect from "./components/pages/ExternalRedirect";
import REDIRECTS from "./components/config/redirects.json";

const MainPage = lazy(() => import("./components/pages/MainPage"));
const AboutPage = lazy(() => import("./components/pages/AboutPage"));
const CatalogPage = lazy(() => import("./components/pages/CatalogPage"));
const CareersPage = lazy(() => import("./components/pages/CareersPage"));
const NewsPage = lazy(() => import("./components/pages/NewsPage"));
const ContactPage = lazy(() => import("./components/pages/ContactPage"));
const BrochurePage = lazy(() => import("./components/pages/BrochurePage"));
const WarrantyPage = lazy(() => import("./components/pages/WarrantyPage"));
const WarrantyDocPage = lazy(() =>
  import("./components/pages/WarrantyDocPage")
);

const App = () => (
  <ErrorBoundary>
    <BrowserRouter>
      <Suspense fallback={<PageLoader />}>
        <Routes>
          <Route path="/" element={<MainPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/catalog" element={<CatalogPage />} />
          {/* catalog.sutongctr.com/<slug> lands here; see config/legacyCatalog.js */}
          <Route path="/catalog/:slug" element={<LegacyCatalogRedirect />} />
          <Route path="/careers" element={<CareersPage />} />
          <Route path="/news" element={<NewsPage />} />
          <Route path="/contact" element={<ContactPage />} />
          {/* Opens after an email check; see layouts/Brochure/BrochureGate.js */}
          <Route path="/brochures/:id" element={<BrochurePage />} />
          {/* Old links straight to a file (/brochures/<id>/source.pdf, which
              Google indexed and people emailed) land on that brochure's gate. */}
          <Route path="/brochures/:id/*" element={<BrochurePage />} />
          <Route path="/warranty" element={<WarrantyPage />} />
          <Route path="/warranty/:id" element={<WarrantyDocPage />} />
          {/* Paths of ours that now live elsewhere; see config/redirects.json. */}
          {REDIRECTS.flatMap((r) =>
            [r.route, `${r.route}/*`].map((path) => (
              <Route
                key={path}
                path={path}
                element={<ExternalRedirect to={r.to} title={r.title} />}
              />
            ))
          )}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
      <BackToTop />
    </BrowserRouter>
  </ErrorBoundary>
);

export default App;
