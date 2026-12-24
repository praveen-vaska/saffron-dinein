import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Copy,
  Flame,
  Quote,
  Sparkles,
  Star,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { apiFetch } from '../lib/api';
import type { FoodItem, GalleryItem, ReviewItem } from '../types/restaurant';
import { formatINR } from '../utils/restaurantLogic';
import { FoodCard } from '../components/FoodCard';
import { ResilientImage } from '../components/ResilientImage';
import { SteamingVaporCanvas, type CulinarySceneFx } from '../components/SteamingVaporCanvas';

interface HeroReel {
  id: string;
  shortLabel: string;
  title: string;
  subtitle: string;
  darkSrc: string;
  lightSrc: string;
  objectPos: string;
  motionClass: string;
  fx: CulinarySceneFx;
}

const REEL_DURATION_MS = 6000;

const HERO_REELS: HeroReel[] = [
  {
    id: 'biryani',
    shortLabel: '01 · Dum Biryani',
    title: 'Royal Hyderabadi Copper Handi',
    subtitle: 'Slow-sealed saffron aged basmati steaming straight out of the copper handi',
    darkSrc: '/src/assets/images/hero_steaming_biryani_hd.jpg',
    lightSrc: '/src/assets/images/hero_steaming_biryani_light_hd.jpg',
    objectPos: 'object-[64%_50%]',
    motionClass: 'reel-motion-dolly-in',
    fx: 'biryani-steam',
  },
  {
    id: 'starters',
    shortLabel: '02 · Fire Starters',
    title: 'Tandoor Tikka & Coastal Grill',
    subtitle: 'Smoked lamb chops, chili-garlic tiger prawns & blistered skewers over embers',
    darkSrc: '/src/assets/images/reel_charcoal_starters_hd.jpg',
    lightSrc: '/src/assets/images/reel_charcoal_starters_hd.jpg',
    objectPos: 'object-center',
    motionClass: 'reel-motion-pan-left',
    fx: 'grill-fire',
  },
  {
    id: 'makhani',
    shortLabel: '03 · Smoked Makhani',
    title: 'Butter Chicken & Truffle Naan',
    subtitle: 'Velvety brass-lagan makhani bubbling beside warm pulled truffle-cheese naan',
    darkSrc: '/src/assets/images/reel_butter_chicken_naan_hd.jpg',
    lightSrc: '/src/assets/images/reel_butter_chicken_naan_hd.jpg',
    objectPos: 'object-center',
    motionClass: 'reel-motion-dolly-pull',
    fx: 'simmer-vapor',
  },
  {
    id: 'hearth',
    shortLabel: '04 · Chef’s Hearth',
    title: 'Open Flame & Candlelit Tables',
    subtitle: '17 regional Indian & global kitchens plating live from our Banjara Hills hearth',
    darkSrc: '/src/assets/images/restaurant_interior_chef_1795238538526.jpg',
    lightSrc: '/src/assets/images/restaurant_interior_chef_1795238538526.jpg',
    objectPos: 'object-center',
    motionClass: 'reel-motion-pan-right',
    fx: 'hearth-glow',
  },
];

const CULINARY_TICKER_ITEMS = [
  'Royal Hyderabadi Copper Handi Dum',
  'Living Charcoal Tandoor',
  'Pampore Kashmiri Saffron',
  'Black Winter Truffle',
  '18-Hour Tokyo Tonkotsu',
  'Malabar Tellicherry Roast',
  'Wood-Fired Neapolitan Crust',
  'Slow-Braised Mughlai Qorma',
];

function AnimatedCounter({ target, suffix = '' }: { target: number; suffix?: string }) {
  const [val, setVal] = useState(0);
  const started = useRef(false);
  const ref = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      setVal(target);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && !started.current) {
          started.current = true;
          const duration = 900;
          const start = performance.now();
          const tick = (now: number) => {
            const progress = Math.min(1, (now - start) / duration);
            const eased = 1 - Math.pow(1 - progress, 3);
            setVal(Math.round(target * eased));
            if (progress < 1) requestAnimationFrame(tick);
          };
          requestAnimationFrame(tick);
        }
      },
      { threshold: 0.2 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [target]);

  return (
    <span ref={ref} className="tabular-nums">
      {val.toLocaleString('en-IN')}
      {suffix}
    </span>
  );
}

export function HomePage() {
  const { navigate, cuisines, settings, showToast, addToCart, resolvedTheme } = useApp();
  const [popularDishes, setPopularDishes] = useState<FoodItem[]>([]);
  const [recommendedDishes, setRecommendedDishes] = useState<FoodItem[]>([]);
  const [offerDishes, setOfferDishes] = useState<FoodItem[]>([]);
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [galleryItems, setGalleryItems] = useState<GalleryItem[]>([]);
  const [cuisineRegionTab, setCuisineRegionTab] = useState<'Indian' | 'International'>('Indian');
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [loading, setLoading] = useState(true);
  const [testimonialIndex, setTestimonialIndex] = useState(0);

  const [reelIndex, setReelIndex] = useState(0);
  const [reelPaused, setReelPaused] = useState(false);
  const [reelAnnouncement, setReelAnnouncement] = useState('');
  const contentSectionRef = useRef<HTMLDivElement | null>(null);

  const isLight = resolvedTheme === 'light';
  const activeReel = HERO_REELS[reelIndex];
  const activeSrc = isLight ? activeReel.lightSrc : activeReel.darkSrc;

  useEffect(() => {
    let active = true;
    async function loadHome() {
      try {
        const [allMenu, revs, gal] = await Promise.all([
          apiFetch<FoodItem[]>('/api/menu'),
          apiFetch<ReviewItem[]>('/api/reviews'),
          apiFetch<GalleryItem[]>('/api/gallery'),
        ]);
        if (!active) return;
        setPopularDishes(allMenu.filter((d) => d.isPopular).slice(0, 8));
        setRecommendedDishes(allMenu.filter((d) => d.isRecommended).slice(0, 4));
        setOfferDishes(allMenu.filter((d) => d.isSpecialOffer || d.isCombo).slice(0, 3));
        setReviews(revs);
        setGalleryItems(gal.slice(0, 6));
      } catch (err) {
        console.error('Home load error:', err);
      } finally {
        if (active) setLoading(false);
      }
    }
    loadHome();
    return () => {
      active = false;
    };
  }, []);

  // Preload all sequential reel frames cleanly after mount so transitions never flash
  useEffect(() => {
    const timer = window.setTimeout(() => {
      const uniqueUrls = Array.from(
        new Set(HERO_REELS.flatMap((r) => [r.darkSrc, r.lightSrc]))
      );
      for (const url of uniqueUrls) {
        const img = new Image();
        img.decoding = 'async';
        img.src = url;
      }
    }, 900);
    return () => window.clearTimeout(timer);
  }, []);

  // Auto-advance reel frames sequentially
  useEffect(() => {
    if (reelPaused) return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;

    const timer = window.setInterval(() => {
      setReelIndex((prev) => (prev + 1) % HERO_REELS.length);
    }, REEL_DURATION_MS);

    return () => window.clearInterval(timer);
  }, [reelPaused, reelIndex]);

  const handleSelectReel = (idx: number) => {
    setReelIndex(idx);
    setReelAnnouncement(`Showing ${HERO_REELS[idx].title}, slide ${idx + 1} of ${HERO_REELS.length}`);
  };

  const handleScrollDown = () => {
    contentSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const visibleCuisines = cuisines.filter(
    (c) => c.regionGroup.toLowerCase() === cuisineRegionTab.toLowerCase()
  );

  const handleCopyPromo = async () => {
    try {
      await navigator.clipboard.writeText('WELCOME20');
      showToast('Promo code WELCOME20 copied to clipboard.');
    } catch {
      showToast('Use code WELCOME20 at checkout for 20% Off.', 'info');
    }
  };

  const handleNewsletterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail.includes('@')) {
      showToast('Please enter a valid email address.', 'error');
      return;
    }
    try {
      await apiFetch('/api/newsletter', {
        method: 'POST',
        body: JSON.stringify({ email: newsletterEmail }),
      });
      setNewsletterEmail('');
      showToast('Thank you for joining the Saffron & Ember Tasting Dispatch.');
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : 'Unable to subscribe.', 'error');
    }
  };

  const activeReview = reviews[testimonialIndex];

  return (
    <div className="pb-16">
      {/* 1. FULL-BLEED 100VW ZOMATO-STYLE SEQUENTIAL HD SHOWREEL HERO (BOTH LIGHT & DARK MODES) */}
      <section
        aria-roledescription="carousel"
        aria-label="Featured dishes culinary showreel"
        className={`hero-parallax-stage relative w-full overflow-hidden flex flex-col justify-between h-[calc(100svh-6rem)] min-h-[520px] max-h-[820px] transition-colors duration-300 ${
          isLight ? 'bg-[#FAF5EC]' : 'bg-[#0e0a08]'
        }`}
      >
        {/* Sequential Macro Reel Frames with Continuous Cinema Camera Motion */}
        <AnimatePresence mode="sync">
          <motion.div
            key={`${activeReel.id}-${resolvedTheme}`}
            role="group"
            aria-roledescription="slide"
            aria-label={`${reelIndex + 1} of ${HERO_REELS.length}: ${activeReel.title}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.95, ease: 'easeInOut' }}
            className="hero-parallax-photo absolute inset-0"
          >
            <div className={`w-full h-full ${activeReel.motionClass}`}>
              <ResilientImage
                src={activeSrc}
                alt={activeReel.title}
                fetchPriority={reelIndex === 0 ? 'high' : undefined}
                decoding={reelIndex === 0 ? 'sync' : 'async'}
                className={`w-full h-full object-cover ${activeReel.objectPos}`}
              />
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Center Legibility Radial Vignette & Theme-Adaptive Bottom Fade */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background: isLight
              ? 'radial-gradient(ellipse at center, rgba(16,10,7,0.52) 0%, rgba(16,10,7,0.22) 55%, rgba(16,10,7,0.28) 100%)'
              : 'radial-gradient(ellipse at center, rgba(10,7,5,0.6) 0%, rgba(10,7,5,0.4) 52%, rgba(10,7,5,0.72) 100%)',
          }}
        />
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t ${
            isLight
              ? 'from-[#FAF5EC] via-[#FAF5EC]/70 to-transparent'
              : 'from-[#131110] via-[#131110]/70 to-transparent'
          }`}
        />
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b ${
            isLight
              ? 'from-[#FAF5EC]/35 to-transparent'
              : 'from-[#0e0a08]/55 to-transparent'
          }`}
        />

        {/* Live Dynamic Steam Mist & Charcoal Ember Sparks Synchronized to Active Reel */}
        <SteamingVaporCanvas theme={resolvedTheme} scene={activeReel.fx} />

        {/* Centered Editorial Hero Hub (always visible on initial paint, zero compositing glitches) */}
        <div className="relative z-20 flex-1 w-full flex items-center justify-center px-4 sm:px-8 pt-6 pb-2">
          <div className="max-w-4xl mx-auto text-center flex flex-col items-center justify-center space-y-4 sm:space-y-5">
            <p className="font-display italic text-lg sm:text-2xl font-semibold tracking-wide text-[#F5B942] drop-shadow-[0_2px_10px_rgba(0,0,0,0.85)]">
              Saffron &amp; Ember
            </p>

            <h1 className="font-display text-4xl sm:text-6xl lg:text-[4.35rem] font-bold leading-[1.03] tracking-tight text-white [text-wrap:balance] drop-shadow-[0_8px_30px_rgba(0,0,0,0.85)]">
              Royal Fire, Served Hot
            </h1>

            <div className="min-h-[2.75rem] flex items-center justify-center">
              <AnimatePresence mode="wait">
                <motion.p
                  key={activeReel.id}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                  className="text-sm sm:text-lg text-white/95 font-medium max-w-2xl drop-shadow-[0_2px_12px_rgba(0,0,0,0.9)]"
                >
                  {activeReel.subtitle}
                </motion.p>
              </AnimatePresence>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3.5 pt-1">
              <motion.button
                whileHover={{ scale: 1.04, y: -1 }}
                whileTap={{ scale: 0.96 }}
                type="button"
                onClick={() => navigate('/menu')}
                className="px-7 py-3 rounded-xl bg-gradient-to-r from-[#EF3B4A] to-[#D41727] text-white text-sm sm:text-base font-semibold inline-flex items-center gap-2 hover:brightness-110 transition-all shadow-2xl shadow-[#E51B2A]/40"
              >
                Order Now
                <ArrowRight className="w-4 h-4" />
              </motion.button>

              <motion.button
                whileHover={{ scale: 1.03, y: -1 }}
                whileTap={{ scale: 0.96 }}
                type="button"
                onClick={() => navigate('/reservations')}
                className="px-6 py-3 rounded-xl bg-[#16110E]/80 border border-white/35 text-white text-sm sm:text-base font-semibold hover:bg-[#16110E]/95 hover:border-[#F5B942] transition-all shadow-lg"
              >
                Book a Table
              </motion.button>
            </div>
          </div>
        </div>

        {/* Bottom Docked Interactive Reel Selector Pills + Scroll Down Prompt (Theme-Matched) */}
        <div className="relative z-20 max-w-6xl mx-auto w-full px-4 pb-4 sm:pb-5 flex flex-col items-center gap-2.5">
          <div
            onMouseEnter={() => setReelPaused(true)}
            onMouseLeave={() => setReelPaused(false)}
            onFocus={() => setReelPaused(true)}
            onBlur={() => setReelPaused(false)}
            className="flex flex-wrap items-center justify-center gap-2"
          >
            {HERO_REELS.map((reel, idx) => {
              const isCurrent = idx === reelIndex;
              return (
                <button
                  key={reel.id}
                  type="button"
                  onClick={() => handleSelectReel(idx)}
                  aria-current={isCurrent ? 'true' : undefined}
                  className={`relative overflow-hidden px-3.5 py-1.5 rounded-full border text-xs font-semibold transition-all min-h-[30px] ${
                    isLight
                      ? isCurrent
                        ? 'bg-[#FFFFFF] border-saffron text-saffron shadow-[var(--shadow-card)]'
                        : 'bg-[#FFFFFF]/88 border-edge text-ink-secondary hover:text-ink hover:border-edge-strong shadow-xs'
                      : isCurrent
                        ? 'bg-[#171310]/95 border-[#F5B942]/80 text-[#F5B942] shadow-lg'
                        : 'bg-[#171310]/75 border-white/25 text-white/80 hover:text-white hover:border-white/45'
                  }`}
                >
                  <span className="relative z-10">{reel.shortLabel}</span>
                  {isCurrent && (
                    <motion.span
                      key={`progress-${reel.id}-${reelIndex}`}
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: 1 }}
                      transition={{ duration: REEL_DURATION_MS / 1000, ease: 'linear' }}
                      style={{ transformOrigin: 'left center' }}
                      className={`absolute inset-x-0 bottom-0 h-0.5 ${
                        isLight ? 'bg-[#E51B2A]' : 'bg-[#F5B942]'
                      }`}
                    />
                  )}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={handleScrollDown}
            className={`inline-flex items-center gap-1.5 text-xs font-semibold transition-colors py-1 px-3 rounded-full ${
              isLight
                ? 'text-ink hover:text-saffron'
                : 'text-white/90 hover:text-[#F5B942]'
            }`}
          >
            <span>Scroll down</span>
            <motion.span
              animate={{ y: [0, 3, 0] }}
              transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
              className="inline-flex"
            >
              <ChevronDown className="w-3.5 h-3.5 text-saffron" />
            </motion.span>
          </button>
        </div>

        <p className="sr-only" role="status" aria-live="polite">
          {reelAnnouncement}
        </p>
      </section>

      {/* 2. SEAMLESS CULINARY CRAFT TICKER */}
      <div
        ref={contentSectionRef}
        aria-label="Signature kitchens ribbon"
        className="culinary-marquee bg-subtle border-y border-edge-subtle py-3 overflow-hidden"
      >
        <div className="culinary-marquee-track items-center gap-6 px-4 text-xs font-medium text-ink-secondary">
          {[...CULINARY_TICKER_ITEMS, ...CULINARY_TICKER_ITEMS].map((item, idx) => (
            <span key={idx} className="inline-flex items-center gap-6 whitespace-nowrap shrink-0">
              <span className="font-display italic text-ink">{item}</span>
              <span className="w-1.5 h-1.5 rounded-full bg-saffron shrink-0" aria-hidden="true" />
            </span>
          ))}
        </div>
      </div>

      {/* 3. COMPACT EDITORIAL DINING METRICS BAR */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        <div className="grid grid-cols-3 gap-3 sm:gap-6 rounded-2xl bg-surface border border-edge-subtle px-4 py-4 sm:px-8 shadow-[var(--shadow-card)] text-center">
          <div>
            <div className="inline-flex items-center justify-center gap-1 text-lg sm:text-2xl font-mono font-bold text-ink">
              <span>4.9</span>
              <Star className="w-4 h-4 fill-saffron-star text-saffron-star" />
            </div>
            <p className="text-[11px] sm:text-xs text-ink-secondary mt-0.5">2,400+ Guest Reviews</p>
          </div>
          <div className="border-x border-edge-subtle px-2">
            <div className="text-lg sm:text-2xl font-mono font-bold text-ink">
              <AnimatedCounter target={17} />
            </div>
            <p className="text-[11px] sm:text-xs text-ink-secondary mt-0.5">Indian &amp; Global Kitchens</p>
          </div>
          <div>
            <div className="text-lg sm:text-2xl font-mono font-bold text-ink">
              <AnimatedCounter target={18500} suffix="+" />
            </div>
            <p className="text-[11px] sm:text-xs text-ink-secondary mt-0.5">Annual Fine Diners</p>
          </div>
        </div>
      </section>

      <div className="space-y-16 pt-12 sm:pt-14">
        {/* 4. POPULAR & BEST-SELLING COMPACT SIGNATURE PLATES (4-COLUMN JEWEL GRID) */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-7">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col sm:flex-row sm:items-end justify-between gap-3"
          >
            <div className="space-y-1">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-saffron">
                Guest Favorites
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-ink tracking-tight">
                Best-Selling <span className="text-saffron italic font-medium">Signature Plates</span>
              </h2>
            </div>
            <button
              type="button"
              onClick={() => navigate('/menu')}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-saffron hover:underline self-start sm:self-auto"
            >
              View Full Menu
              <ArrowRight className="w-4 h-4" />
            </button>
          </motion.div>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {[0, 1, 2, 3].map((s) => (
                <div
                  key={s}
                  className="h-76 rounded-2xl bg-surface border border-edge-subtle animate-pulse"
                />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {popularDishes.map((dish, idx) => (
                <FoodCard key={dish.id} item={dish} index={idx} variant="circular" />
              ))}
            </div>
          )}
        </section>

        {/* 5. COMPACT EDITORIAL CULINARY STORY SPOTLIGHT */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="rounded-3xl bg-surface border border-edge-subtle shadow-[var(--shadow-card)] overflow-hidden grid grid-cols-1 lg:grid-cols-12"
          >
            {/* Left Dual HD Visual Panel */}
            <div className="lg:col-span-5 relative min-h-[240px] sm:min-h-[290px] grid grid-cols-2 gap-1.5 bg-recessed p-1.5">
              <div className="relative rounded-2xl overflow-hidden">
                <ResilientImage
                  src="/src/assets/images/restaurant_interior_chef_1795238538526.jpg"
                  alt="Chef plating over wood-fired copper kitchen pass"
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="relative rounded-2xl overflow-hidden">
                <ResilientImage
                  src="/src/assets/images/hero_feast_table_1795238539012.jpg"
                  alt="Candlelit multi-cuisine dinner spread"
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            {/* Right Story Copy */}
            <div className="lg:col-span-7 p-6 sm:p-9 flex flex-col justify-center space-y-4">
              <div className="space-y-2">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-saffron">
                  The Art of Dum &amp; Fire
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-ink leading-[1.15]">
                  Hand-Sealed Tradition Meets{' '}
                  <span className="italic text-saffron font-medium">Global Craft</span>
                </h2>
                <p className="text-xs sm:text-sm text-ink-secondary leading-relaxed">
                  {settings?.heroSubheadline ||
                    'Every copper handi is crowned with golden saffron infusion, wrapped in artisan wheat dough, and finished over quiet tamarind embers minutes before arriving at your table.'}
                </p>
              </div>

              <div className="grid grid-cols-3 gap-4 pt-3 border-t border-edge-subtle">
                <div>
                  <p className="font-display text-base font-bold text-ink">24-Month</p>
                  <p className="text-[11px] text-ink-secondary">Aged Basmati</p>
                </div>
                <div>
                  <p className="font-display text-base font-bold text-ink">Pampore</p>
                  <p className="text-[11px] text-ink-secondary">Grade-A Saffron</p>
                </div>
                <div>
                  <p className="font-display text-base font-bold text-ink">17 Kitchens</p>
                  <p className="text-[11px] text-ink-secondary">Indian &amp; Global</p>
                </div>
              </div>

              <div className="pt-1 flex flex-wrap gap-3">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.97 }}
                  type="button"
                  onClick={() => navigate('/reservations')}
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#E51B2A] to-[#B8111E] text-white text-xs font-semibold inline-flex items-center gap-2 hover:brightness-110 transition-all shadow-md shadow-[#E51B2A]/20"
                >
                  Book the Chef’s Counter
                  <ArrowRight className="w-3.5 h-3.5" />
                </motion.button>
                <button
                  type="button"
                  onClick={() => navigate('/about')}
                  className="px-5 py-2.5 rounded-xl bg-input border border-edge text-ink text-xs font-semibold hover:border-saffron transition-colors"
                >
                  Our Culinary Story
                </button>
              </div>
            </div>
          </motion.div>
        </section>

        {/* 6. EXPLORE OUR 17 CUISINES — SLEEK HORIZONTAL TILES */}
        <section className="bg-subtle border-y border-edge-subtle py-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
              className="flex flex-col md:flex-row md:items-end justify-between gap-4"
            >
              <div className="space-y-1">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-saffron">
                  Culinary Atlas
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-ink tracking-tight">
                  Explore 17 <span className="text-saffron italic font-medium">Regional &amp; Global</span> Cuisines
                </h2>
              </div>

              <div
                role="tablist"
                aria-label="Cuisine region selector"
                className="inline-flex p-1 rounded-xl bg-surface border border-edge self-start shadow-[var(--shadow-card)]"
              >
                {(['Indian', 'International'] as const).map((region) => {
                  const active = cuisineRegionTab === region;
                  return (
                    <button
                      key={region}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setCuisineRegionTab(region)}
                      className={`relative px-4 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                        active ? 'text-white' : 'text-ink-secondary hover:text-ink'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="cuisine-region-pill"
                          transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                          className="absolute inset-0 rounded-lg bg-gradient-to-r from-[#E51B2A] to-[#B8111E]"
                        />
                      )}
                      <span className="relative z-10">{region} Cuisines</span>
                    </button>
                  );
                })}
              </div>
            </motion.div>

            <AnimatePresence mode="wait">
              <motion.div
                key={cuisineRegionTab}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 gap-3"
              >
                {visibleCuisines.map((c, idx) => (
                  <motion.button
                    key={c.id}
                    type="button"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.24, delay: Math.min(idx * 0.025, 0.2) }}
                    whileHover={{ y: -3 }}
                    onClick={() => navigate(`/menu?cuisine=${c.slug}`)}
                    className="card-specular-sheen group text-left p-3 rounded-xl bg-surface border border-edge-subtle hover:border-saffron/55 shadow-[var(--shadow-card)] hover:shadow-[var(--shadow-elevated)] transition-[border-color,box-shadow] flex items-center gap-3"
                  >
                    <div className="w-12 h-12 rounded-full overflow-hidden ring-1 ring-edge group-hover:ring-saffron/60 transition-all shrink-0">
                      <ResilientImage
                        src={c.imageUrl}
                        alt={c.name}
                        loading="lazy"
                        decoding="async"
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                      />
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-xs sm:text-sm font-semibold text-ink group-hover:text-saffron transition-colors truncate">
                        {c.name}
                      </h3>
                      <p className="text-[11px] text-ink-secondary line-clamp-1 mt-0.5">
                        {c.description}
                      </p>
                    </div>
                  </motion.button>
                ))}
              </motion.div>
            </AnimatePresence>
          </div>
        </section>

        {/* 7. SPECIAL OFFERS & COMBOS (COMPACT 3-COL) */}
        {offerDishes.length > 0 && (
          <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
              className="flex flex-col sm:flex-row sm:items-end justify-between gap-3"
            >
              <div className="space-y-1">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-saffron flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" />
                  Curated Combos &amp; Seasonal Offers
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-ink tracking-tight">
                  Chef’s Tasting <span className="text-saffron italic font-medium">Combos &amp; Deals</span>
                </h2>
              </div>
              <motion.button
                whileTap={{ scale: 0.96 }}
                type="button"
                onClick={handleCopyPromo}
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-surface border border-edge hover:border-saffron text-xs font-mono text-ink-secondary shadow-[var(--shadow-card)] transition-colors self-start sm:self-auto"
              >
                <span>Promo:</span>
                <strong className="text-saffron">WELCOME20</strong>
                <Copy className="w-3 h-3 text-ink-muted" />
              </motion.button>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {offerDishes.map((dish, idx) => (
                <motion.div
                  key={dish.id}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.36, delay: idx * 0.06, ease: [0.22, 1, 0.36, 1] }}
                  whileHover={{ y: -4 }}
                  className="card-specular-sheen rounded-2xl bg-surface border border-edge-subtle hover:border-saffron/55 shadow-[var(--shadow-card)] hover:shadow-[var(--shadow-elevated)] transition-[border-color,box-shadow] overflow-hidden flex flex-col justify-between group"
                >
                  <div className="aspect-[16/9] overflow-hidden relative bg-subtle">
                    <ResilientImage
                      src={dish.imageUrl}
                      alt={dish.name}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover group-hover:scale-106 transition-transform duration-700"
                    />
                    {dish.originalPrice && dish.originalPrice > dish.price && (
                      <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full bg-[#E51B2A] text-white text-[10px] font-semibold shadow-sm">
                        Save {Math.round(((dish.originalPrice - dish.price) / dish.originalPrice) * 100)}%
                      </span>
                    )}
                  </div>
                  <div className="p-4 space-y-3 flex-1 flex flex-col justify-between relative z-10">
                    <div className="space-y-1">
                      <p className="text-[11px] text-saffron font-semibold">
                        {dish.isCombo ? 'Signature Combo' : 'Limited Offer'} · {dish.cuisineName}
                      </p>
                      <button
                        type="button"
                        onClick={() => navigate(`/menu/${dish.slug}`)}
                        className="text-left block w-full"
                      >
                        <h3 className="font-display text-base sm:text-lg font-semibold text-ink group-hover:text-saffron transition-colors line-clamp-1">
                          {dish.name}
                        </h3>
                      </button>
                      <p className="text-xs text-ink-secondary line-clamp-2">{dish.description}</p>
                    </div>

                    <div className="flex items-center justify-between pt-2.5 border-t border-edge-subtle">
                      <div className="flex items-baseline gap-1.5">
                        <span className="text-base font-mono font-bold text-ink tabular-nums">
                          {formatINR(dish.price)}
                        </span>
                        {dish.originalPrice && (
                          <span className="text-xs font-mono text-ink-faint line-through tabular-nums">
                            {formatINR(dish.originalPrice)}
                          </span>
                        )}
                      </div>
                      <motion.button
                        whileHover={{ scale: 1.03 }}
                        whileTap={{ scale: 0.96 }}
                        type="button"
                        onClick={() => addToCart(dish.id, 1, {}, true)}
                        className="px-3.5 py-1.5 rounded-lg text-xs font-semibold text-white bg-gradient-to-r from-[#E51B2A] to-[#B8111E] hover:brightness-110 transition-all shadow-sm shadow-[#E51B2A]/15"
                      >
                        Order Combo
                      </motion.button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </section>
        )}

        {/* 8. CHEF'S RECOMMENDATIONS (4-COLUMN COMPACT CARDS) */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col sm:flex-row sm:items-end justify-between gap-3"
          >
            <div className="space-y-1">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-saffron flex items-center gap-1.5">
                <Flame className="w-3.5 h-3.5" />
                Executive Chef Selection
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-ink tracking-tight">
                Chef’s <span className="text-saffron italic font-medium">Recommendations</span>
              </h2>
            </div>
            <button
              type="button"
              onClick={() => navigate('/menu')}
              className="text-sm font-semibold text-saffron hover:underline self-start sm:self-auto"
            >
              See All Dishes
            </button>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {recommendedDishes.map((dish, idx) => (
              <FoodCard key={dish.id} item={dish} index={idx} />
            ))}
          </div>
        </section>

        {/* 9. CUSTOMER TESTIMONIALS & GALLERY BENTO PREVIEW */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-7 items-stretch">
          {/* Testimonials Carousel */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-5 rounded-2xl bg-surface border border-edge-subtle p-6 sm:p-7 flex flex-col justify-between gap-5 shadow-[var(--shadow-card)] relative overflow-hidden"
          >
            <Quote
              aria-hidden="true"
              className="absolute -top-3 -right-3 w-20 h-20 text-saffron/10 pointer-events-none"
            />
            <div className="space-y-1 relative z-10">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-saffron">
                Guest Voices
              </p>
              <h2 className="font-display text-2xl font-bold text-ink">
                What Our Guests Say
              </h2>
            </div>

            {reviews.length > 0 && activeReview ? (
              <AnimatePresence mode="wait">
                <motion.div
                  key={testimonialIndex}
                  initial={{ opacity: 0, x: 14 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -14 }}
                  transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                  className="space-y-4 relative z-10"
                >
                  <div className="flex items-center gap-1">
                    {Array.from({ length: activeReview.rating || 5 }).map((_, i) => (
                      <Star key={i} className="w-3.5 h-3.5 fill-saffron-star text-saffron-star" />
                    ))}
                  </div>
                  <blockquote className="font-display text-base sm:text-lg text-ink leading-relaxed italic">
                    “{activeReview.comment}”
                  </blockquote>
                  <p className="text-xs sm:text-sm font-medium text-ink-secondary">
                    — {activeReview.authorName} · Verified Diner
                  </p>
                </motion.div>
              </AnimatePresence>
            ) : (
              <p className="text-sm text-ink-secondary">Loading guest testimonials...</p>
            )}

            <div className="flex items-center justify-between pt-3 border-t border-edge relative z-10">
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono text-ink-secondary tabular-nums mr-1">
                  {reviews.length > 0 ? `${testimonialIndex + 1} / ${reviews.length}` : '0 / 0'}
                </span>
                {reviews.map((_, idx) => (
                  <button
                    key={idx}
                    type="button"
                    aria-label={`View testimonial ${idx + 1}`}
                    onClick={() => setTestimonialIndex(idx)}
                    className={`h-1.5 rounded-full transition-all ${
                      idx === testimonialIndex
                        ? 'w-5 bg-[#E51B2A]'
                        : 'w-1.5 bg-edge-strong hover:bg-saffron'
                    }`}
                  />
                ))}
              </div>
              <div className="flex items-center gap-2">
                <motion.button
                  whileTap={{ scale: 0.92 }}
                  type="button"
                  aria-label="Previous testimonial"
                  onClick={() =>
                    setTestimonialIndex((i) => (i - 1 + reviews.length) % Math.max(1, reviews.length))
                  }
                  className="p-1.5 rounded-lg bg-input border border-edge text-ink hover:border-saffron transition-colors"
                >
                  <ChevronLeft className="w-4 h-4" />
                </motion.button>
                <motion.button
                  whileTap={{ scale: 0.92 }}
                  type="button"
                  aria-label="Next testimonial"
                  onClick={() =>
                    setTestimonialIndex((i) => (i + 1) % Math.max(1, reviews.length))
                  }
                  className="p-1.5 rounded-lg bg-input border border-edge text-ink hover:border-saffron transition-colors"
                >
                  <ChevronRight className="w-4 h-4" />
                </motion.button>
              </div>
            </div>
          </motion.div>

          {/* Gallery Bento Preview */}
          <div className="lg:col-span-7 space-y-3 flex flex-col justify-between">
            <div className="flex items-end justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-saffron">
                  Inside Saffron &amp; Ember
                </p>
                <h2 className="font-display text-2xl font-bold text-ink">
                  Kitchen &amp; Dining Gallery
                </h2>
              </div>
              <button
                type="button"
                onClick={() => navigate('/gallery')}
                className="text-sm font-semibold text-saffron hover:underline"
              >
                Open Gallery
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 flex-1">
              {galleryItems.map((g, idx) => (
                <motion.button
                  key={g.id}
                  type="button"
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.32, delay: idx * 0.035 }}
                  whileHover={{ y: -3 }}
                  onClick={() => navigate('/gallery')}
                  className={`group relative rounded-xl overflow-hidden bg-surface border border-edge-subtle shadow-[var(--shadow-card)] ${
                    idx === 0
                      ? 'col-span-2 sm:col-span-2 sm:row-span-2 min-h-[180px]'
                      : idx === 5
                        ? 'col-span-2 sm:col-span-1 aspect-[16/9] sm:aspect-[4/3]'
                        : 'aspect-[4/3]'
                  }`}
                >
                  <ResilientImage
                    src={g.imageUrl}
                    alt={g.title}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover group-hover:scale-106 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-3">
                    <span className="text-xs font-medium text-white truncate">{g.title}</span>
                  </div>
                </motion.button>
              ))}
            </div>
          </div>
        </section>

        {/* 10. NEWSLETTER SUBSCRIPTION */}
        <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="relative rounded-2xl bg-surface border border-edge p-6 sm:p-9 flex flex-col md:flex-row items-center justify-between gap-6 shadow-[var(--shadow-elevated)] overflow-hidden"
          >
            <div
              aria-hidden="true"
              className="absolute inset-0 pointer-events-none opacity-65"
              style={{ backgroundImage: 'var(--hero-glow)' }}
            />
            <div className="space-y-1.5 max-w-md relative z-10">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-saffron">
                Seasonal Tasting Notes
              </p>
              <h2 className="font-display text-2xl font-bold text-ink">
                Join Our Private Table List
              </h2>
              <p className="text-xs sm:text-sm text-ink-secondary">
                Be first to receive regional festival menus, chef pairings, and priority weekend reservations.
              </p>
            </div>
            <form
              onSubmit={handleNewsletterSubmit}
              className="w-full md:w-auto flex flex-col sm:flex-row gap-2.5 relative z-10"
            >
              <label htmlFor="home-newsletter-input" className="sr-only">
                Email address
              </label>
              <input
                id="home-newsletter-input"
                type="email"
                required
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                placeholder="Enter your email"
                className="px-4 py-2.5 rounded-xl bg-input border border-edge-strong text-sm text-ink placeholder:text-ink-faint min-w-[240px] focus:outline-none focus:border-saffron"
              />
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#E51B2A] to-[#B8111E] text-white text-sm font-semibold hover:brightness-110 transition-all whitespace-nowrap shadow-md shadow-[#E51B2A]/20"
              >
                Subscribe
              </motion.button>
            </form>
          </motion.div>
        </section>
      </div>
    </div>
  );
}
