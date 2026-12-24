import { useEffect, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { ArrowUp, CheckCircle2, AlertCircle, Info } from 'lucide-react';
import { AuthModal } from './components/AuthModal';
import { CartDrawer } from './components/CartDrawer';
import { Footer } from './components/Footer';
import { Navbar } from './components/Navbar';
import { AppProvider, useApp } from './context/AppContext';
import { AboutPage } from './pages/AboutPage';
import { AccountPage } from './pages/AccountPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { ContactPage } from './pages/ContactPage';
import { DishDetailPage } from './pages/DishDetailPage';
import { GalleryPage } from './pages/GalleryPage';
import { HomePage } from './pages/HomePage';
import { MenuPage } from './pages/MenuPage';
import { ReservationsPage } from './pages/ReservationsPage';

function PageRouter() {
  const { currentPath } = useApp();
  const basePath = currentPath.split('?')[0].replace(/\/+$/, '') || '/';

  let pageNode = <HomePage />;
  if (basePath === '/') {
    pageNode = <HomePage />;
  } else if (basePath === '/menu') {
    pageNode = <MenuPage />;
  } else if (basePath.startsWith('/menu/')) {
    const slug = basePath.slice('/menu/'.length);
    pageNode = <DishDetailPage slug={slug} />;
  } else if (basePath === '/cart') {
    pageNode = <CheckoutPage />;
  } else if (basePath === '/reservations') {
    pageNode = <ReservationsPage />;
  } else if (basePath === '/about') {
    pageNode = <AboutPage />;
  } else if (basePath === '/gallery') {
    pageNode = <GalleryPage />;
  } else if (basePath === '/contact') {
    pageNode = <ContactPage />;
  } else if (basePath === '/account') {
    pageNode = <AccountPage />;
  } else if (basePath === '/admin') {
    pageNode = <AdminDashboardPage />;
  }

  return (
    <AnimatePresence mode="wait">
      <motion.main
        key={basePath}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -8 }}
        transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
        className="flex-1"
      >
        {pageNode}
      </motion.main>
    </AnimatePresence>
  );
}

function ToastContainer() {
  const { toasts } = useApp();
  return (
    <div
      aria-live="polite"
      className="fixed bottom-6 left-1/2 -translate-x-1/2 sm:left-auto sm:translate-x-0 sm:right-6 z-50 flex flex-col gap-2 max-w-sm w-[calc(100%-2rem)] pointer-events-none"
    >
      <AnimatePresence>
        {toasts.map((toast) => (
          <motion.div
            key={toast.id}
            layout
            initial={{ opacity: 0, y: 14, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.95 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className={`pointer-events-auto flex items-center gap-2.5 px-4 py-3 rounded-xl border shadow-[var(--shadow-elevated)] text-xs font-medium ${
              toast.type === 'error'
                ? 'bg-[var(--toast-error-bg)] border-[var(--toast-error-border)] text-[var(--toast-error-text)]'
                : toast.type === 'info'
                ? 'bg-surface border-edge text-ink'
                : 'bg-[var(--toast-success-bg)] border-[var(--toast-success-border)] text-[var(--toast-success-text)]'
            }`}
          >
            {toast.type === 'error' ? (
              <AlertCircle className="w-4 h-4 text-danger-text shrink-0" />
            ) : toast.type === 'info' ? (
              <Info className="w-4 h-4 text-saffron shrink-0" />
            ) : (
              <CheckCircle2 className="w-4 h-4 text-emerald-text shrink-0" />
            )}
            <span>{toast.message}</span>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}

function ScrollToTopButton() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setVisible(window.scrollY > 420);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <AnimatePresence>
      {visible && (
        <motion.button
          type="button"
          initial={{ opacity: 0, scale: 0.8, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.8, y: 10 }}
          whileHover={{ y: -2 }}
          whileTap={{ scale: 0.92 }}
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          aria-label="Scroll back to top"
          className="fixed bottom-6 left-6 z-40 w-10 h-10 rounded-full bg-surface border border-edge text-ink hover:border-saffron hover:text-saffron shadow-[var(--shadow-card)] flex items-center justify-center transition-colors"
        >
          <ArrowUp className="w-4 h-4" />
        </motion.button>
      )}
    </AnimatePresence>
  );
}

export default function App() {
  const [gmpQuotaReached, setGmpQuotaReached] = useState(false);

  useEffect(() => {
    const onQuotaExceeded = () => setGmpQuotaReached(true);
    window.addEventListener('gmp-quota-exceeded', onQuotaExceeded);
    return () => window.removeEventListener('gmp-quota-exceeded', onQuotaExceeded);
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <AppProvider>
        <div className="scroll-progress-bar" aria-hidden="true" />
        <div className="min-h-screen flex flex-col bg-canvas text-ink selection:bg-[#E51B2A] selection:text-white">
          {gmpQuotaReached && (
            <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
              <span>
                Google Maps Platform quota reached. If you are the app owner, visit{' '}
                <a
                  href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline font-semibold text-amber-950 hover:text-amber-800"
                >
                  maps developer site
                </a>{' '}
                for instructions to update your account.
              </span>
            </div>
          )}

          <Navbar />
          <PageRouter />
          <Footer />
          <CartDrawer />
          <AuthModal />
          <ToastContainer />
          <ScrollToTopButton />
        </div>
      </AppProvider>
    </MotionConfig>
  );
}
