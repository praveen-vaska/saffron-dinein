import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Menu, Moon, ShoppingBag, Sun, User, X, ShieldCheck } from 'lucide-react';
import { useApp } from '../context/AppContext';

const NAV_LINKS = [
  { label: 'Home', path: '/' },
  { label: 'Menu', path: '/menu' },
  { label: 'About Us', path: '/about' },
  { label: 'Gallery', path: '/gallery' },
  { label: 'Contact', path: '/contact' },
];

export function Navbar() {
  const {
    currentPath,
    navigate,
    resolvedTheme,
    toggleTheme,
    user,
    cartCount,
    cartBounceKey,
    setIsCartOpen,
    setIsAuthModalOpen,
    settings,
  } = useApp();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [promoDismissed, setPromoDismissed] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const basePath = currentPath.split('?')[0];

  const handleNav = (path: string) => {
    setMobileMenuOpen(false);
    navigate(path);
  };

  const handleThemeToggle = (e: React.MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    toggleTheme({
      x: rect.left + rect.width / 2,
      y: rect.top + rect.height / 2,
    });
  };

  const nextThemeLabel =
    resolvedTheme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme';

  return (
    <div className="sticky top-0 z-40">
      {/* Optional slim promotional announcement bar (dismissible, <=36px) */}
      <AnimatePresence initial={false}>
        {settings?.promoBannerActive && !promoDismissed && basePath !== '/admin' && (
          <motion.div
            initial={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
            className="bg-surface border-b border-edge-subtle text-xs text-ink-secondary px-4 py-1.5 flex items-center justify-center gap-4 overflow-hidden"
          >
            <p className="truncate text-center">
              <span className="text-saffron font-semibold">Special Offer:</span>{' '}
              {settings.promoBannerText}
            </p>
            <button
              type="button"
              onClick={() => setPromoDismissed(true)}
              aria-label="Dismiss announcement"
              className="text-ink-muted hover:text-ink transition-colors shrink-0 p-0.5"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Clean 3-Zone Top Bar Contract */}
      <header
        className={`bg-header backdrop-blur-md border-b border-edge-subtle transition-shadow duration-300 ${
          scrolled ? 'shadow-[var(--shadow-card)]' : ''
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-6">
          {/* Zone 1: Single-element Brand Wordmark */}
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              handleNav('/');
            }}
            className="font-display text-xl sm:text-2xl font-bold tracking-tight text-ink whitespace-nowrap shrink-0 hover:text-saffron transition-colors"
          >
            {settings?.restaurantName || 'Saffron & Ember'}
          </a>

          {/* Zone 2: Clean single-line navigation links */}
          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-7 text-sm font-medium"
          >
            {NAV_LINKS.map((link) => {
              const active =
                link.path === '/'
                  ? basePath === '/'
                  : basePath.startsWith(link.path);
              return (
                <a
                  key={link.path}
                  href={link.path}
                  onClick={(e) => {
                    e.preventDefault();
                    handleNav(link.path);
                  }}
                  className={`relative py-1 whitespace-nowrap shrink-0 transition-colors ${
                    active ? 'text-ink' : 'text-ink-secondary hover:text-ink'
                  }`}
                >
                  {link.label}
                  {active && (
                    <motion.span
                      layoutId="nav-underline"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute left-0 right-0 -bottom-0.5 h-0.5 rounded-full bg-[#E51B2A]"
                    />
                  )}
                </a>
              );
            })}
          </nav>

          {/* Zone 3: Action cluster */}
          <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
            {/* Animated Theme Toggle */}
            <motion.button
              type="button"
              onClick={handleThemeToggle}
              whileTap={{ scale: 0.92 }}
              aria-label={nextThemeLabel}
              title={nextThemeLabel}
              className="relative p-2.5 rounded-lg bg-surface border border-edge text-ink hover:border-saffron/60 transition-colors shrink-0 overflow-hidden"
            >
              <AnimatePresence mode="wait" initial={false}>
                {resolvedTheme === 'dark' ? (
                  <motion.span
                    key="sun"
                    initial={{ rotate: -90, scale: 0.5, opacity: 0 }}
                    animate={{ rotate: 0, scale: 1, opacity: 1 }}
                    exit={{ rotate: 90, scale: 0.5, opacity: 0 }}
                    transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                    className="block text-[#F5B942]"
                  >
                    <Sun className="w-4 h-4" />
                  </motion.span>
                ) : (
                  <motion.span
                    key="moon"
                    initial={{ rotate: 90, scale: 0.5, opacity: 0 }}
                    animate={{ rotate: 0, scale: 1, opacity: 1 }}
                    exit={{ rotate: -90, scale: 0.5, opacity: 0 }}
                    transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                    className="block text-saffron"
                  >
                    <Moon className="w-4 h-4" />
                  </motion.span>
                )}
              </AnimatePresence>
            </motion.button>

            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              aria-label={`Open shopping cart with ${cartCount} items`}
              className="relative p-2.5 rounded-lg bg-surface border border-edge text-ink hover:border-saffron/60 transition-colors whitespace-nowrap shrink-0"
            >
              <motion.div
                key={cartBounceKey}
                initial={{ scale: 1 }}
                animate={{ scale: [1, 1.25, 1] }}
                transition={{ duration: 0.28 }}
              >
                <ShoppingBag className="w-4 h-4" />
              </motion.div>
              {cartCount > 0 && (
                <motion.span
                  key={cartCount}
                  initial={{ scale: 0.7 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', stiffness: 500, damping: 24 }}
                  className="absolute -top-1.5 -right-1.5 min-w-[20px] h-5 px-1 rounded-full bg-[#E51B2A] text-white text-[11px] font-mono font-semibold flex items-center justify-center tabular-nums"
                >
                  {cartCount}
                </motion.span>
              )}
            </button>

            {user ? (
              <div className="hidden sm:flex items-center gap-2">
                {user.roleName === 'admin' && (
                  <button
                    type="button"
                    onClick={() => handleNav('/admin')}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium bg-surface border border-saffron/35 text-saffron hover:bg-saffron/10 transition-colors whitespace-nowrap shrink-0"
                  >
                    <ShieldCheck className="w-3.5 h-3.5" />
                    Admin
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => handleNav('/account')}
                  className="inline-flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium bg-surface border border-edge text-ink hover:border-edge-strong transition-colors whitespace-nowrap shrink-0 max-w-[140px]"
                >
                  <User className="w-3.5 h-3.5 text-saffron shrink-0" />
                  <span className="truncate">{user.name.split(' ')[0]}</span>
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setIsAuthModalOpen(true)}
                className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium bg-surface border border-edge text-ink hover:border-edge-strong transition-colors whitespace-nowrap shrink-0"
              >
                <User className="w-3.5 h-3.5 text-ink-secondary" />
                Sign In
              </button>
            )}

            <motion.button
              type="button"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => handleNav('/reservations')}
              className="hidden sm:inline-flex items-center px-4 py-2 rounded-lg text-xs font-semibold text-white bg-gradient-to-r from-[#E51B2A] to-[#B8111E] hover:brightness-110 transition-all shadow-lg shadow-[#E51B2A]/20 whitespace-nowrap shrink-0"
            >
              Book a Table
            </motion.button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              className="lg:hidden p-2.5 rounded-lg bg-surface border border-edge text-ink"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              className="lg:hidden border-t border-edge bg-mobile-menu overflow-hidden"
            >
              <div className="px-4 py-4 flex flex-col gap-2">
                {NAV_LINKS.map((link) => (
                  <button
                    key={link.path}
                    type="button"
                    onClick={() => handleNav(link.path)}
                    className={`text-left px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                      basePath === link.path
                        ? 'bg-surface text-ink border border-edge-subtle'
                        : 'text-ink-secondary hover:text-ink hover:bg-surface/60'
                    }`}
                  >
                    {link.label}
                  </button>
                ))}
                <div className="pt-2 mt-2 border-t border-edge flex flex-col gap-2">
                  <button
                    type="button"
                    onClick={() => handleNav('/reservations')}
                    className="w-full py-2.5 px-4 rounded-lg text-sm font-semibold text-white bg-gradient-to-r from-[#E51B2A] to-[#B8111E]"
                  >
                    Book a Table
                  </button>
                  {user ? (
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => handleNav('/account')}
                        className="flex-1 py-2.5 px-3 rounded-lg text-sm font-medium bg-surface text-ink border border-edge"
                      >
                        My Account
                      </button>
                      <button
                        type="button"
                        onClick={() => handleNav('/admin')}
                        className="py-2.5 px-3 rounded-lg text-sm font-medium bg-surface text-saffron border border-edge"
                      >
                        Admin
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setMobileMenuOpen(false);
                        setIsAuthModalOpen(true);
                      }}
                      className="w-full py-2.5 px-4 rounded-lg text-sm font-medium bg-surface text-ink border border-edge"
                    >
                      Sign In / Sign Up
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>
    </div>
  );
}
