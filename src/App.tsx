import { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { CookieConsent } from './components/common/CookieConsent';
import { SiteFooter } from './components/layout/SiteFooter';
import { SiteHeader } from './components/layout/SiteHeader';
import { MotionProvider, PageFade, ScrollProgressLine } from './components/motion/MotionPrimitives';
import { DrawersOverlay } from './components/properties/DrawersOverlay';
import { ToastProvider } from './components/ui';
import { PlatformProvider, usePlatform } from './context/PlatformContext';
import { AboutPage } from './pages/AboutPage';
import { ContactPage } from './pages/ContactPage';
import { DevelopersPage } from './pages/DevelopersPage';
import { HomePage } from './pages/HomePage';
import { PrivacyPage, TermsPage } from './pages/LegalPages';
import { LocationsPage } from './pages/LocationsPage';
import { PropertiesPage } from './pages/PropertiesPage';
import { PropertyDetailPage } from './pages/PropertyDetailPage';
import { ServicesPage } from './pages/ServicesPage';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname]);
  return null;
}

function LocaleRedirect({ targetLocale }: { targetLocale: 'en' | 'ar' }) {
  const { setLocale } = usePlatform();
  useEffect(() => {
    setLocale(targetLocale);
  }, [setLocale, targetLocale]);
  return <Navigate to="/" replace />;
}

function AppShell() {
  const location = useLocation();
  const { locale } = usePlatform();

  return (
    <div className="min-h-screen flex flex-col bg-[var(--awzan-bg)] text-[var(--awzan-ink)]">
      <ScrollProgressLine />
      <ScrollToTop />
      <SiteHeader />
      <p className="px-5 py-2 text-center text-xs border-b border-[var(--awzan-border)]">
        {locale === 'ar' ? 'نسخة معاينة: العقارات المعروضة أمثلة، ونموذج الاستفسار غير متاح.' : 'Preview: listings are examples and online inquiries are disabled.'}
      </p>
      <main className="flex-1">
        <PageFade routeKey={location.pathname}>
          <Routes location={location}>
            <Route path="/" element={<HomePage />} />
            <Route path="/ar" element={<LocaleRedirect targetLocale="ar" />} />
            <Route path="/en" element={<LocaleRedirect targetLocale="en" />} />
            <Route path="/properties" element={<PropertiesPage />} />
            <Route path="/properties/buy" element={<PropertiesPage presetTransaction="buy" />} />
            <Route path="/properties/rent" element={<PropertiesPage presetTransaction="rent" />} />
            <Route path="/properties/:slug" element={<PropertyDetailPage />} />
            <Route path="/locations" element={<LocationsPage />} />
            <Route path="/locations/:slug" element={<LocationsPage />} />
            <Route path="/developers" element={<DevelopersPage />} />
            <Route path="/developers/:slug" element={<DevelopersPage />} />
            <Route path="/services" element={<ServicesPage />} />
            <Route path="/services/:slug" element={<ServicesPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/privacy" element={<PrivacyPage />} />
            <Route path="/terms" element={<TermsPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </PageFade>
      </main>
      <SiteFooter />
      <DrawersOverlay />
      <CookieConsent />
    </div>
  );
}

export default function App() {
  return (
    <MotionProvider>
      <PlatformProvider>
        <ToastProvider>
          <BrowserRouter>
            <AppShell />
          </BrowserRouter>
        </ToastProvider>
      </PlatformProvider>
    </MotionProvider>
  );
}
