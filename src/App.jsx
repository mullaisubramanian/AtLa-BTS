import { Suspense, lazy, useEffect } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import BackgroundBlobs from './components/Layout/BackgroundBlobs';
import SiteHeader from './components/studio/SiteHeader';
import SiteFooter from './components/studio/SiteFooter';
import Toast from './components/Layout/Toast';
import PracticeModal from './components/PracticeModal';
import AskModal from './components/AskAtla/AskModal';
import QuickEnquiryModal from './components/QuickEnquiryModal';
import { track } from './lib/api';
import { initTracking } from './lib/session';
import FrontDoorPage from './pages/FrontDoorPage';
import BusinessStudioPage from './pages/BusinessStudioPage';
import CareerStudioPage from './pages/CareerStudioPage';
import Team from './pages/Team';
import Blog from './pages/Blog';
import BlogPost from './pages/BlogPost';
import Privacy from './pages/Privacy';
import Terms from './pages/Terms';
import NotFound from './pages/NotFound';

const AdminLogin = lazy(() => import('./pages/admin/AdminLogin'));
const AdminLayout = lazy(() => import('./pages/admin/AdminLayout'));

function isStudioRoute(pathname) {
  return (
    pathname === '/' ||
    pathname === '/business' ||
    pathname === '/business/' ||
    pathname.startsWith('/careers')
  );
}

function ScrollAndTrackManager() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    initTracking();
    if (!pathname.startsWith('/admin')) {
      track('page_view', { pathname });
    }

    if (hash) {
      const targetId = hash.slice(1);
      const timer = window.setTimeout(() => {
        const el = document.getElementById(targetId);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth' });
        }
      }, 80);
      return () => window.clearTimeout(timer);
    }
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname, hash]);

  return null;
}

export default function App() {
  const { pathname } = useLocation();
  const isAdminRoute = pathname.startsWith('/admin');
  const studio = isStudioRoute(pathname);

  if (isAdminRoute) {
    return (
      <>
        <ScrollAndTrackManager />
        <BackgroundBlobs />
        <Suspense
          fallback={
            <div className="section">
              <div className="wrap" style={{ textAlign: 'center', color: 'var(--muted)' }}>
                Loading…
              </div>
            </div>
          }
        >
          <Routes>
            <Route path="/admin/login" element={<AdminLogin />} />
            <Route path="/admin" element={<AdminLayout />} />
            <Route path="/admin/*" element={<AdminLayout />} />
          </Routes>
        </Suspense>
        <Toast />
      </>
    );
  }

  return (
    <>
      <ScrollAndTrackManager />
      {!studio && <BackgroundBlobs />}
      <SiteHeader />
      <main>
        <Routes>
          <Route path="/" element={<FrontDoorPage />} />
          <Route path="/business" element={<BusinessStudioPage />} />
          <Route path="/careers" element={<CareerStudioPage initialTrack="exec" />} />
          <Route
            path="/careers/executive"
            element={<CareerStudioPage initialTrack="exec" scrollToRoad />}
          />
          <Route
            path="/careers/fresher"
            element={<CareerStudioPage initialTrack="fresh" scrollToRoad />}
          />
          <Route path="/service-cocktail" element={<Navigate to="/business" replace />} />
          <Route path="/packages" element={<Navigate to="/business" replace />} />
          <Route path="/get-started" element={<Navigate to="/business" replace />} />
          <Route path="/contact" element={<Navigate to="/business" replace />} />
          <Route path="/team" element={<Team />} />
          <Route path="/blog" element={<Blog />} />
          <Route path="/blog/:slug" element={<BlogPost />} />
          <Route path="/privacy" element={<Privacy />} />
          <Route path="/terms" element={<Terms />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <SiteFooter />
      {!studio && (
        <>
          <PracticeModal />
          <AskModal />
          <QuickEnquiryModal />
        </>
      )}
      <Toast />
    </>
  );
}
