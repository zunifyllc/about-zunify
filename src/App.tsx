import React, { useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { ZunifyProvider } from './context/ZunifyContext';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { HomePage } from './pages/HomePage';
import { ProductsDirectoryPage } from './pages/ProductsDirectoryPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { ComingSoonPage } from './pages/ComingSoonPage';
import { PlatformDirectoryPage } from './pages/PlatformDirectoryPage';
import { SearchPage } from './pages/SearchPage';
import {
  CareerDetailPage,
  CareersPage,
  CompanyEditorialPage,
  ContactPage,
  LeadershipPage,
} from './pages/CompanyPages';
import { InnovationPage, RoadmapPage } from './pages/InnovationPages';
import { CommitmentDetailPage, CommitmentsOverviewPage } from './pages/CommitmentsPages';
import { ArticleDetailPage, NewsListPage } from './pages/NewsroomPages';
import { LegalOrStaticPage, NotFoundPage } from './pages/LegalAndTrustPages';
import { ForgotPasswordPage, SignInPage } from './pages/AuthPages';
import { AdminDashboardPage } from './pages/AdminDashboardPage';

const ScrollToTop: React.FC = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
};

const PublicLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="min-h-screen flex flex-col bg-white text-[#202124]">
    <Header />
    <main id="main-content" className="flex-1">
      {children}
    </main>
    <Footer />
  </div>
);

const APP_SIBLINGS = [
  { label: 'All Applications', href: '/apps' },
  { label: 'Android Applications', href: '/apps/android' },
  { label: 'iOS Applications', href: '/apps/ios' },
  { label: 'Desktop Applications', href: '/desktop' },
  { label: 'Progressive Web Apps', href: '/pwa' },
];

const EXTENSION_SIBLINGS = [
  { label: 'All Extensions', href: '/extensions' },
  { label: 'Chrome Extensions', href: '/extensions/chrome' },
  { label: 'Firefox Extensions', href: '/extensions/firefox' },
  { label: 'Edge Extensions', href: '/extensions/edge' },
];

export default function App() {
  return (
    <BrowserRouter>
      <ZunifyProvider>
        <ScrollToTop />
        <Routes>
          {/* Enterprise Admin Route (Dedicated Dashboard Shell) */}
          <Route path="/admin/*" element={<AdminDashboardPage />} />

          {/* Public Corporate Website Shell */}
          <Route
            path="*"
            element={
              <PublicLayout>
                <Routes>
                  {/* Homepage */}
                  <Route path="/" element={<HomePage />} />

                  {/* Product Directory & Dedicated Product Pages */}
                  <Route path="/products" element={<ProductsDirectoryPage mode="all" />} />
                  <Route path="/products/available" element={<ProductsDirectoryPage mode="available" />} />
                  <Route path="/products/category/:slug" element={<ProductsDirectoryPage mode="category" />} />
                  <Route path="/products/:slug" element={<ProductDetailPage />} />

                  {/* Coming Soon Portal */}
                  <Route path="/coming-soon" element={<ComingSoonPage />} />

                  {/* Platform Directories */}
                  <Route
                    path="/websites"
                    element={
                      <PlatformDirectoryPage
                        title="Websites & Web Tools"
                        description="Browser-accessible Zunify websites and standalone web applications engineered for speed without desktop installation."
                        canonicalPath="/websites"
                        platformSlugs={['website', 'web-app']}
                      />
                    }
                  />
                  <Route
                    path="/apps"
                    element={
                      <PlatformDirectoryPage
                        title="Applications"
                        description="Mobile, desktop, and progressive web applications across the Zunify ecosystem."
                        canonicalPath="/apps"
                        platformSlugs={['android', 'ios', 'desktop', 'pwa']}
                        siblingLinks={APP_SIBLINGS}
                      />
                    }
                  />
                  <Route
                    path="/apps/android"
                    element={
                      <PlatformDirectoryPage
                        title="Android Applications"
                        description="Upcoming and verified Android applications developed by Zunify LLC."
                        canonicalPath="/apps/android"
                        platformSlugs={['android']}
                        siblingLinks={APP_SIBLINGS}
                      />
                    }
                  />
                  <Route
                    path="/apps/ios"
                    element={
                      <PlatformDirectoryPage
                        title="iOS Applications"
                        description="Future Zunify mobile experiences for iPhone and iPad."
                        canonicalPath="/apps/ios"
                        platformSlugs={['ios']}
                        siblingLinks={APP_SIBLINGS}
                      />
                    }
                  />
                  <Route
                    path="/extensions"
                    element={
                      <PlatformDirectoryPage
                        title="Browser Extensions"
                        description="Lightweight browser add-ons bringing Zunify tools directly into Chrome, Firefox, and Microsoft Edge."
                        canonicalPath="/extensions"
                        platformSlugs={['chrome-extension', 'firefox-extension', 'edge-extension']}
                        siblingLinks={EXTENSION_SIBLINGS}
                      />
                    }
                  />
                  <Route
                    path="/extensions/chrome"
                    element={
                      <PlatformDirectoryPage
                        title="Chrome Extensions"
                        description="Planned and verified Zunify extensions for Google Chrome."
                        canonicalPath="/extensions/chrome"
                        platformSlugs={['chrome-extension']}
                        siblingLinks={EXTENSION_SIBLINGS}
                      />
                    }
                  />
                  <Route
                    path="/extensions/firefox"
                    element={
                      <PlatformDirectoryPage
                        title="Firefox Extensions"
                        description="Future privacy-respecting Zunify add-ons for Mozilla Firefox."
                        canonicalPath="/extensions/firefox"
                        platformSlugs={['firefox-extension']}
                        siblingLinks={EXTENSION_SIBLINGS}
                      />
                    }
                  />
                  <Route
                    path="/extensions/edge"
                    element={
                      <PlatformDirectoryPage
                        title="Microsoft Edge Extensions"
                        description="Future Zunify browser extensions for Microsoft Edge."
                        canonicalPath="/extensions/edge"
                        platformSlugs={['edge-extension']}
                        siblingLinks={EXTENSION_SIBLINGS}
                      />
                    }
                  />
                  <Route
                    path="/desktop"
                    element={
                      <PlatformDirectoryPage
                        title="Desktop Applications"
                        description="Future offline-capable Zunify desktop releases."
                        canonicalPath="/desktop"
                        platformSlugs={['desktop']}
                        siblingLinks={APP_SIBLINGS}
                      />
                    }
                  />
                  <Route
                    path="/pwa"
                    element={
                      <PlatformDirectoryPage
                        title="Progressive Web Applications"
                        description="Installable browser-first Zunify web applications designed for desktop and mobile responsiveness."
                        canonicalPath="/pwa"
                        platformSlugs={['pwa']}
                        siblingLinks={APP_SIBLINGS}
                      />
                    }
                  />

                  {/* Innovation & Zunify Labs */}
                  <Route path="/innovation" element={<InnovationPage section="overview" />} />
                  <Route path="/innovation/labs" element={<InnovationPage section="labs" />} />
                  <Route path="/innovation/research" element={<InnovationPage section="research" />} />
                  <Route path="/innovation/experiments" element={<InnovationPage section="experiments" />} />
                  <Route path="/innovation/roadmap" element={<RoadmapPage />} />

                  {/* Company Information */}
                  <Route path="/about" element={<CompanyEditorialPage slug="about" canonicalPath="/about" />} />
                  <Route path="/about/our-story" element={<CompanyEditorialPage slug="our-story" canonicalPath="/about/our-story" />} />
                  <Route path="/about/mission" element={<CompanyEditorialPage slug="mission" canonicalPath="/about/mission" />} />
                  <Route path="/about/leadership" element={<LeadershipPage />} />
                  <Route path="/about/technology" element={<CompanyEditorialPage slug="technology" canonicalPath="/about/technology" />} />
                  <Route path="/about/careers" element={<CareersPage />} />
                  <Route path="/about/careers/:slug" element={<CareerDetailPage />} />
                  <Route path="/about/contact" element={<ContactPage />} />

                  {/* Commitments */}
                  <Route path="/commitments" element={<CommitmentsOverviewPage />} />
                  <Route path="/commitments/:slug" element={<CommitmentDetailPage />} />

                  {/* Newsroom & Press */}
                  <Route path="/news" element={<NewsListPage mode="all" />} />
                  <Route path="/newsroom" element={<NewsListPage mode="all" />} />
                  <Route path="/press" element={<NewsListPage mode="press" />} />
                  <Route path="/news/category/:slug" element={<NewsListPage mode="category" />} />
                  <Route path="/news/:slug" element={<ArticleDetailPage />} />

                  {/* Global Search */}
                  <Route path="/search" element={<SearchPage />} />

                  {/* Legal, Trust, Support & Brand */}
                  <Route path="/support" element={<LegalOrStaticPage slug="support" canonicalPath="/support" />} />
                  <Route path="/brand" element={<LegalOrStaticPage slug="brand" canonicalPath="/brand" />} />
                  <Route path="/privacy" element={<LegalOrStaticPage slug="privacy" canonicalPath="/privacy" />} />
                  <Route path="/terms" element={<LegalOrStaticPage slug="terms" canonicalPath="/terms" />} />
                  <Route path="/cookies" element={<LegalOrStaticPage slug="cookies" canonicalPath="/cookies" />} />
                  <Route path="/security" element={<LegalOrStaticPage slug="security" canonicalPath="/security" />} />
                  <Route path="/accessibility" element={<LegalOrStaticPage slug="accessibility" canonicalPath="/accessibility" />} />
                  <Route
                    path="/responsible-technology"
                    element={<LegalOrStaticPage slug="responsible-technology" canonicalPath="/responsible-technology" />}
                  />

                  {/* Auth Routes */}
                  <Route path="/sign-in" element={<SignInPage />} />
                  <Route path="/forgot-password" element={<ForgotPasswordPage />} />

                  {/* Custom 404 */}
                  <Route path="*" element={<NotFoundPage />} />
                </Routes>
              </PublicLayout>
            }
          />
        </Routes>
      </ZunifyProvider>
    </BrowserRouter>
  );
}
