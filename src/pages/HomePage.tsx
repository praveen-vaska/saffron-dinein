import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Copy,
  Flame,
  Quote,
  Sparkles,
  Star,
  UtensilsCrossed,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { apiFetch } from '../lib/api';
import type { FoodItem, GalleryItem, ReviewItem } from '../types/restaurant';
import { formatINR } from '../utils/restaurantLogic';
import { FoodCard } from '../components/FoodCard';
import { ResilientImage } from '../components/ResilientImage';
import { SteamingVaporCanvas } from '../components/SteamingVaporCanvas';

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
          const duration = 950;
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
  const [featuredBiryani, setFeaturedBiryani] = useState<FoodItem | null>(null);
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [galleryItems, setGalleryItems] = useState<GalleryItem[]>([]);
  const [cuisineRegionTab, setCuisineRegionTab] = useState<'Indian' | 'International'>('Indian');
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [loading, setLoading] = useState(true);
  const [testimonialIndex, setTestimonialIndex] = useState(0);

  const isLight = resolvedTheme === 'light';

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
        const biryaniMatch =
          allMenu.find((d) => d.slug === 'nizami-kacchi-mutton-dum-biryani') ||
          allMenu.find((d) => d.name.toLowerCase().includes('biryani')) ||
          allMenu[0] ||
          null;
        setFeaturedBiryani(biryaniMatch);
        setPopularDishes(allMenu.filter((d) => d.isPopular).slice(0, 6));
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
  const heroBgSrc = isLight
    ? '/src/assets/images/hero_steaming_biryani_light_hd.jpg'
    : '/src/assets/images/hero_steaming_biryani_hd.jpg';

  useEffect(() => {
    const alternateSrc = isLight
      ? '/src/assets/images/hero_steaming_biryani_hd.jpg'
      : '/src/assets/images/hero_steaming_biryani_light_hd.jpg';
    const timer = window.setTimeout(() => {
      const preload = new Image();
      preload.decoding = 'async';
      preload.src = alternateSrc;
    }, 1200);
    return () => window.clearTimeout(timer);
  }, [isLight]);

  return (
    <div className="pb-20">
      {/* 1. FULL-BLEED THEME-ADAPTIVE STEAMING BIRYANI HERO STAGE */}
      <section
        className={`hero-parallax-stage relative w-full min-h-[600px] sm:min-h-[660px] lg:min-h-[82vh] max-h-[860px] flex items-center overflow-hidden border-b border-edge-subtle transition-colors duration-300 ${
          isLight ? 'bg-[#FAF4EA]' : 'bg-[#0F0B09]'
        }`}
      >
        {/* Ultra-HD Full-Bleed Steaming Biryani Backdrop (LCP Priority) */}
        <div className="hero-parallax-photo absolute inset-0">
          <ResilientImage
            src={heroBgSrc}
            alt="Steaming Royal Hyderabadi Dum Biryani served in a hammered copper handi"
            fetchPriority="high"
            decoding="sync"
            className="w-full h-full object-cover object-[74%_50%] sm:object-[66%_50%]"
          />
        </div>

        {/* Theme-Adaptive Editorial Gradient Scrims so left typography is crisp & biryani stays unobstructed */}
        {isLight ? (
          <>
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-r from-[#FAF5EC] via-[#FAF5EC]/82 sm:via-[#FAF5EC]/66 to-transparent"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-[#FAF5EC]/92 via-transparent to-[#FAF5EC]/30"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 sm:hidden bg-[#FAF5EC]/42"
            />
          </>
        ) : (
          <>
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-r from-[#0C0806]/96 via-[#0C0806]/74 sm:via-[#0C0806]/58 to-transparent"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-[#0C0806]/95 via-transparent to-[#0C0806]/42"
            />
            <div
              aria-hidden="true"
              className="biryani-ember-glow absolute right-[14%] bottom-[8%] w-52 sm:w-72 h-24 rounded-full pointer-events-none"
              style={{
                background:
                  'radial-gradient(ellipse at center, rgba(255,112,28,0.36) 0%, rgba(229,27,42,0.16) 46%, transparent 74%)',
                filter: 'blur(20px)',
              }}
            />
          </>
        )}

        {/* Silky Volumetric Canvas Steam Plumes & Warm Ember Sparkles */}
        <SteamingVaporCanvas theme={resolvedTheme} />

        {/* Editorial Left Copy */}
        <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-16 sm:py-20 relative z-20">
          <motion.div
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="max-w-[38rem] space-y-6"
          >
            <div className="flex items-center gap-3 text-[11px] sm:text-xs font-semibold tracking-[0.22em] uppercase text-saffron">
              <span className="w-8 h-px bg-saffron" aria-hidden="true" />
              <span>Banjara Hills · 17 Regional &amp; Global Kitchens</span>
            </div>

            <h1
              className={`font-display text-4xl sm:text-5xl lg:text-[4.15rem] font-bold leading-[1.03] tracking-[-0.02em] [text-wrap:balance] ${
                isLight
                  ? 'text-[#1C1510]'
                  : 'text-[#FCF8F2] drop-shadow-[0_6px_28px_rgba(0,0,0,0.65)]'
              }`}
            >
              Aroma Sealed in{' '}
              <span className="text-saffron italic font-semibold">Copper.</span>
              <br />
              Served Over Living Embers.
            </h1>

            <p
              className={`text-sm sm:text-base lg:text-lg leading-relaxed max-w-xl ${
                isLight ? 'text-[#4A3E33]' : 'text-[#EDE4D8]/90'
              }`}
            >
              {settings?.heroSubheadline ||
                'Unseal piping-hot saffron Hyderabadi dum biryani alongside charred coastal skewers, black winter truffle tagliatelle, and 18-hour Tokyo tonkotsu.'}
            </p>

            {/* Primary Dual CTAs */}
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <motion.button
                whileHover={{ scale: 1.03, y: -1 }}
                whileTap={{ scale: 0.97 }}
                type="button"
                onClick={() => navigate('/menu')}
                className="px-7 py-3.5 rounded-xl bg-gradient-to-r from-[#E51B2A] to-[#B8111E] text-white text-sm font-semibold inline-flex items-center gap-2 hover:brightness-110 transition-all shadow-xl shadow-[#E51B2A]/25"
              >
                Explore the Menu
                <ArrowRight className="w-4 h-4" />
              </motion.button>

              <motion.button
                whileHover={{ scale: 1.03, y: -1 }}
                whileTap={{ scale: 0.97 }}
                type="button"
                onClick={() => navigate('/reservations')}
                className={`px-7 py-3.5 rounded-xl text-sm font-semibold transition-all border ${
                  isLight
                    ? 'bg-white/90 border-edge text-[#1C1510] hover:border-saffron shadow-[var(--shadow-card)]'
                    : 'bg-white/10 backdrop-blur-md border-white/25 text-white hover:bg-white/18 hover:border-[#F5B942]/70'
                }`}
              >
                Book a Table
              </motion.button>
            </div>

            {/* Clean Architectural Metrics Bar */}
            <div
              className={`pt-6 border-t grid grid-cols-3 gap-6 max-w-lg ${
                isLight ? 'border-[#1C1510]/15' : 'border-white/15'
              }`}
            >
              <div>
                <div
                  className={`flex items-center gap-1.5 text-xl sm:text-2xl font-mono font-bold ${
                    isLight ? 'text-[#1C1510]' : 'text-white'
                  }`}
                >
                  <span>4.9</span>
                  <Star className="w-4 h-4 fill-saffron-star text-saffron-star" />
                </div>
                <p
                  className={`text-xs mt-0.5 ${
                    isLight ? 'text-[#5C4E41]' : 'text-[#D6CBC0]'
                  }`}
                >
                  2,400+ Guest Reviews
                </p>
              </div>
              <div>
                <div
                  className={`text-xl sm:text-2xl font-mono font-bold ${
                    isLight ? 'text-[#1C1510]' : 'text-white'
                  }`}
                >
                  <AnimatedCounter target={17} />
                </div>
                <p
                  className={`text-xs mt-0.5 ${
                    isLight ? 'text-[#5C4E41]' : 'text-[#D6CBC0]'
                  }`}
                >
                  Authentic Kitchens
                </p>
              </div>
              <div>
                <div
                  className={`text-xl sm:text-2xl font-mono font-bold ${
                    isLight ? 'text-[#1C1510]' : 'text-white'
                  }`}
                >
                  <AnimatedCounter target={18500} suffix="+" />
                </div>
                <p
                  className={`text-xs mt-0.5 ${
                    isLight ? 'text-[#5C4E41]' : 'text-[#D6CBC0]'
                  }`}
                >
                  Diners Served Yearly
                </p>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Subtle Non-Obstructive Corner Link to Featured Biryani */}
        {featuredBiryani && (
          <motion.button
            type="button"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35, duration: 0.45 }}
            whileHover={{ y: -2 }}
            onClick={() => navigate(`/menu/${featuredBiryani.slug}`)}
            className={`hidden md:inline-flex items-center gap-3 absolute bottom-5 right-6 z-20 px-4 py-2 rounded-full border backdrop-blur-md transition-colors shadow-lg ${
              isLight
                ? 'bg-white/85 border-edge text-[#1C1510] hover:border-saffron'
                : 'bg-black/60 border-white/20 text-white hover:border-[#F5B942]'
            }`}
          >
            <UtensilsCrossed className="w-3.5 h-3.5 text-saffron shrink-0" />
            <span className="text-xs font-medium">{featuredBiryani.name}</span>
            <span className="text-xs font-mono font-bold text-saffron">
              {formatINR(featuredBiryani.price)}
            </span>
          </motion.button>
        )}
      </section>

      {/* 2. SEAMLESS CULINARY CRAFT TICKER */}
      <div
        aria-label="Signature kitchens ribbon"
        className="culinary-marquee bg-subtle border-b border-edge-subtle py-3.5 overflow-hidden"
      >
        <div className="culinary-marquee-track items-center gap-6 px-4 text-xs sm:text-sm font-medium text-ink-secondary">
          {[...CULINARY_TICKER_ITEMS, ...CULINARY_TICKER_ITEMS].map((item, idx) => (
            <span key={idx} className="inline-flex items-center gap-6 whitespace-nowrap shrink-0">
              <span className="font-display italic text-ink">{item}</span>
              <span className="w-1.5 h-1.5 rounded-full bg-saffron shrink-0" aria-hidden="true" />
            </span>
          ))}
        </div>
      </div>

      <div className="space-y-24 pt-16 sm:pt-20">
        {/* 3. POPULAR & BEST-SELLING CIRCULAR DISHES */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col sm:flex-row sm:items-end justify-between gap-4"
          >
            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-saffron">
                Guest Favorites
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-ink tracking-tight">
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
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
              {[0, 1, 2].map((s) => (
                <div
                  key={s}
                  className="h-96 rounded-2xl bg-surface border border-edge-subtle animate-pulse"
                />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
              {popularDishes.map((dish, idx) => (
                <FoodCard key={dish.id} item={dish} index={idx} variant="circular" />
              ))}
            </div>
          )}
        </section>

        {/* 4. EDITORIAL CULINARY STORY SPOTLIGHT */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="rounded-3xl bg-surface border border-edge-subtle shadow-[var(--shadow-elevated)] overflow-hidden grid grid-cols-1 lg:grid-cols-12"
          >
            {/* Left Dual HD Visual Panel */}
            <div className="lg:col-span-6 relative min-h-[300px] sm:min-h-[380px] grid grid-cols-2 gap-1.5 bg-recessed p-2">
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
            <div className="lg:col-span-6 p-8 sm:p-12 flex flex-col justify-center space-y-6">
              <div className="space-y-3">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-saffron">
                  The Art of Dum &amp; Fire
                </p>
                <h2 className="font-display text-3xl sm:text-4xl font-bold text-ink leading-[1.12]">
                  Hand-Sealed Tradition Meets{' '}
                  <span className="italic text-saffron font-medium">Global Craft</span>
                </h2>
                <p className="text-sm sm:text-base text-ink-secondary leading-relaxed">
                  Every copper handi is crowned with golden saffron infusion, wrapped in artisan wheat dough, and finished over quiet tamarind embers minutes before arriving at your table—paired seamlessly with wood-fired sourdough and hand-pulled broths.
                </p>
              </div>

              <div className="grid grid-cols-3 gap-4 pt-4 border-t border-edge-subtle">
                <div>
                  <p className="font-display text-lg font-bold text-ink">24-Month</p>
                  <p className="text-xs text-ink-secondary">Aged Himalayan Basmati</p>
                </div>
                <div>
                  <p className="font-display text-lg font-bold text-ink">Pampore</p>
                  <p className="text-xs text-ink-secondary">Grade-A Saffron</p>
                </div>
                <div>
                  <p className="font-display text-lg font-bold text-ink">17 Kitchens</p>
                  <p className="text-xs text-ink-secondary">Indian &amp; Global</p>
                </div>
              </div>

              <div className="pt-2 flex flex-wrap gap-3">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.97 }}
                  type="button"
                  onClick={() => navigate('/reservations')}
                  className="px-6 py-3 rounded-xl bg-gradient-to-r from-[#E51B2A] to-[#B8111E] text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-2 hover:brightness-110 transition-all shadow-lg shadow-[#E51B2A]/20"
                >
                  Book the Chef’s Counter
                  <ArrowRight className="w-4 h-4" />
                </motion.button>
                <button
                  type="button"
                  onClick={() => navigate('/about')}
                  className="px-6 py-3 rounded-xl bg-input border border-edge text-ink text-xs sm:text-sm font-semibold hover:border-saffron transition-colors"
                >
                  Our Culinary Story
                </button>
              </div>
            </div>
          </motion.div>
        </section>

        {/* 5. EXPLORE OUR 17 CUISINES (INDIAN & INTERNATIONAL) */}
        <section className="bg-subtle border-y border-edge-subtle py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="flex flex-col md:flex-row md:items-end justify-between gap-5"
            >
              <div className="space-y-2">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-saffron">
                  Culinary Atlas
                </p>
                <h2 className="font-display text-3xl sm:text-4xl font-bold text-ink tracking-tight">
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
                      className={`relative px-4 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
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
                transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4"
              >
                {visibleCuisines.map((c, idx) => (
                  <motion.button
                    key={c.id}
                    type="button"
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.28, delay: Math.min(idx * 0.03, 0.24) }}
                    whileHover={{ y: -4 }}
                    onClick={() => navigate(`/menu?cuisine=${c.slug}`)}
                    className="card-specular-sheen group text-left p-4 rounded-2xl bg-surface border border-edge-subtle hover:border-saffron/55 shadow-[var(--shadow-card)] hover:shadow-[var(--shadow-elevated)] transition-[border-color,box-shadow] flex flex-col justify-between gap-3"
                  >
                    <div className="space-y-3">
                      <div className="w-14 h-14 rounded-full overflow-hidden ring-2 ring-edge group-hover:ring-saffron/60 transition-all shrink-0">
                        <ResilientImage
                          src={c.imageUrl}
                          alt={c.name}
                          loading="lazy"
                          decoding="async"
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                        />
                      </div>
                      <div>
                        <h3 className="text-sm font-semibold text-ink group-hover:text-saffron transition-colors">
                          {c.name}
                        </h3>
                        <p className="text-xs text-ink-secondary line-clamp-2 mt-1">
                          {c.description}
                        </p>
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-saffron opacity-80 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all">
                      Browse dishes <ArrowRight className="w-3 h-3" />
                    </span>
                  </motion.button>
                ))}
              </motion.div>
            </AnimatePresence>
          </div>
        </section>

        {/* 6. SPECIAL OFFERS & COMBOS */}
        {offerDishes.length > 0 && (
          <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="flex flex-col sm:flex-row sm:items-end justify-between gap-4"
            >
              <div className="space-y-2">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-saffron flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" />
                  Curated Combos &amp; Seasonal Offers
                </p>
                <h2 className="font-display text-3xl sm:text-4xl font-bold text-ink tracking-tight">
                  Chef’s Tasting <span className="text-saffron italic font-medium">Combos &amp; Deals</span>
                </h2>
              </div>
              <motion.button
                whileTap={{ scale: 0.96 }}
                type="button"
                onClick={handleCopyPromo}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-surface border border-edge hover:border-saffron text-xs font-mono text-ink-secondary shadow-[var(--shadow-card)] transition-colors self-start sm:self-auto"
              >
                <span>Promo:</span>
                <strong className="text-saffron">WELCOME20</strong>
                <Copy className="w-3.5 h-3.5 text-ink-muted" />
              </motion.button>
            </motion.div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {offerDishes.map((dish, idx) => (
                <motion.div
                  key={dish.id}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.38, delay: idx * 0.08, ease: [0.22, 1, 0.36, 1] }}
                  whileHover={{ y: -5 }}
                  className="card-specular-sheen rounded-2xl bg-surface border border-edge-subtle hover:border-saffron/55 shadow-[var(--shadow-card)] hover:shadow-[var(--shadow-elevated)] transition-[border-color,box-shadow] overflow-hidden flex flex-col justify-between group"
                >
                  <div className="aspect-[16/10] overflow-hidden relative bg-subtle">
                    <ResilientImage
                      src={dish.imageUrl}
                      alt={dish.name}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover group-hover:scale-106 transition-transform duration-700"
                    />
                    {dish.originalPrice && dish.originalPrice > dish.price && (
                      <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-[#E51B2A] text-white text-[11px] font-semibold shadow-md">
                        Save {Math.round(((dish.originalPrice - dish.price) / dish.originalPrice) * 100)}%
                      </span>
                    )}
                  </div>
                  <div className="p-6 space-y-4 flex-1 flex flex-col justify-between relative z-10">
                    <div className="space-y-2">
                      <p className="text-xs text-saffron font-semibold">
                        {dish.isCombo ? 'Signature Combo' : 'Limited Offer'} · {dish.cuisineName}
                      </p>
                      <button
                        type="button"
                        onClick={() => navigate(`/menu/${dish.slug}`)}
                        className="text-left block w-full"
                      >
                        <h3 className="font-display text-xl font-semibold text-ink group-hover:text-saffron transition-colors">
                          {dish.name}
                        </h3>
                      </button>
                      <p className="text-sm text-ink-secondary line-clamp-2">{dish.description}</p>
                    </div>

                    <div className="flex items-center justify-between pt-3 border-t border-edge-subtle">
                      <div className="flex items-baseline gap-2">
                        <span className="text-lg font-mono font-bold text-ink tabular-nums">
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
                        className="px-4 py-2 rounded-lg text-xs font-semibold text-white bg-gradient-to-r from-[#E51B2A] to-[#B8111E] hover:brightness-110 transition-all shadow-md shadow-[#E51B2A]/15"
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

        {/* 7. CHEF'S RECOMMENDATIONS */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col sm:flex-row sm:items-end justify-between gap-4"
          >
            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-saffron flex items-center gap-1.5">
                <Flame className="w-3.5 h-3.5" />
                Executive Chef Selection
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-ink tracking-tight">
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

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {recommendedDishes.map((dish, idx) => (
              <FoodCard key={dish.id} item={dish} index={idx} />
            ))}
          </div>
        </section>

        {/* 8. CUSTOMER TESTIMONIALS & GALLERY BENTO PREVIEW */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
          {/* Testimonials Carousel */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-5 rounded-3xl bg-surface border border-edge-subtle p-8 flex flex-col justify-between gap-6 shadow-[var(--shadow-card)] relative overflow-hidden"
          >
            <Quote
              aria-hidden="true"
              className="absolute -top-3 -right-3 w-24 h-24 text-saffron/10 pointer-events-none"
            />
            <div className="space-y-2 relative z-10">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-saffron">
                Guest Voices
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-ink">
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
                  className="space-y-5 relative z-10"
                >
                  <div className="flex items-center gap-1">
                    {Array.from({ length: activeReview.rating || 5 }).map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-saffron-star text-saffron-star" />
                    ))}
                  </div>
                  <blockquote className="font-display text-lg sm:text-xl text-ink leading-relaxed italic">
                    “{activeReview.comment}”
                  </blockquote>
                  <p className="text-sm font-medium text-ink-secondary">
                    — {activeReview.authorName} · Verified Diner
                  </p>
                </motion.div>
              </AnimatePresence>
            ) : (
              <p className="text-sm text-ink-secondary">Loading guest testimonials...</p>
            )}

            <div className="flex items-center justify-between pt-4 border-t border-edge relative z-10">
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
                  className="p-2 rounded-lg bg-input border border-edge text-ink hover:border-saffron transition-colors"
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
                  className="p-2 rounded-lg bg-input border border-edge text-ink hover:border-saffron transition-colors"
                >
                  <ChevronRight className="w-4 h-4" />
                </motion.button>
              </div>
            </div>
          </motion.div>

          {/* Gallery Bento Preview */}
          <div className="lg:col-span-7 space-y-4 flex flex-col justify-between">
            <div className="flex items-end justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-saffron">
                  Inside Saffron &amp; Ember
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-ink">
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

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 flex-1">
              {galleryItems.map((g, idx) => (
                <motion.button
                  key={g.id}
                  type="button"
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.35, delay: idx * 0.04 }}
                  whileHover={{ y: -3 }}
                  onClick={() => navigate('/gallery')}
                  className={`group relative rounded-2xl overflow-hidden bg-surface border border-edge-subtle shadow-[var(--shadow-card)] ${
                    idx === 0
                      ? 'col-span-2 sm:col-span-2 sm:row-span-2 min-h-[220px]'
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
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-3.5">
                    <span className="text-xs font-medium text-white truncate">{g.title}</span>
                  </div>
                </motion.button>
              ))}
            </div>
          </div>
        </section>

        {/* 9. NEWSLETTER SUBSCRIPTION */}
        <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="relative rounded-3xl bg-surface border border-edge p-8 sm:p-12 flex flex-col md:flex-row items-center justify-between gap-8 shadow-[var(--shadow-elevated)] overflow-hidden"
          >
            <div
              aria-hidden="true"
              className="absolute inset-0 pointer-events-none opacity-65"
              style={{ backgroundImage: 'var(--hero-glow)' }}
            />
            <div className="space-y-2 max-w-md relative z-10">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-saffron">
                Seasonal Tasting Notes
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-ink">
                Join Our Private Table List
              </h2>
              <p className="text-sm text-ink-secondary">
                Be first to receive regional festival menus, chef pairings, and priority weekend reservations.
              </p>
            </div>
            <form
              onSubmit={handleNewsletterSubmit}
              className="w-full md:w-auto flex flex-col sm:flex-row gap-3 relative z-10"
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
                className="px-4 py-3 rounded-xl bg-input border border-edge-strong text-sm text-ink placeholder:text-ink-faint min-w-[250px] focus:outline-none focus:border-saffron"
              />
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                type="submit"
                className="px-6 py-3 rounded-xl bg-gradient-to-r from-[#E51B2A] to-[#B8111E] text-white text-sm font-semibold hover:brightness-110 transition-all whitespace-nowrap shadow-lg shadow-[#E51B2A]/20"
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
