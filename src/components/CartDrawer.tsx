import { AnimatePresence, motion } from 'motion/react';
import { Minus, Plus, ShoppingBag, Trash2, X, ArrowRight } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatINR } from '../utils/restaurantLogic';
import { ResilientImage } from './ResilientImage';

export function CartDrawer() {
  const {
    isCartOpen,
    setIsCartOpen,
    cartItems,
    cartSubtotal,
    updateCartQuantity,
    removeCartItem,
    navigate,
    settings,
  } = useApp();

  const freeThreshold = settings?.freeDeliveryThreshold ?? 999;
  const remainingForFree = Math.max(0, freeThreshold - cartSubtotal);
  const freeProgress = Math.min(100, Math.round((cartSubtotal / Math.max(1, freeThreshold)) * 100));

  return (
    <AnimatePresence>
      {isCartOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsCartOpen(false)}
            className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50"
          />
          <motion.aside
            aria-label="Shopping cart drawer"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 280 }}
            className="fixed right-0 top-0 bottom-0 w-full max-w-md bg-elevated border-l border-edge z-50 flex flex-col shadow-[var(--shadow-elevated)]"
          >
            <div className="px-6 py-5 border-b border-edge flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="w-5 h-5 text-saffron" />
                <h2 className="font-display text-xl font-semibold text-ink">
                  Your Order
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setIsCartOpen(false)}
                aria-label="Close cart drawer"
                className="p-2 rounded-lg text-ink-secondary hover:text-ink hover:bg-surface transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {cartItems.length > 0 && (
              <div className="px-6 py-3 bg-surface border-b border-edge-subtle text-xs text-ink-secondary space-y-2">
                {remainingForFree > 0 ? (
                  <p>
                    Add <span className="text-saffron font-semibold tabular-nums">{formatINR(remainingForFree)}</span> more for complimentary delivery.
                  </p>
                ) : (
                  <p className="text-emerald-text font-medium">
                    Complimentary delivery unlocked on your order.
                  </p>
                )}
                <div className="h-1.5 rounded-full bg-input overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${freeProgress}%` }}
                    transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                    className="h-full rounded-full bg-gradient-to-r from-[#E51B2A] to-[#F5B942]"
                  />
                </div>
              </div>
            )}

            <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
              {cartItems.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-12 space-y-4">
                  <div className="w-16 h-16 rounded-full bg-surface border border-edge-subtle flex items-center justify-center text-saffron shadow-[var(--shadow-card)]">
                    <ShoppingBag className="w-7 h-7" />
                  </div>
                  <div className="space-y-1">
                    <p className="font-display text-lg text-ink">Your table tray is empty</p>
                    <p className="text-sm text-ink-secondary max-w-xs">
                      Explore our regional Indian handis, wood-fired pastas, and chef specials.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setIsCartOpen(false);
                      navigate('/menu');
                    }}
                    className="px-5 py-2.5 rounded-lg text-sm font-semibold text-white bg-gradient-to-r from-[#E51B2A] to-[#B8111E] hover:brightness-110 transition-all"
                  >
                    Browse Menu
                  </button>
                </div>
              ) : (
                <AnimatePresence initial={false}>
                  {cartItems.map((item) => {
                    const customEntries = Object.entries(item.selectedCustomization || {});
                    return (
                      <motion.div
                        key={item.id}
                        layout
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, x: 24 }}
                        transition={{ duration: 0.2 }}
                        className="flex gap-3.5 p-3.5 rounded-xl bg-surface border border-edge-subtle shadow-[var(--shadow-card)]"
                      >
                        <div className="w-20 h-20 rounded-lg overflow-hidden shrink-0">
                          <ResilientImage src={item.imageUrl} alt={item.name} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2">
                            <h3 className="text-sm font-semibold text-ink leading-snug line-clamp-2">
                              {item.name}
                            </h3>
                            <button
                              type="button"
                              onClick={() => removeCartItem(item.id)}
                              aria-label={`Remove ${item.name}`}
                              className="text-ink-faint hover:text-[#E51B2A] transition-colors p-1 shrink-0"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>

                          {customEntries.length > 0 && (
                            <p className="text-xs text-ink-secondary mt-1 line-clamp-1">
                              {customEntries.map(([, val]) => val).join(' · ')}
                            </p>
                          )}

                          <div className="flex items-center justify-between mt-3">
                            <div className="inline-flex items-center rounded-lg bg-input border border-edge">
                              <button
                                type="button"
                                onClick={() => updateCartQuantity(item.id, item.quantity - 1)}
                                aria-label={`Decrease quantity of ${item.name}`}
                                className="p-1.5 text-ink-secondary hover:text-ink"
                              >
                                <Minus className="w-3.5 h-3.5" />
                              </button>
                              <span className="px-2.5 text-xs font-mono font-medium text-ink tabular-nums">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() => updateCartQuantity(item.id, item.quantity + 1)}
                                aria-label={`Increase quantity of ${item.name}`}
                                className="p-1.5 text-ink-secondary hover:text-ink"
                              >
                                <Plus className="w-3.5 h-3.5" />
                              </button>
                            </div>

                            <span className="text-sm font-mono font-semibold text-ink tabular-nums">
                              {formatINR(item.lineTotal)}
                            </span>
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              )}
            </div>

            {cartItems.length > 0 && (
              <div className="p-6 border-t border-edge bg-canvas space-y-4">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-ink-secondary">Subtotal</span>
                  <span className="text-lg font-mono font-semibold text-ink tabular-nums">
                    {formatINR(cartSubtotal)}
                  </span>
                </div>
                <motion.button
                  whileTap={{ scale: 0.98 }}
                  type="button"
                  onClick={() => {
                    setIsCartOpen(false);
                    navigate('/cart');
                  }}
                  className="w-full py-3 px-5 rounded-lg bg-gradient-to-r from-[#E51B2A] to-[#B8111E] text-white text-sm font-semibold flex items-center justify-center gap-2 hover:brightness-110 transition-all shadow-lg shadow-[#E51B2A]/20"
                >
                  Proceed to Checkout
                  <ArrowRight className="w-4 h-4" />
                </motion.button>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
