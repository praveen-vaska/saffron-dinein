import { useState } from 'react';
import { motion } from 'motion/react';
import { Check, Clock, Flame, Heart, Plus, Star } from 'lucide-react';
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
      className={`inline-flex items-center justify-center w-3.5 h-3.5 rounded-[3px] border shrink-0 ${
        isVeg ? 'border-emerald-600' : 'border-[#E51B2A]'
      }`}
    >
      <span
        className={`w-1.5 h-1.5 rounded-full ${
          isVeg ? 'bg-emerald-600' : 'bg-[#E51B2A]'
        }`}
      />
    </span>
  );
}

export function FoodCard({ item, index = 0, variant = 'card' }: FoodCardProps) {
  const { navigate, addToCart, favoriteIds, toggleFavorite } = useApp();
  const [justAdded, setJustAdded] = useState(false);
  const isFav = favoriteIds.includes(item.id);

  const defaultCustom: Record<string, string> = {};
  for (const g of item.customizations || []) {
    if (g.options && g.options.length > 0) {
      defaultCustom[g.name] = g.options[0].label;
    }
  }

  const handleQuickAdd = async () => {
    setJustAdded(true);
    await addToCart(item.id, 1, defaultCustom);
    window.setTimeout(() => setJustAdded(false), 1100);
  };

  return (
    <motion.article
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{ duration: 0.36, delay: Math.min(index * 0.045, 0.22), ease: [0.22, 1, 0.36, 1] }}
      whileHover={{ y: -5 }}
      className="card-specular-sheen group rounded-2xl bg-surface border border-edge-subtle hover:border-saffron/55 shadow-[var(--shadow-card)] hover:shadow-[var(--shadow-elevated)] transition-[border-color,box-shadow] duration-300 overflow-hidden flex flex-col"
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
            <div className="relative pt-5 pb-2.5 flex justify-center">
              <div
                aria-hidden="true"
                className="absolute inset-0 pointer-events-none opacity-80 group-hover:opacity-100 transition-opacity duration-500"
                style={{ backgroundImage: 'var(--plate-halo)' }}
              />
              <div className="relative w-32 h-32 sm:w-36 sm:h-36 rounded-full overflow-hidden ring-2 ring-edge group-hover:ring-saffron/70 transition-all duration-500 shadow-xl">
                <ResilientImage
                  src={item.imageUrl}
                  alt={item.name}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 ease-out"
                />
              </div>
            </div>
          ) : (
            <div className="aspect-[16/10] w-full overflow-hidden relative">
              <ResilientImage
                src={item.imageUrl}
                alt={item.name}
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover group-hover:scale-108 transition-transform duration-700 ease-out"
              />
              <div className="absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            </div>
          )}
        </button>

        {/* Top-left compact prep time / spice pill */}
        <div className="absolute top-2.5 left-2.5 flex items-center gap-1 pointer-events-none">
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-black/75 border border-white/15 text-[10px] font-medium text-white tabular-nums">
            <Clock className="w-2.5 h-2.5 text-[#F5B942]" />
            {item.prepTimeMins}m
          </span>
          {(item.spiceLevel === 'Spicy' || item.spiceLevel === 'Fiery') && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#E51B2A]/90 text-[10px] font-medium text-white">
              <Flame className="w-2.5 h-2.5" />
              {item.spiceLevel}
            </span>
          )}
        </div>

        {/* Favorite button */}
        <motion.button
          type="button"
          whileTap={{ scale: 0.85 }}
          onClick={() => toggleFavorite(item.id)}
          aria-label={isFav ? `Remove ${item.name} from favorites` : `Save ${item.name} to favorites`}
          className="absolute top-2.5 right-2.5 p-1.5 rounded-full bg-black/75 border border-white/15 text-white hover:bg-black/90 hover:border-white/35 transition-colors z-10"
        >
          <motion.span
            animate={isFav ? { scale: [1, 1.32, 1] } : { scale: 1 }}
            transition={{ duration: 0.25 }}
            className="block"
          >
            <Heart
              className={`w-3.5 h-3.5 ${
                isFav ? 'fill-[#E51B2A] text-[#E51B2A]' : 'text-white/90'
              }`}
            />
          </motion.span>
        </motion.button>
      </div>

      {/* Body */}
      <div className="p-4 flex-1 flex flex-col justify-between gap-3 relative z-10">
        <div className="space-y-1.5">
          {/* Compact metadata row */}
          <div className="flex items-center justify-between gap-2 text-[11px] text-ink-secondary">
            <div className="flex items-center gap-1.5 min-w-0">
              <VegIndicator isVeg={item.isVeg} />
              <span className="truncate">{item.cuisineName || 'Signature'}</span>
              {(item.isRecommended || item.isPopular) && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-saffron font-semibold shrink-0">
                    {item.isRecommended ? "Chef's Pick" : 'Popular'}
                  </span>
                </>
              )}
            </div>
            <div className="flex items-center gap-0.5 shrink-0 text-ink font-semibold tabular-nums">
              <Star className="w-3 h-3 fill-saffron-star text-saffron-star" />
              <span>{item.rating.toFixed(1)}</span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => navigate(`/menu/${item.slug}`)}
            className="text-left block w-full group/title"
          >
            <h3 className="font-display text-base font-semibold text-ink group-hover/title:text-saffron transition-colors line-clamp-1">
              {item.name}
            </h3>
          </button>

          <p className="text-xs text-ink-secondary line-clamp-2 leading-relaxed">
            {item.description}
          </p>
        </div>

        <div className="pt-2.5 border-t border-edge-subtle flex items-center justify-between gap-2">
          <div className="flex items-baseline gap-1.5">
            <span className="text-sm sm:text-base font-mono font-bold text-ink tabular-nums">
              {formatINR(item.price)}
            </span>
            {item.originalPrice && item.originalPrice > item.price && (
              <span className="text-[11px] font-mono text-ink-faint line-through tabular-nums">
                {formatINR(item.originalPrice)}
              </span>
            )}
          </div>

          <motion.button
            type="button"
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.94 }}
            onClick={handleQuickAdd}
            aria-label={`Add ${item.name} to cart`}
            className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold text-white transition-all whitespace-nowrap shrink-0 shadow-sm ${
              justAdded
                ? 'bg-emerald-600 shadow-emerald-600/20'
                : 'bg-gradient-to-r from-[#E51B2A] to-[#B8111E] hover:brightness-110 shadow-[#E51B2A]/20'
            }`}
          >
            {justAdded ? (
              <>
                <Check className="w-3 h-3" />
                Added
              </>
            ) : (
              <>
                <Plus className="w-3 h-3" />
                Add
              </>
            )}
          </motion.button>
        </div>
      </div>
    </motion.article>
  );
}
