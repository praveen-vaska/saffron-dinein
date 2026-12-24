import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { X } from 'lucide-react';
import { apiFetch } from '../lib/api';
import type { GalleryItem } from '../types/restaurant';
import { ResilientImage } from '../components/ResilientImage';

export function GalleryPage() {
  const [items, setItems] = useState<GalleryItem[]>([]);
  const [filter, setFilter] = useState('All');
  const [selected, setSelected] = useState<GalleryItem | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch<GalleryItem[]>('/api/gallery')
      .then(setItems)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!selected) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelected(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selected]);

  const categories = ['All', ...new Set(items.map((i) => i.category))];
  const visible =
    filter === 'All' ? items : items.filter((i) => i.category === filter);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-edge-subtle pb-6"
      >
        <div>
          <p className="text-xs font-semibold text-saffron">Visual Showcase</p>
          <h1 className="font-display text-3xl sm:text-5xl font-bold text-ink mt-1">
            Restaurant &amp; Dish Gallery
          </h1>
        </div>

        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => {
            const active = filter === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setFilter(cat)}
                className={`relative px-4 py-2 rounded-lg text-xs font-semibold border transition-colors ${
                  active
                    ? 'border-transparent text-white'
                    : 'bg-surface border-edge text-ink-secondary hover:text-ink'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="gallery-filter-pill"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-lg bg-gradient-to-r from-[#E51B2A] to-[#B8111E]"
                  />
                )}
                <span className="relative z-10">{cat}</span>
              </button>
            );
          })}
        </div>
      </motion.div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[0, 1, 2, 3, 4, 5].map((n) => (
            <div key={n} className="aspect-[4/3] rounded-2xl bg-surface border border-edge-subtle animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {visible.map((g, idx) => (
            <motion.button
              key={g.id}
              type="button"
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.12 }}
              transition={{ duration: 0.35, delay: Math.min(idx * 0.05, 0.25) }}
              whileHover={{ y: -4 }}
              onClick={() => setSelected(g)}
              className="group text-left rounded-2xl overflow-hidden bg-surface border border-edge-subtle hover:border-saffron/45 shadow-[var(--shadow-card)] hover:shadow-[var(--shadow-elevated)] transition-[border-color,box-shadow]"
            >
              <div className="aspect-[4/3] overflow-hidden bg-subtle">
                <ResilientImage
                  src={g.imageUrl}
                  alt={g.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
              </div>
              <div className="p-4 space-y-1">
                <p className="text-xs font-semibold text-saffron">{g.category}</p>
                <h2 className="font-display text-lg font-semibold text-ink">
                  {g.title}
                </h2>
                <p className="text-xs text-ink-secondary line-clamp-2">{g.caption}</p>
              </div>
            </motion.button>
          ))}
        </div>
      )}

      {/* Lightbox */}
      <AnimatePresence>
        {selected && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={selected.title}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelected(null)}
            className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 12 }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-w-4xl w-full rounded-2xl bg-elevated border border-edge overflow-hidden shadow-[var(--shadow-elevated)]"
            >
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Close lightbox"
                className="absolute top-4 right-4 z-10 p-2 rounded-full bg-black/65 text-white hover:bg-black transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
              <div className="max-h-[70vh] overflow-hidden bg-subtle">
                <ResilientImage
                  src={selected.imageUrl}
                  alt={selected.title}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-6 space-y-1">
                <p className="text-xs font-semibold text-saffron">{selected.category}</p>
                <h3 className="font-display text-2xl font-bold text-ink">{selected.title}</h3>
                <p className="text-sm text-ink-secondary">{selected.caption}</p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
