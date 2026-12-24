import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, Clock, Flame, Heart, Minus, Plus, Star } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { apiFetch } from '../lib/api';
import type { FoodItem, ReviewItem } from '../types/restaurant';
import { calculateCustomizationPrice, formatINR } from '../utils/restaurantLogic';
import { FoodCard, VegIndicator } from '../components/FoodCard';
import { ResilientImage } from '../components/ResilientImage';

export function DishDetailPage({ slug }: { slug: string }) {
  const { navigate, addToCart, favoriteIds, toggleFavorite, user, showToast } = useApp();
  const [item, setItem] = useState<FoodItem | null>(null);
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [related, setRelated] = useState<FoodItem[]>([]);
  const [selectedCustom, setSelectedCustom] = useState<Record<string, string>>({});
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Review form state
  const [reviewName, setReviewName] = useState('');
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    let active = true;
    async function loadDish() {
      setLoading(true);
      setError(null);
      try {
        const data = await apiFetch<{
          item: FoodItem;
          reviews: ReviewItem[];
          related: FoodItem[];
        }>(`/api/menu/${slug}`);
        if (!active) return;
        setItem(data.item);
        setReviews(data.reviews);
        setRelated(data.related);
        setQuantity(1);
        const defaults: Record<string, string> = {};
        for (const group of data.item.customizations || []) {
          if (group.required && group.options.length > 0) {
            defaults[group.name] = group.options[0].label;
          }
        }
        setSelectedCustom(defaults);
      } catch (err: unknown) {
        if (active) setError(err instanceof Error ? err.message : 'Dish not found.');
      } finally {
        if (active) setLoading(false);
      }
    }
    loadDish();
    return () => {
      active = false;
    };
  }, [slug]);

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!item || reviewComment.trim().length < 5) {
      showToast('Please enter at least 5 characters for your review.', 'error');
      return;
    }
    setSubmittingReview(true);
    try {
      const created = await apiFetch<ReviewItem>('/api/reviews', {
        method: 'POST',
        body: JSON.stringify({
          foodItemId: item.id,
          authorName: reviewName.trim() || user?.name || 'Verified Guest',
          rating: reviewRating,
          comment: reviewComment.trim(),
        }),
      });
      setReviews((prev) => [created, ...prev]);
      setReviewComment('');
      showToast('Thank you for your review.');
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : 'Failed to post review.', 'error');
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
          <div className="aspect-square rounded-3xl bg-surface border border-edge-subtle animate-pulse" />
          <div className="space-y-4">
            <div className="h-8 w-48 bg-surface rounded animate-pulse" />
            <div className="h-12 w-3/4 bg-surface rounded animate-pulse" />
            <div className="h-28 w-full bg-surface rounded animate-pulse" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !item) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="font-display text-3xl text-ink">Dish Not Found</h1>
        <p className="text-sm text-ink-secondary">{error || 'This dish is no longer on the menu.'}</p>
        <button
          type="button"
          onClick={() => navigate('/menu')}
          className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#E51B2A] to-[#B8111E] text-white text-sm font-semibold"
        >
          Back to Menu
        </button>
      </div>
    );
  }

  const unitPrice = calculateCustomizationPrice(
    item.price,
    item.customizations || [],
    selectedCustom
  );
  const isFav = favoriteIds.includes(item.id);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-20">
      <button
        type="button"
        onClick={() => navigate('/menu')}
        className="inline-flex items-center gap-2 text-sm text-ink-secondary hover:text-ink transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Menu
      </button>

      {/* Main Dish Showcase */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-6 rounded-3xl overflow-hidden bg-surface border border-edge aspect-square shadow-[var(--shadow-elevated)]"
        >
          <ResilientImage src={item.imageUrl} alt={item.name} />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-6 space-y-6"
        >
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2.5 text-xs text-ink-secondary">
              <VegIndicator isVeg={item.isVeg} />
              <span>{item.isVeg ? 'Vegetarian' : 'Non-Vegetarian'}</span>
              <span aria-hidden="true">·</span>
              <span className="text-saffron font-semibold">{item.cuisineName}</span>
              <span aria-hidden="true">·</span>
              <span>{item.categoryName}</span>
            </div>

            <div className="flex items-start justify-between gap-4">
              <h1 className="font-display text-3xl sm:text-4xl font-bold text-ink leading-tight">
                {item.name}
              </h1>
              <motion.button
                whileTap={{ scale: 0.88 }}
                type="button"
                onClick={() => toggleFavorite(item.id)}
                aria-label={isFav ? 'Remove from favorites' : 'Save to favorites'}
                className="p-2.5 rounded-xl bg-surface border border-edge text-ink hover:border-saffron transition-colors shadow-[var(--shadow-card)]"
              >
                <Heart className={`w-5 h-5 ${isFav ? 'fill-[#E51B2A] text-[#E51B2A]' : ''}`} />
              </motion.button>
            </div>

            <div className="flex flex-wrap items-center gap-5 text-xs text-ink-secondary pt-1">
              <span className="inline-flex items-center gap-1.5 text-ink font-medium tabular-nums">
                <Star className="w-4 h-4 fill-saffron-star text-saffron-star" />
                {item.rating.toFixed(1)} ({item.reviewCount} reviews)
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Flame className="w-4 h-4 text-[#E51B2A]" />
                Spice: {item.spiceLevel}
              </span>
              <span className="inline-flex items-center gap-1.5 tabular-nums">
                <Clock className="w-4 h-4 text-saffron" />
                {item.prepTimeMins} mins · {item.calories} kcal
              </span>
            </div>
          </div>

          <p className="text-sm sm:text-base text-ink-secondary leading-relaxed">
            {item.description}
          </p>

          {/* Key Ingredients */}
          {item.ingredients && item.ingredients.length > 0 && (
            <div className="space-y-2 pt-2 border-t border-edge-subtle">
              <h2 className="text-xs font-semibold text-ink">Key Ingredients</h2>
              <p className="text-sm text-ink-secondary">
                {item.ingredients.join(' · ')}
              </p>
            </div>
          )}

          {/* Customizations */}
          {item.customizations && item.customizations.length > 0 && (
            <div className="space-y-4 pt-4 border-t border-edge-subtle">
              {item.customizations.map((group) => (
                <div key={group.name} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-ink">{group.name}</span>
                    <span className="text-xs text-ink-secondary">
                      {group.required ? 'Required' : 'Optional'}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {group.options.map((opt) => {
                      const active = selectedCustom[group.name] === opt.label;
                      return (
                        <motion.button
                          key={opt.label}
                          whileTap={{ scale: 0.96 }}
                          type="button"
                          onClick={() =>
                            setSelectedCustom((prev) => {
                              if (!group.required && prev[group.name] === opt.label) {
                                const copy = { ...prev };
                                delete copy[group.name];
                                return copy;
                              }
                              return { ...prev, [group.name]: opt.label };
                            })
                          }
                          className={`px-3.5 py-2 rounded-lg text-xs font-medium border transition-colors ${
                            active
                              ? 'bg-[#E51B2A]/15 border-[#E51B2A] text-ink font-semibold'
                              : 'bg-surface border-edge text-ink-secondary hover:text-ink'
                          }`}
                        >
                          {opt.label}
                          {opt.priceDelta !== 0 && (
                            <span className="ml-1.5 font-mono text-saffron">
                              {opt.priceDelta > 0 ? `+${formatINR(opt.priceDelta)}` : formatINR(opt.priceDelta)}
                            </span>
                          )}
                        </motion.button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Price, Quantity & Add to Cart */}
          <div className="p-5 rounded-2xl bg-surface border border-edge flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-[var(--shadow-card)]">
            <div>
              <p className="text-xs text-ink-secondary">Total Item Price</p>
              <p className="text-2xl font-mono font-bold text-ink tabular-nums">
                {formatINR(unitPrice * quantity)}
              </p>
            </div>

            <div className="flex items-center gap-3">
              <div className="inline-flex items-center rounded-xl bg-input border border-edge">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="p-3 text-ink-secondary hover:text-ink"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="px-4 text-sm font-mono font-semibold text-ink tabular-nums">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(20, q + 1))}
                  aria-label="Increase quantity"
                  className="p-3 text-ink-secondary hover:text-ink"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.96 }}
                type="button"
                onClick={() => addToCart(item.id, quantity, selectedCustom, true)}
                className="flex-1 sm:flex-initial px-6 py-3 rounded-xl bg-gradient-to-r from-[#E51B2A] to-[#B8111E] text-white text-sm font-semibold hover:brightness-110 transition-all shadow-lg shadow-[#E51B2A]/20 whitespace-nowrap"
              >
                Add to Cart
              </motion.button>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Reviews Section */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 border-t border-edge-subtle pt-12">
        <div className="lg:col-span-5 space-y-4">
          <h2 className="font-display text-2xl font-bold text-ink">Leave a Dish Review</h2>
          <form onSubmit={handleReviewSubmit} className="p-6 rounded-2xl bg-surface border border-edge-subtle space-y-4 shadow-[var(--shadow-card)]">
            <div>
              <label htmlFor="review-author" className="block text-xs font-medium text-ink-secondary mb-1">
                Your Name
              </label>
              <input
                id="review-author"
                type="text"
                value={reviewName}
                onChange={(e) => setReviewName(e.target.value)}
                placeholder={user?.name || 'Guest Diner'}
                className="w-full px-3.5 py-2.5 rounded-lg bg-input border border-edge-strong text-sm text-ink placeholder:text-ink-faint focus:outline-none focus:border-saffron"
              />
            </div>

            <div>
              <span className="block text-xs font-medium text-ink-secondary mb-1.5">Rating</span>
              <div className="flex items-center gap-1.5">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    aria-label={`Rate ${star} stars`}
                    onClick={() => setReviewRating(star)}
                    className="p-1"
                  >
                    <Star
                      className={`w-5 h-5 transition-colors ${
                        star <= reviewRating
                          ? 'fill-saffron-star text-saffron-star'
                          : 'text-ink-faint/40'
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label htmlFor="review-comment" className="block text-xs font-medium text-ink-secondary mb-1">
                Tasting Notes
              </label>
              <textarea
                id="review-comment"
                rows={3}
                required
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                placeholder="Share your experience with this dish..."
                className="w-full px-3.5 py-2.5 rounded-lg bg-input border border-edge-strong text-sm text-ink placeholder:text-ink-faint focus:outline-none focus:border-saffron"
              />
            </div>

            <motion.button
              whileTap={{ scale: 0.98 }}
              type="submit"
              disabled={submittingReview}
              className="w-full py-2.5 px-4 rounded-lg bg-gradient-to-r from-[#E51B2A] to-[#B8111E] text-white text-sm font-semibold hover:brightness-110 transition-all disabled:opacity-60"
            >
              {submittingReview ? 'Submitting...' : 'Submit Review'}
            </motion.button>
          </form>
        </div>

        <div className="lg:col-span-7 space-y-4">
          <h2 className="font-display text-2xl font-bold text-ink">
            Guest Reviews ({reviews.length})
          </h2>
          {reviews.length === 0 ? (
            <p className="text-sm text-ink-secondary">Be the first guest to review this dish.</p>
          ) : (
            <div className="space-y-4">
              {reviews.map((r, idx) => (
                <motion.div
                  key={r.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: Math.min(idx * 0.04, 0.2) }}
                  className="p-5 rounded-2xl bg-surface border border-edge-subtle space-y-2 shadow-[var(--shadow-card)]"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-ink">{r.authorName}</span>
                    <div className="flex items-center gap-1">
                      {Array.from({ length: r.rating }).map((_, idx) => (
                        <Star key={idx} className="w-3.5 h-3.5 fill-saffron-star text-saffron-star" />
                      ))}
                    </div>
                  </div>
                  <p className="text-sm text-ink-secondary">{r.comment}</p>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Related Recommendations */}
      {related.length > 0 && (
        <section className="space-y-6 border-t border-edge-subtle pt-12">
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-ink">
            You May Also Enjoy
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {related.map((rel, i) => (
              <FoodCard key={rel.id} item={rel} index={i} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
