import React, { useEffect, useId, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Copy,
  Flame,
  Pause,
  Play,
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

/**
 * Multi-layer GPU-composited steam plumes, mist clouds, and warm charcoal embers
 * positioned right above the steaming copper biryani handi.
 */
function SteamingBiryaniAtmosphere() {
  const uid = useId().replace(/:/g, '');
  const softBlurId = `steam-blur-${uid}`;
  const fineBlurId = `steam-fine-${uid}`;
  const gradId = `steam-grad-${uid}`;
  const warmGradId = `steam-warm-${uid}`;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden z-10"
    >
      {/* Subtle glowing charcoal heat beneath the copper handi */}
      <div
        className="biryani-ember-glow absolute right-[13%] sm:right-[19%] lg:right-[22%] bottom-[8%] w-44 sm:w-64 h-20 rounded-full"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(255,112,28,0.45) 0%, rgba(229,27,42,0.22) 45%, transparent 74%)',
          filter: 'blur(18px)',
        }}
      />

      {/* Delicate floating charcoal/saffron spark motes around the base embers */}
      <div className="absolute right-[15%] sm:right-[22%] lg:right-[25%] bottom-[14%] w-44 h-36">
        {[
          { left: '22%', bottom: '8%', dur: '4.1s', delay: '-0.8s', dx: '12px', size: '3px' },
          { left: '48%', bottom: '12%', dur: '5.3s', delay: '-2.1s', dx: '-10px', size: '2.5px' },
          { left: '68%', bottom: '6%', dur: '4.6s', delay: '-3.3s', dx: '16px', size: '3px' },
          { left: '34%', bottom: '18%', dur: '5.8s', delay: '-1.5s', dx: '-14px', size: '2px' },
          { left: '58%', bottom: '14%', dur: '4.4s', delay: '-4.0s', dx: '9px', size: '2.5px' },
          { left: '78%', bottom: '16%', dur: '5.0s', delay: '-2.9s', dx: '-12px', size: '2px' },
        ].map((sp, i) => (
          <span
            key={i}
            className="biryani-ember-spark absolute rounded-full bg-[#FFB347]"
            style={
              {
                left: sp.left,
                bottom: sp.bottom,
                width: sp.size,
                height: sp.size,
                boxShadow: '0 0 8px 2px rgba(255, 162, 52, 0.85)',
                '--spark-dur': sp.dur,
                '--spark-delay': sp.delay,
                '--spark-x': sp.dx,
              } as React.CSSProperties
            }
          />
        ))}
      </div>

      {/* Main rising vapor plumes aligned with the open hammered copper handi mouth */}
      <div className="absolute right-[-4%] sm:right-[6%] lg:right-[13%] bottom-[44%] sm:bottom-[46%] w-[290px] sm:w-[370px] lg:w-[440px] h-[300px] sm:h-[360px] lg:h-[430px]">
        {/* Soft volumetric atmospheric vapor clouds */}
        <div
          className="biryani-vapor-cloud absolute left-[24%] bottom-[4%] w-36 h-44 rounded-full"
          style={
            {
              background:
                'radial-gradient(circle, rgba(255,248,236,0.42) 0%, rgba(245,185,66,0.12) 48%, transparent 74%)',
              filter: 'blur(26px)',
              '--cloud-dur': '8.6s',
              '--cloud-delay': '-1.8s',
              '--cloud-drift': '18px',
            } as React.CSSProperties
          }
        />
        <div
          className="biryani-vapor-cloud absolute left-[42%] bottom-[8%] w-44 h-48 rounded-full"
          style={
            {
              background:
                'radial-gradient(circle, rgba(255,251,242,0.38) 0%, rgba(255,214,150,0.1) 50%, transparent 74%)',
              filter: 'blur(30px)',
              '--cloud-dur': '10.4s',
              '--cloud-delay': '-5.2s',
              '--cloud-drift': '-20px',
            } as React.CSSProperties
          }
        />
        <div
          className="biryani-vapor-cloud absolute left-[32%] bottom-[2%] w-40 h-40 rounded-full"
          style={
            {
              background:
                'radial-gradient(circle, rgba(255,246,232,0.32) 0%, transparent 72%)',
              filter: 'blur(22px)',
              '--cloud-dur': '7.4s',
              '--cloud-delay': '-3.6s',
              '--cloud-drift': '10px',
            } as React.CSSProperties
          }
        />

        {/* Sculpted swirling SVG aroma wisps catching golden chiaroscuro backlight */}
        <svg
          viewBox="0 0 360 380"
          className="w-full h-full overflow-visible"
          fill="none"
        >
          <defs>
            <filter id={softBlurId} x="-45%" y="-45%" width="190%" height="190%">
              <feGaussianBlur stdDeviation="10" />
            </filter>
            <filter id={fineBlurId} x="-45%" y="-45%" width="190%" height="190%">
              <feGaussianBlur stdDeviation="5.5" />
            </filter>
            <linearGradient id={gradId} x1="0%" y1="100%" x2="0%" y2="0%">
              <stop offset="0%" stopColor="#fff8ee" stopOpacity="0.05" />
              <stop offset="22%" stopColor="#fff6e8" stopOpacity="0.65" />
              <stop offset="68%" stopColor="#ffe7c2" stopOpacity="0.34" />
              <stop offset="100%" stopColor="#fffaf2" stopOpacity="0" />
            </linearGradient>
            <linearGradient id={warmGradId} x1="0%" y1="100%" x2="0%" y2="0%">
              <stop offset="0%" stopColor="#ffe0a6" stopOpacity="0.08" />
              <stop offset="30%" stopColor="#fff3dc" stopOpacity="0.58" />
              <stop offset="75%" stopColor="#f5b942" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
            </linearGradient>
          </defs>

          <g
            className="biryani-vapor-wisp"
            filter={`url(#${softBlurId})`}
            style={
              {
                '--steam-dur': '6.4s',
                '--steam-delay': '-1.1s',
                '--drift-a': '-12px',
                '--drift-b': '18px',
                '--drift-c': '-14px',
                '--drift-d': '8px',
              } as React.CSSProperties
            }
          >
            <path
              d="M150 345 C132 292, 174 252, 148 198 C122 144, 176 94, 142 32"
              stroke={`url(#${gradId})`}
              strokeWidth="26"
              strokeLinecap="round"
            />
          </g>

          <g
            className="biryani-vapor-wisp"
            filter={`url(#${softBlurId})`}
            style={
              {
                '--steam-dur': '7.8s',
                '--steam-delay': '-3.8s',
                '--drift-a': '14px',
                '--drift-b': '-16px',
                '--drift-c': '14px',
                '--drift-d': '-8px',
              } as React.CSSProperties
            }
          >
            <path
              d="M192 348 C216 294, 172 246, 204 190 C234 138, 180 86, 212 24"
              stroke={`url(#${warmGradId})`}
              strokeWidth="30"
              strokeLinecap="round"
            />
          </g>

          <g
            className="biryani-vapor-wisp"
            filter={`url(#${fineBlurId})`}
            style={
              {
                '--steam-dur': '5.9s',
                '--steam-delay': '-2.5s',
                '--drift-a': '8px',
                '--drift-b': '-14px',
                '--drift-c': '10px',
                '--drift-d': '-6px',
              } as React.CSSProperties
            }
          >
            <path
              d="M174 342 C188 286, 152 240, 178 182 C202 132, 160 76, 186 22"
              stroke={`url(#${gradId})`}
              strokeWidth="15"
              strokeLinecap="round"
            />
          </g>

          <g
            className="biryani-vapor-wisp"
            filter={`url(#${softBlurId})`}
            style={
              {
                '--steam-dur': '8.9s',
                '--steam-delay': '-6.1s',
                '--drift-a': '-16px',
                '--drift-b': '12px',
                '--drift-c': '-18px',
                '--drift-d': '6px',
              } as React.CSSProperties
            }
          >
            <path
              d="M126 336 C106 286, 146 238, 118 182 C92 130, 138 78, 114 26"
              stroke={`url(#${warmGradId})`}
              strokeWidth="22"
              strokeLinecap="round"
            />
          </g>

          <g
            className="biryani-vapor-wisp"
            filter={`url(#${fineBlurId})`}
            style={
              {
                '--steam-dur': '7.1s',
                '--steam-delay': '-4.7s',
                '--drift-a': '12px',
                '--drift-b': '-10px',
                '--drift-c': '16px',
                '--drift-d': '-4px',
              } as React.CSSProperties
            }
          >
            <path
              d="M220 338 C242 292, 202 244, 232 192 C258 144, 212 88, 240 34"
              stroke={`url(#${gradId})`}
              strokeWidth="18"
              strokeLinecap="round"
            />
          </g>
        </svg>
      </div>
    </div>
  );
}

export function HomePage() {
  const { navigate, cuisines, settings, showToast, addToCart } = useApp();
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
  const [atmospherePaused, setAtmospherePaused] = useState(false);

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

  return (
    <div
      data-atmosphere-paused={atmospherePaused ? 'true' : 'false'}
      className="pb-20"
    >
      {/* 1. FULL-BLEED CINEMATIC STEAMING BIRYANI HERO STAGE */}
      <section className="hero-parallax-stage relative w-full min-h-[600px] sm:min-h-[670px] lg:min-h-[84vh] max-h-[880px] flex items-center overflow-hidden bg-[#100b08] border-b border-edge">
        {/* Ultra-HD Full-Bleed Steaming Biryani Backdrop (LCP Priority) */}
        <div className="hero-parallax-photo absolute inset-0">
          <ResilientImage
            src="/src/assets/images/hero_steaming_biryani_hd.jpg"
            alt="Steaming Royal Hyderabadi Dum Biryani served in a hammered copper handi over glowing charcoal embers"
            fetchPriority="high"
            decoding="sync"
            className="w-full h-full object-cover object-[72%_52%] sm:object-[66%_50%]"
          />
        </div>

        {/* Chiaroscuro Gradient Scrims so left typography is razor-sharp while biryani handi glows */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#0d0907]/95 via-[#0d0907]/72 sm:via-[#0d0907]/58 to-[#0d0907]/15"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#0d0907] via-[#0d0907]/20 to-[#0d0907]/45"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 66% 52%, rgba(245, 185, 66, 0.14), transparent 44%)',
          }}
        />

        {/* Animated Rising Steam Plumes & Charcoal Ember Sparks */}
        <SteamingBiryaniAtmosphere />

        {/* Top-Right Atmospheric Status + WCAG Pause/Play Control */}
        <div className="absolute top-5 right-4 sm:right-8 z-30 flex items-center gap-2.5">
          <span className="hidden sm:inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-black/55 backdrop-blur-md border border-white/15 text-xs font-medium text-white/90">
            <span className="w-2 h-2 rounded-full bg-[#F5B942] animate-pulse" />
            Unsealed Fresh · Copper Dum Handi
          </span>
          <button
            type="button"
            onClick={() => setAtmospherePaused((prev) => !prev)}
            aria-label={atmospherePaused ? 'Play ambient steam animation' : 'Pause ambient steam animation'}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-black/60 backdrop-blur-md border border-white/20 text-[11px] font-medium text-white/90 hover:border-[#F5B942] hover:text-[#F5B942] transition-colors"
          >
            {atmospherePaused ? (
              <>
                <Play className="w-3 h-3" />
                <span>Play Steam</span>
              </>
            ) : (
              <>
                <Pause className="w-3 h-3" />
                <span>Pause Steam</span>
              </>
            )}
          </button>
        </div>

        {/* Hero Foreground Editorial Copy & Interactive Action Dock */}
        <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 pt-18 pb-14 sm:py-18 lg:py-20 relative z-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-end">
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.62, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-7 space-y-6"
            >
              <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-white/8 backdrop-blur-md border border-[#F5B942]/35 text-xs font-semibold tracking-wider uppercase text-[#F5B942]">
                <Flame className="w-3.5 h-3.5 text-[#E51B2A]" />
                <span>Banjara Hills Flagship · 17 Regional &amp; Global Kitchens</span>
              </div>

              <h1 className="font-display text-4xl sm:text-5xl lg:text-[4rem] font-bold leading-[1.04] tracking-tight text-[#FCF8F2] [text-wrap:balance] drop-shadow-[0_6px_28px_rgba(0,0,0,0.65)]">
                {settings?.heroHeadline ? (
                  settings.heroHeadline
                ) : (
                  <>
                    Aroma Sealed in Copper.{' '}
                    <span className="text-[#F5B942] italic font-semibold">
                      Served Over Living Embers.
                    </span>
                  </>
                )}
              </h1>

              <p className="text-sm sm:text-base lg:text-lg text-[#EDE4D8]/90 leading-relaxed max-w-xl">
                {settings?.heroSubheadline ||
                  'Lift the dough-sealed copper handi on aged saffron Hyderabadi biryani, charred coastal grills, black winter truffle tagliatelle, and Tokyo bone-broth ramen.'}
              </p>

              {/* CTA Row */}
              <div className="flex flex-wrap items-center gap-3.5 pt-2">
                <motion.button
                  whileHover={{ scale: 1.03, y: -1 }}
                  whileTap={{ scale: 0.97 }}
                  type="button"
                  onClick={() => navigate('/menu')}
                  className="px-7 py-3.5 rounded-xl bg-gradient-to-r from-[#E51B2A] to-[#B8111E] text-white text-sm font-semibold inline-flex items-center gap-2 hover:brightness-110 transition-all shadow-xl shadow-[#E51B2A]/30"
                >
                  Explore Royal Menu
                  <ArrowRight className="w-4 h-4" />
                </motion.button>

                <motion.button
                  whileHover={{ scale: 1.03, y: -1 }}
                  whileTap={{ scale: 0.97 }}
                  type="button"
                  onClick={() => navigate('/reservations')}
                  className="px-6 py-3.5 rounded-xl bg-white/10 backdrop-blur-md border border-white/25 text-white text-sm font-semibold hover:bg-white/18 hover:border-[#F5B942]/70 transition-all"
                >
                  Book Candlelit Table
                </motion.button>

                {featuredBiryani && (
                  <motion.button
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.96 }}
                    type="button"
                    onClick={() => navigate(`/menu/${featuredBiryani.slug}`)}
                    className="px-4 py-3.5 rounded-xl bg-black/50 backdrop-blur-md border border-[#F5B942]/45 text-[#F5B942] text-xs font-semibold hover:bg-[#F5B942] hover:text-[#15110E] transition-colors inline-flex items-center gap-2"
                  >
                    <UtensilsCrossed className="w-3.5 h-3.5" />
                    <span>Order Copper Handi ({formatINR(featuredBiryani.price)})</span>
                  </motion.button>
                )}
              </div>

              {/* Glassmorphism Proof Bar */}
              <div className="pt-6 border-t border-white/15 grid grid-cols-3 gap-6 max-w-lg">
                <div>
                  <div className="flex items-center gap-1.5 text-xl sm:text-2xl font-mono font-bold text-white">
                    <span>4.9</span>
                    <Star className="w-4 h-4 fill-[#F5B942] text-[#F5B942]" />
                  </div>
                  <p className="text-xs text-[#D6CBC0] mt-0.5">2,400+ Guest Reviews</p>
                </div>
                <div>
                  <div className="text-xl sm:text-2xl font-mono font-bold text-white">
                    <AnimatedCounter target={17} />
                  </div>
                  <p className="text-xs text-[#D6CBC0] mt-0.5">Authentic Kitchens</p>
                </div>
                <div>
                  <div className="text-xl sm:text-2xl font-mono font-bold text-white">
                    <AnimatedCounter target={18500} suffix="+" />
                  </div>
                  <p className="text-xs text-[#D6CBC0] mt-0.5">Diners Served Yearly</p>
                </div>
              </div>
            </motion.div>

            {/* Bottom-Right Floating Tasting Spotlight Card (desktop overlay) */}
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.65, delay: 0.18, ease: [0.22, 1, 0.36, 1] }}
              className="hidden lg:flex lg:col-span-5 flex-col items-end gap-4"
            >
              {/* Quick Dish Orbit Medallions */}
              <div className="flex items-center gap-3">
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.08, y: -3 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => navigate('/menu/old-delhi-smoked-butter-chicken')}
                  aria-label="Inspect Old Delhi Smoked Butter Chicken"
                  className="group relative w-16 h-16 rounded-full overflow-hidden border-2 border-[#F5B942]/80 shadow-2xl bg-black/40"
                >
                  <ResilientImage
                    src="/src/assets/images/dish_butter_chicken_naan_1795238538456.jpg"
                    alt="Old Delhi Smoked Butter Chicken"
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                  />
                </motion.button>
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.08, y: -3 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => navigate('/menu/black-truffle-wild-mushroom-tagliatelle')}
                  aria-label="Inspect Black Truffle Tagliatelle"
                  className="group relative w-16 h-16 rounded-full overflow-hidden border-2 border-white/70 shadow-2xl bg-black/40"
                >
                  <ResilientImage
                    src="/src/assets/images/dish_italian_truffle_pasta_1795238538014.jpg"
                    alt="Black Truffle Wild Mushroom Tagliatelle"
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                  />
                </motion.button>
              </div>

              {featuredBiryani && (
                <div className="w-full max-w-sm rounded-2xl bg-black/65 backdrop-blur-md border border-white/15 p-4 shadow-2xl space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-[#F5B942]">
                        Featured Centerpiece · Dum Pot
                      </p>
                      <h2 className="font-display text-base font-semibold text-white mt-0.5 line-clamp-1">
                        {featuredBiryani.name}
                      </h2>
                    </div>
                    <span className="font-mono text-sm font-bold text-[#F5B942] tabular-nums shrink-0">
                      {formatINR(featuredBiryani.price)}
                    </span>
                  </div>
                  <p className="text-xs text-white/75 line-clamp-2">
                    {featuredBiryani.description}
                  </p>
                  <div className="flex items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => addToCart(featuredBiryani.id, 1, {}, true)}
                      className="flex-1 py-2 px-3 rounded-lg bg-gradient-to-r from-[#E51B2A] to-[#B8111E] text-white text-xs font-semibold hover:brightness-110 transition-all"
                    >
                      Quick Add Handi
                    </button>
                    <button
                      type="button"
                      onClick={() => navigate(`/menu/${featuredBiryani.slug}`)}
                      className="py-2 px-3 rounded-lg bg-white/10 border border-white/20 text-white text-xs font-medium hover:border-[#F5B942] transition-colors"
                    >
                      Details
                    </button>
                  </div>
                </div>
              )}
            </motion.div>
          </div>
        </div>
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
              <p className="text-xs font-semibold uppercase tracking-wider text-saffron">
                Guest Favorites
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-ink">
                Best-Selling Signature Plates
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

        {/* 4. EXPLORE OUR 17 CUISINES (INDIAN & INTERNATIONAL) */}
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
                <p className="text-xs font-semibold uppercase tracking-wider text-saffron">
                  Culinary Atlas
                </p>
                <h2 className="font-display text-3xl sm:text-4xl font-bold text-ink">
                  Explore 17 Regional &amp; Global Cuisines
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
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-saffron opacity-75 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all">
                      Browse dishes <ArrowRight className="w-3 h-3" />
                    </span>
                  </motion.button>
                ))}
              </motion.div>
            </AnimatePresence>
          </div>
        </section>

        {/* 5. SPECIAL OFFERS & COMBOS */}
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
                <p className="text-xs font-semibold uppercase tracking-wider text-saffron flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" />
                  Curated Combos &amp; Seasonal Offers
                </p>
                <h2 className="font-display text-3xl sm:text-4xl font-bold text-ink">
                  Chef’s Tasting Combos &amp; Deals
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

        {/* 6. CHEF'S RECOMMENDATIONS */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col sm:flex-row sm:items-end justify-between gap-4"
          >
            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-saffron flex items-center gap-1.5">
                <Flame className="w-3.5 h-3.5" />
                Executive Chef Selection
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-ink">
                Chef’s Recommendations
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

        {/* 7. CUSTOMER TESTIMONIALS & GALLERY BENTO PREVIEW */}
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
              <p className="text-xs font-semibold uppercase tracking-wider text-saffron">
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
                <p className="text-xs font-semibold uppercase tracking-wider text-saffron">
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

        {/* 8. NEWSLETTER SUBSCRIPTION */}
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
              <p className="text-xs font-semibold uppercase tracking-wider text-saffron">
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
