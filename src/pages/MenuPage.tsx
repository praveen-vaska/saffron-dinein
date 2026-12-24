import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { apiFetch } from '../lib/api';
import type { FoodItem } from '../types/restaurant';
import { FoodCard } from '../components/FoodCard';

export function MenuPage() {
  const { cuisines, categories, currentPath } = useApp();
  const [items, setItems] = useState<FoodItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const initialQuery = new URLSearchParams(currentPath.split('?')[1] || '');
  const [selectedCategory, setSelectedCategory] = useState<string>(
    initialQuery.get('category') || 'all'
  );
  const [selectedCuisine, setSelectedCuisine] = useState<string>(
    initialQuery.get('cuisine') || 'all'
  );
  const [dietFilter, setDietFilter] = useState<'all' | 'veg' | 'non-veg'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'popular' | 'price-asc' | 'price-desc' | 'rating'>('popular');

  useEffect(() => {
    const q = new URLSearchParams(currentPath.split('?')[1] || '');
    const cParam = q.get('cuisine');
    const catParam = q.get('category');
    if (cParam) setSelectedCuisine(cParam);
    if (catParam) setSelectedCategory(catParam);
  }, [currentPath]);

  useEffect(() => {
    let active = true;
    const timer = setTimeout(async () => {
      setLoading(true);
      setError(null);
      try {
        const params = new URLSearchParams();
        if (selectedCategory !== 'all') params.set('category', selectedCategory);
        if (selectedCuisine !== 'all') params.set('cuisine', selectedCuisine);
        if (dietFilter !== 'all') params.set('diet', dietFilter);
        if (searchQuery.trim()) params.set('search', searchQuery.trim());
        if (sortBy !== 'popular') params.set('sort', sortBy);

        const data = await apiFetch<FoodItem[]>(`/api/menu?${params.toString()}`);
        if (active) setItems(data);
      } catch (err: unknown) {
        if (active) setError(err instanceof Error ? err.message : 'Failed to load menu.');
      } finally {
        if (active) setLoading(false);
      }
    }, 150);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [selectedCategory, selectedCuisine, dietFilter, searchQuery, sortBy]);

  const clearFilters = () => {
    setSelectedCategory('all');
    setSelectedCuisine('all');
    setDietFilter('all');
    setSearchQuery('');
    setSortBy('popular');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        className="space-y-3 border-b border-edge-subtle pb-8"
      >
        <p className="text-xs font-semibold text-saffron">Interactive Kitchen Catalog</p>
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <h1 className="font-display text-3xl sm:text-5xl font-bold text-ink">
            Explore Our Menu
          </h1>
          <p className="text-sm text-ink-secondary max-w-md">
            Filter across 17 Indian and international culinary traditions, dietary preferences, and signature categories.
          </p>
        </div>
      </motion.div>

      {/* Filter & Search Bar */}
      <div className="space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
          {/* Search Input */}
          <div className="md:col-span-5 relative">
            <label htmlFor="menu-search" className="sr-only">
              Search dishes by name or cuisine
            </label>
            <Search className="w-4 h-4 text-ink-faint absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              id="menu-search"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search biryani, dosa, truffle pasta, ramen..."
              className="w-full pl-10 pr-9 py-2.5 rounded-xl bg-surface border border-edge-strong text-sm text-ink placeholder:text-ink-faint focus:outline-none focus:border-saffron shadow-[var(--shadow-card)]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-muted hover:text-ink"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Cuisine Select */}
          <div className="md:col-span-3">
            <label htmlFor="cuisine-select" className="sr-only">
              Filter by cuisine
            </label>
            <select
              id="cuisine-select"
              value={selectedCuisine}
              onChange={(e) => setSelectedCuisine(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-surface border border-edge-strong text-sm text-ink focus:outline-none focus:border-saffron shadow-[var(--shadow-card)]"
            >
              <option value="all">All 17 Cuisines</option>
              <optgroup label="Indian Cuisines">
                {cuisines
                  .filter((c) => c.regionGroup === 'Indian')
                  .map((c) => (
                    <option key={c.id} value={c.slug}>
                      {c.name}
                    </option>
                  ))}
              </optgroup>
              <optgroup label="International Cuisines">
                {cuisines
                  .filter((c) => c.regionGroup === 'International')
                  .map((c) => (
                    <option key={c.id} value={c.slug}>
                      {c.name}
                    </option>
                  ))}
              </optgroup>
            </select>
          </div>

          {/* Diet Filter Segmented Control */}
          <div className="md:col-span-2 flex p-1 rounded-xl bg-surface border border-edge-strong shadow-[var(--shadow-card)]">
            {([
              { id: 'all', label: 'All' },
              { id: 'veg', label: 'Veg' },
              { id: 'non-veg', label: 'Non-Veg' },
            ] as const).map((d) => {
              const active = dietFilter === d.id;
              return (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => setDietFilter(d.id)}
                  className={`relative flex-1 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                    active ? 'text-white' : 'text-ink-secondary hover:text-ink'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="menu-diet-pill"
                      transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                      className="absolute inset-0 rounded-lg bg-[#E51B2A]"
                    />
                  )}
                  <span className="relative z-10">{d.label}</span>
                </button>
              );
            })}
          </div>

          {/* Price / Rating Sort */}
          <div className="md:col-span-2">
            <label htmlFor="sort-select" className="sr-only">
              Sort menu items
            </label>
            <select
              id="sort-select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-surface border border-edge-strong text-sm text-ink focus:outline-none focus:border-saffron shadow-[var(--shadow-card)]"
            >
              <option value="popular">Featured &amp; Popular</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="rating">Top Rated</option>
            </select>
          </div>
        </div>

        {/* Category Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2">
          <button
            type="button"
            onClick={() => setSelectedCategory('all')}
            className={`relative px-4 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 border ${
              selectedCategory === 'all'
                ? 'border-transparent text-white'
                : 'bg-surface border-edge text-ink-secondary hover:text-ink'
            }`}
          >
            {selectedCategory === 'all' && (
              <motion.span
                layoutId="menu-category-pill"
                transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                className="absolute inset-0 rounded-lg bg-gradient-to-r from-[#E51B2A] to-[#B8111E]"
              />
            )}
            <span className="relative z-10">All Categories</span>
          </button>
          {categories.map((cat) => {
            const active = selectedCategory === cat.slug;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.slug)}
                className={`relative px-4 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 border ${
                  active
                    ? 'border-transparent text-white'
                    : 'bg-surface border-edge text-ink-secondary hover:text-ink'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="menu-category-pill"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-lg bg-gradient-to-r from-[#E51B2A] to-[#B8111E]"
                  />
                )}
                <span className="relative z-10">{cat.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Results Header */}
      <div className="flex items-center justify-between text-xs text-ink-secondary">
        <span className="tabular-nums">
          Showing <strong className="text-ink">{items.length}</strong> dishes
        </span>
        {(selectedCategory !== 'all' || selectedCuisine !== 'all' || dietFilter !== 'all' || searchQuery) && (
          <button
            type="button"
            onClick={clearFilters}
            className="inline-flex items-center gap-1.5 text-saffron font-medium hover:underline"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            Reset Filters
          </button>
        )}
      </div>

      {/* Grid / Loading / Error / Empty */}
      {error ? (
        <div className="p-8 rounded-2xl bg-surface border border-[#E51B2A]/40 text-center space-y-3">
          <p className="text-sm text-danger-text">{error}</p>
          <button
            type="button"
            onClick={clearFilters}
            className="px-4 py-2 rounded-lg bg-[#E51B2A] text-white text-xs font-semibold"
          >
            Try Again
          </button>
        </div>
      ) : loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[0, 1, 2, 3, 4, 5, 6, 7].map((n) => (
            <div key={n} className="h-80 rounded-2xl bg-surface border border-edge-subtle animate-pulse" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="p-12 rounded-2xl bg-surface border border-edge-subtle text-center space-y-4 shadow-[var(--shadow-card)]">
          <p className="font-display text-2xl text-ink">No matching dishes found</p>
          <p className="text-sm text-ink-secondary max-w-md mx-auto">
            Try clearing one of your filters or searching another regional specialty.
          </p>
          <button
            type="button"
            onClick={clearFilters}
            className="px-5 py-2.5 rounded-lg bg-gradient-to-r from-[#E51B2A] to-[#B8111E] text-white text-xs font-semibold"
          >
            Show All Dishes
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {items.map((item, idx) => (
            <FoodCard key={item.id} item={item} index={idx} />
          ))}
        </div>
      )}
    </div>
  );
}
