import { motion } from 'motion/react';
import { Heart, Plus, Star } from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { FoodItem } from '../types/restaurant';
import { formatINR } from '../utils/restaurantLogic';
import { ResilientImage } from './ResilientImage';

interface FoodCardProps {
  item: FoodItem;
  index?: number;
  variant?: 'card' | 'circular';
}

export function VegIndicator({ isVeg }: { isVeg: boolean }) {
  return (
    <span
      title={isVeg ? 'Vegetarian' : 'Non-Vegetarian'}
      aria-label={isVeg ? 'Vegetarian' : 'Non-Vegetarian'}
      className={`inline-flex items-center justify-center w-4 h-4 rounded-[3px] border shrink-0 ${
        isVeg ? 'border-emerald-600' : 'border-[#E51B2A]'
      }`}
    >
      <span
        className={`w-2 h-2 rounded-full ${
          isVeg ? 'bg-emerald-600' : 'bg-[#E51B2A]'
        }`}
      />
    </span>
  );
}

export function FoodCard({ item, index = 0, variant = 'card' }: FoodCardProps) {
  const { navigate, addToCart, favoriteIds, toggleFavorite } = useApp();
  const isFav = favoriteIds.includes(item.id);

  const defaultCustom: Record<string, string> = {};
  for (const g of item.customizations || []) {
    if (g.options && g.options.length > 0) {
      defaultCustom[g.name] = g.options[0].label;
    }
  }

  return (
    <motion.article
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{ duration: 0.38, delay: Math.min(index * 0.05, 0.25), ease: [0.22, 1, 0.36, 1] }}
      whileHover={{ y: -4 }}
      className="group rounded-2xl bg-surface border border-edge-subtle hover:border-saffron/45 shadow-[var(--shadow-card)] hover:shadow-[var(--shadow-elevated)] transition-[border-color,box-shadow] duration-300 overflow-hidden flex flex-col"
    >
      {/* Image area */}
      <div className="relative overflow-hidden bg-subtle">
        <button
          type="button"
          onClick={() => navigate(`/menu/${item.slug}`)}
          aria-label={`View details for ${item.name}`}
          className="block w-full text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-saffron"
        >
          {variant === 'circular' ? (
            <div className="pt-6 pb-3 flex justify-center">
              <div className="w-44 h-44 rounded-full overflow-hidden ring-2 ring-edge group-hover:ring-saffron/55 transition-all shadow-xl">
                <ResilientImage
                  src={item.imageUrl}
                  alt={item.name}
                  className="w-full h-full object-cover group-hover:scale-108 transition-transform duration-500"
                />
              </div>
            </div>
          ) : (
            <div className="aspect-[4/3] w-full overflow-hidden">
              <ResilientImage
                src={item.imageUrl}
                alt={item.name}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
            </div>
          )}
        </button>

        {/* Favorite button */}
        <motion.button
          type="button"
          whileTap={{ scale: 0.85 }}
          onClick={() => toggleFavorite(item.id)}
          aria-label={isFav ? `Remove ${item.name} from favorites` : `Save ${item.name} to favorites`}
          className="absolute top-3 right-3 p-2 rounded-full bg-black/60 backdrop-blur-xs text-white hover:bg-black/80 transition-colors"
        >
          <motion.span
            animate={isFav ? { scale: [1, 1.3, 1] } : { scale: 1 }}
            transition={{ duration: 0.25 }}
            className="block"
          >
            <Heart
              className={`w-4 h-4 ${
                isFav ? 'fill-[#E51B2A] text-[#E51B2A]' : 'text-white/90'
              }`}
            />
          </motion.span>
        </motion.button>
      </div>

      {/* Body */}
      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
        <div className="space-y-2">
          {/* Unboxed clean metadata line */}
          <div className="flex items-center justify-between gap-2 text-xs text-ink-secondary">
            <div className="flex items-center gap-2 min-w-0">
              <VegIndicator isVeg={item.isVeg} />
              <span className="truncate">{item.cuisineName || 'Signature'}</span>
              {(item.isRecommended || item.isPopular) && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-saffron font-medium shrink-0">
                    {item.isRecommended ? "Chef's Pick" : 'Popular'}
                  </span>
                </>
              )}
            </div>
            <div className="flex items-center gap-1 shrink-0 text-ink font-medium tabular-nums">
              <Star className="w-3.5 h-3.5 fill-saffron-star text-saffron-star" />
              <span>{item.rating.toFixed(1)}</span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => navigate(`/menu/${item.slug}`)}
            className="text-left block w-full group/title"
          >
            <h3 className="font-display text-lg font-semibold text-ink group-hover/title:text-saffron transition-colors line-clamp-1">
              {item.name}
            </h3>
          </button>

          <p className="text-xs sm:text-sm text-ink-secondary line-clamp-2 leading-relaxed">
            {item.description}
          </p>
        </div>

        <div className="pt-3 border-t border-edge-subtle flex items-center justify-between gap-3">
          <div className="flex items-baseline gap-2">
            <span className="text-base font-mono font-semibold text-ink tabular-nums">
              {formatINR(item.price)}
            </span>
            {item.originalPrice && item.originalPrice > item.price && (
              <span className="text-xs font-mono text-ink-faint line-through tabular-nums">
                {formatINR(item.originalPrice)}
              </span>
            )}
          </div>

          <motion.button
            type="button"
            whileTap={{ scale: 0.95 }}
            onClick={() => addToCart(item.id, 1, defaultCustom)}
            aria-label={`Add ${item.name} to cart`}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold text-white bg-gradient-to-r from-[#E51B2A] to-[#B8111E] hover:brightness-110 transition-all shadow-md shadow-[#E51B2A]/15 whitespace-nowrap shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
            Add to Cart
          </motion.button>
        </div>
      </div>
    </motion.article>
  );
}
