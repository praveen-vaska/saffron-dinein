import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, Star, Sparkles, Flame, ChevronLeft, ChevronRight } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { apiFetch } from '../lib/api';
import type { FoodItem, GalleryItem, ReviewItem } from '../types/restaurant';
import { formatINR } from '../utils/restaurantLogic';
import { FoodCard } from '../components/FoodCard';
import { ResilientImage } from '../components/ResilientImage';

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
  const { navigate, cuisines, settings, showToast, addToCart } = useApp();
  const [popularDishes, setPopularDishes] = useState<FoodItem[]>([]);
  const [recommendedDishes, setRecommendedDishes] = useState<FoodItem[]>([]);
  const [offerDishes, setOfferDishes] = useState<FoodItem[]>([]);
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [galleryItems, setGalleryItems] = useState<GalleryItem[]>([]);
  const [cuisineRegionTab, setCuisineRegionTab] = useState<'Indian' | 'International'>('Indian');
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [loading, setLoading] = useState(true);
  const [testimonialIndex, setTestimonialIndex] = useState(0);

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

  return (
    <div className="space-y-24 pb-20">
      {/* 1. CINEMATIC HERO SECTION */}
      <section className="relative overflow-hidden border-b border-edge-subtle">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute inset-0" style={{ backgroundImage: 'var(--hero-glow)' }} />
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-16 lg:py-20 relative">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Hero Copy */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-6 space-y-6"
            >
              <p className="text-xs sm:text-sm font-semibold tracking-wide text-saffron">
                Banjara Hills · 17 Regional &amp; Global Kitchens · Wood-Fired &amp; Copper Handi
              </p>

              <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.65rem] font-bold leading-[1.08] tracking-tight text-ink [text-wrap:balance]">
                {settings?.heroHeadline || "More Than Just Food, It's an Experience."}
              </h1>

              <p className="text-base sm:text-lg text-ink-secondary leading-relaxed max-w-xl">
                {settings?.heroSubheadline ||
                  'From slow-sealed Hyderabadi copper handis and fiery Andhra coastal grills to hand-rolled black truffle tagliatelle and Tokyo tonkotsu.'}
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.97 }}
                  type="button"
                  onClick={() => navigate('/menu')}
                  className="px-7 py-3.5 rounded-xl bg-gradient-to-r from-[#E51B2A] to-[#B8111E] text-white text-sm font-semibold inline-flex items-center gap-2 hover:brightness-110 transition-all shadow-xl shadow-[#E51B2A]/25"
                >
                  Explore Menu
                  <ArrowRight className="w-4 h-4" />
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.97 }}
                  type="button"
                  onClick={() => navigate('/reservations')}
                  className="px-7 py-3.5 rounded-xl bg-surface border border-edge text-ink text-sm font-semibold hover:border-saffron/70 transition-colors shadow-[var(--shadow-card)]"
                >
                  Book a Table
                </motion.button>
              </div>

              {/* Customer Rating Proof Bar */}
              <div className="pt-6 border-t border-edge grid grid-cols-3 gap-6 max-w-lg">
                <div>
                  <div className="flex items-center gap-1.5 text-xl sm:text-2xl font-mono font-bold text-ink">
                    <span>4.9</span>
                    <Star className="w-4 h-4 fill-saffron-star text-saffron-star" />
                  </div>
                  <p className="text-xs text-ink-secondary mt-0.5">2,400+ Guest Reviews</p>
                </div>
                <div>
                  <div className="text-xl sm:text-2xl font-mono font-bold text-ink">
                    <AnimatedCounter target={17} />
                  </div>
                  <p className="text-xs text-ink-secondary mt-0.5">Authentic Cuisines</p>
                </div>
                <div>
                  <div className="text-xl sm:text-2xl font-mono font-bold text-ink">
                    <AnimatedCounter target={18500} suffix="+" />
                  </div>
                  <p className="text-xs text-ink-secondary mt-0.5">Diners Served Yearly</p>
                </div>
              </div>
            </motion.div>

            {/* Hero Visual Showcase with Floating Circular Plates */}
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-6 relative"
            >
              <div className="relative rounded-3xl overflow-hidden border border-edge shadow-[var(--shadow-elevated)] aspect-[16/11] bg-surface">
                <ResilientImage
                  src="/src/assets/images/hero_feast_table_1795238539012.jpg"
                  alt="Saffron & Ember candlelit multi-cuisine feast"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/35 to-transparent" />
                <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between gap-4">
                  <div>
                    <p className="text-xs font-medium text-[#F5B942]">
                      Tonight’s Signature Spread
                    </p>
                    <p className="font-display text-base sm:text-lg font-semibold text-white">
                      Copper Handi Dum Biryani &amp; Wood-Fired Skewers
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigate('/menu/nizami-kacchi-mutton-dum-biryani')}
                    className="px-3.5 py-2 rounded-lg bg-black/75 backdrop-blur-xs border border-white/20 text-xs font-medium text-white hover:border-[#F5B942] transition-colors shrink-0"
                  >
                    Order Dish
                  </button>
                </div>
              </div>

              {/* Subtle Floating Circular Dish Medallions */}
              <motion.button
                type="button"
                onClick={() => navigate('/menu/old-delhi-smoked-butter-chicken')}
                animate={{ y: [0, -7, 0] }}
                transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
                whileHover={{ scale: 1.08 }}
                aria-label="View Old Delhi Smoked Butter Chicken"
                className="hidden sm:block absolute -top-5 -right-4 w-24 h-24 rounded-full overflow-hidden border-2 border-[#F5B942]/80 shadow-2xl bg-surface transition-shadow"
              >
                <ResilientImage
                  src="/src/assets/images/dish_butter_chicken_naan_1795238538456.jpg"
                  alt="Old Delhi Butter Chicken"
                />
              </motion.button>

              <motion.button
                type="button"
                onClick={() => navigate('/menu/black-truffle-wild-mushroom-tagliatelle')}
                animate={{ y: [0, 7, 0] }}
                transition={{ duration: 5.2, repeat: Infinity, ease: 'easeInOut' }}
                whileHover={{ scale: 1.08 }}
                aria-label="View Black Truffle Wild Mushroom Tagliatelle"
                className="hidden sm:block absolute top-10 -left-6 w-22 h-22 rounded-full overflow-hidden border-2 border-white/75 shadow-2xl bg-surface transition-shadow"
              >
                <ResilientImage
                  src="/src/assets/images/dish_italian_truffle_pasta_1795238538014.jpg"
                  alt="Black Truffle Tagliatelle"
                />
              </motion.button>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 2. POPULAR & BEST-SELLING CIRCULAR DISHES */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          className="flex flex-col sm:flex-row sm:items-end justify-between gap-4"
        >
          <div className="space-y-2">
            <p className="text-xs font-semibold text-saffron">Guest Favorites</p>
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
              <div key={s} className="h-96 rounded-2xl bg-surface border border-edge-subtle animate-pulse" />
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

      {/* 3. EXPLORE OUR 17 CUISINES (INDIAN & INTERNATIONAL) */}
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
              <p className="text-xs font-semibold text-saffron">Culinary Atlas</p>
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
                  whileHover={{ y: -3 }}
                  onClick={() => navigate(`/menu?cuisine=${c.slug}`)}
                  className="group text-left p-4 rounded-2xl bg-surface border border-edge-subtle hover:border-saffron/50 shadow-[var(--shadow-card)] hover:shadow-[var(--shadow-elevated)] transition-[border-color,box-shadow] flex flex-col gap-3"
                >
                  <div className="w-14 h-14 rounded-full overflow-hidden border border-edge shrink-0">
                    <ResilientImage
                      src={c.imageUrl}
                      alt={c.name}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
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
                </motion.button>
              ))}
            </motion.div>
          </AnimatePresence>
        </div>
      </section>

      {/* 4. SPECIAL OFFERS & COMBOS */}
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
              <p className="text-xs font-semibold text-saffron flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                Curated Combos &amp; Seasonal Offers
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-ink">
                Chef’s Tasting Combos &amp; Deals
              </h2>
            </div>
            <p className="text-xs font-mono text-ink-secondary">
              Promo Code: <strong className="text-saffron">WELCOME20</strong> for 20% Off
            </p>
          </motion.div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {offerDishes.map((dish, idx) => (
              <motion.div
                key={dish.id}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.38, delay: idx * 0.08, ease: [0.22, 1, 0.36, 1] }}
                whileHover={{ y: -4 }}
                className="rounded-2xl bg-surface border border-edge-subtle hover:border-saffron/45 shadow-[var(--shadow-card)] hover:shadow-[var(--shadow-elevated)] transition-[border-color,box-shadow] overflow-hidden flex flex-col justify-between"
              >
                <div className="aspect-[16/10] overflow-hidden relative bg-subtle">
                  <ResilientImage
                    src={dish.imageUrl}
                    alt={dish.name}
                    className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                  />
                </div>
                <div className="p-6 space-y-4 flex-1 flex flex-col justify-between">
                  <div className="space-y-2">
                    <p className="text-xs text-saffron font-semibold">
                      {dish.isCombo ? 'Signature Combo' : 'Limited Offer'} · {dish.cuisineName}
                    </p>
                    <h3 className="font-display text-xl font-semibold text-ink">
                      {dish.name}
                    </h3>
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

      {/* 5. CHEF'S RECOMMENDATIONS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          className="flex flex-col sm:flex-row sm:items-end justify-between gap-4"
        >
          <div className="space-y-2">
            <p className="text-xs font-semibold text-saffron flex items-center gap-1.5">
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

      {/* 6. CUSTOMER TESTIMONIALS & GALLERY PREVIEW */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
        {/* Testimonials Carousel */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-5 rounded-2xl bg-surface border border-edge-subtle p-8 flex flex-col justify-between gap-6 shadow-[var(--shadow-card)]"
        >
          <div className="space-y-2">
            <p className="text-xs font-semibold text-saffron">Guest Voices</p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-ink">
              What Our Guests Say
            </h2>
          </div>

          {reviews.length > 0 ? (
            <AnimatePresence mode="wait">
              <motion.div
                key={testimonialIndex}
                initial={{ opacity: 0, x: 14 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -14 }}
                transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                className="space-y-5"
              >
                <div className="flex items-center gap-1">
                  {Array.from({ length: reviews[testimonialIndex]?.rating || 5 }).map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-saffron-star text-saffron-star" />
                  ))}
                </div>
                <blockquote className="font-display text-lg sm:text-xl text-ink leading-relaxed italic">
                  “{reviews[testimonialIndex]?.comment}”
                </blockquote>
                <p className="text-sm font-medium text-ink-secondary">
                  — {reviews[testimonialIndex]?.authorName} · Verified Diner
                </p>
              </motion.div>
            </AnimatePresence>
          ) : (
            <p className="text-sm text-ink-secondary">Loading guest testimonials...</p>
          )}

          <div className="flex items-center justify-between pt-4 border-t border-edge">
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

        {/* Gallery Preview */}
        <div className="lg:col-span-7 space-y-4 flex flex-col justify-between">
          <div className="flex items-end justify-between">
            <div>
              <p className="text-xs font-semibold text-saffron">Inside Saffron &amp; Ember</p>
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
                className="group relative rounded-xl overflow-hidden aspect-[4/3] bg-surface border border-edge-subtle shadow-[var(--shadow-card)]"
              >
                <ResilientImage
                  src={g.imageUrl}
                  alt={g.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-3">
                  <span className="text-xs font-medium text-white truncate">{g.title}</span>
                </div>
              </motion.button>
            ))}
          </div>
        </div>
      </section>

      {/* 7. NEWSLETTER SUBSCRIPTION */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="rounded-3xl bg-surface border border-edge p-8 sm:p-12 flex flex-col md:flex-row items-center justify-between gap-8 shadow-[var(--shadow-elevated)]"
        >
          <div className="space-y-2 max-w-md">
            <p className="text-xs font-semibold text-saffron">Seasonal Tasting Notes</p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-ink">
              Join Our Private Table List
            </h2>
            <p className="text-sm text-ink-secondary">
              Be first to receive regional festival menus, chef pairings, and priority weekend reservations.
            </p>
          </div>
          <form onSubmit={handleNewsletterSubmit} className="w-full md:w-auto flex flex-col sm:flex-row gap-3">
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
  );
}
