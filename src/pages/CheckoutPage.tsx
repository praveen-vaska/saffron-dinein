import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  CheckCircle2,
  CreditCard,
  MapPin,
  Minus,
  Package,
  Plus,
  Search,
  Tag,
  Trash2,
  Truck,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { apiFetch } from '../lib/api';
import type { CouponRecord, OrderRecord } from '../types/restaurant';
import {
  calculateOrderTotals,
  canCustomerCancelOrder,
  formatINR,
  ORDER_STATUS_FLOW,
} from '../utils/restaurantLogic';
import { ResilientImage } from '../components/ResilientImage';

interface RazorpayModalState {
  orderId: number;
  orderNumber: string;
  razorpayOrderId: string;
  amountPaise: number;
  isDemoMode: boolean;
}

export function CheckoutPage() {
  const {
    cartItems,
    updateCartQuantity,
    removeCartItem,
    refreshCart,
    user,
    settings,
    showToast,
    navigate,
  } = useApp();

  // Coupon state
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<CouponRecord | null>(null);
  const [availableCoupons, setAvailableCoupons] = useState<CouponRecord[]>([]);

  // Checkout form state
  const [customerName, setCustomerName] = useState(user?.name || '');
  const [customerEmail, setCustomerEmail] = useState(user?.email || '');
  const [customerPhone, setCustomerPhone] = useState(user?.phone || '');
  const [street, setStreet] = useState('');
  const [city, setCity] = useState('Hyderabad');
  const [stateName, setStateName] = useState('Telangana');
  const [postalCode, setPostalCode] = useState('');
  const [specialInstructions, setSpecialInstructions] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'razorpay' | 'cod'>('razorpay');
  const [submitting, setSubmitting] = useState(false);

  // Payment & Tracking state
  const [rzpDemoModal, setRzpDemoModal] = useState<RazorpayModalState | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<OrderRecord | null>(null);
  const [trackCode, setTrackCode] = useState('');
  const [trackedOrder, setTrackedOrder] = useState<OrderRecord | null>(null);
  const [trackingLoading, setTrackingLoading] = useState(false);

  useEffect(() => {
    if (user) {
      setCustomerName((prev) => prev || user.name);
      setCustomerEmail((prev) => prev || user.email);
      setCustomerPhone((prev) => prev || user.phone || '');
    }
  }, [user]);

  useEffect(() => {
    apiFetch<CouponRecord[]>('/api/coupons')
      .then(setAvailableCoupons)
      .catch(() => {});
  }, []);

  const totals = useMemo(() => {
    return calculateOrderTotals(
      cartItems.map((i) => ({ unitPrice: i.unitPrice, quantity: i.quantity })),
      {
        coupon: appliedCoupon
          ? { ...appliedCoupon, isActive: true }
          : null,
        taxRatePercent: settings?.taxRatePercent ?? 5,
        deliveryFee: settings?.deliveryFee ?? 60,
        freeDeliveryThreshold: settings?.freeDeliveryThreshold ?? 999,
      }
    );
  }, [cartItems, appliedCoupon, settings]);

  const handleApplyCoupon = async (codeOverride?: string) => {
    const code = (codeOverride ?? couponInput).trim().toUpperCase();
    if (!code) return;
    try {
      const res = await apiFetch<{
        valid: boolean;
        discountAmount: number;
        coupon: CouponRecord;
      }>('/api/coupons/validate', {
        method: 'POST',
        body: JSON.stringify({ code, subtotal: totals.subtotal }),
      });
      setAppliedCoupon(res.coupon);
      setCouponInput(res.coupon.code);
      showToast(`Coupon ${res.coupon.code} applied (-${formatINR(res.discountAmount)})`);
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : 'Invalid coupon.', 'error');
    }
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cartItems.length === 0) {
      showToast('Your cart is empty.', 'error');
      return;
    }
    setSubmitting(true);
    try {
      const res = await apiFetch<{
        order: OrderRecord;
        paymentRequired: boolean;
        razorpay?: {
          isDemoMode: boolean;
          keyId: string;
          orderId: string;
          amountPaise: number;
        };
      }>('/api/orders', {
        method: 'POST',
        body: JSON.stringify({
          items: cartItems.map((c) => ({
            foodItemId: c.foodItemId,
            quantity: c.quantity,
            selectedCustomization: c.selectedCustomization,
          })),
          customerName,
          customerEmail,
          customerPhone,
          deliveryAddress: {
            recipientName: customerName,
            phone: customerPhone,
            street,
            city,
            state: stateName,
            postalCode,
          },
          couponCode: appliedCoupon?.code ?? null,
          paymentMethod,
          specialInstructions,
        }),
      });

      if (!res.paymentRequired) {
        await refreshCart();
        setConfirmedOrder(res.order);
        showToast(`Order ${res.order.orderNumber} confirmed.`);
      } else if (res.razorpay) {
        setRzpDemoModal({
          orderId: res.order.id,
          orderNumber: res.order.orderNumber,
          razorpayOrderId: res.razorpay.orderId,
          amountPaise: res.razorpay.amountPaise,
          isDemoMode: res.razorpay.isDemoMode,
        });
      }
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : 'Failed to place order.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerifyRazorpay = async (success: boolean) => {
    if (!rzpDemoModal) return;
    setSubmitting(true);
    try {
      const res = await apiFetch<{ verified: boolean; order: OrderRecord }>(
        '/api/payments/razorpay/verify',
        {
          method: 'POST',
          body: JSON.stringify({
            orderId: rzpDemoModal.orderId,
            razorpayOrderId: rzpDemoModal.razorpayOrderId,
            demoSuccess: success,
          }),
        }
      );
      setRzpDemoModal(null);
      await refreshCart();
      setConfirmedOrder(res.order);
      showToast(`Payment verified. Order ${res.order.orderNumber} confirmed.`);
    } catch (err: unknown) {
      setRzpDemoModal(null);
      showToast(err instanceof Error ? err.message : 'Payment cancelled.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleTrackOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!trackCode.trim()) return;
    setTrackingLoading(true);
    try {
      const data = await apiFetch<{ order: OrderRecord; items: OrderRecord['items'] }>(
        `/api/orders/track/${encodeURIComponent(trackCode.trim())}`
      );
      setTrackedOrder({ ...data.order, items: data.items });
    } catch (err: unknown) {
      setTrackedOrder(null);
      showToast(err instanceof Error ? err.message : 'Order not found.', 'error');
    } finally {
      setTrackingLoading(false);
    }
  };

  const handleCancelOrder = async (order: OrderRecord) => {
    try {
      const res = await apiFetch<{ order: OrderRecord }>(`/api/orders/${order.id}/cancel`, {
        method: 'POST',
        body: JSON.stringify({ email: order.customerEmail }),
      });
      if (confirmedOrder?.id === order.id) setConfirmedOrder(res.order);
      if (trackedOrder?.id === order.id) setTrackedOrder({ ...trackedOrder, status: res.order.status });
      showToast('Order cancelled.');
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : 'Unable to cancel order.', 'error');
    }
  };

  const activeReceipt = confirmedOrder || trackedOrder;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-14">
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-edge-subtle pb-6"
      >
        <div>
          <p className="text-xs font-semibold text-saffron">Checkout &amp; Order Tracking</p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-ink mt-1">
            Your Cart &amp; Delivery
          </h1>
        </div>

        {/* Order Tracking Lookup */}
        <form onSubmit={handleTrackOrder} className="flex items-center gap-2">
          <label htmlFor="order-track-input" className="sr-only">
            Track order by order number
          </label>
          <input
            id="order-track-input"
            type="text"
            value={trackCode}
            onChange={(e) => setTrackCode(e.target.value)}
            placeholder="Track order (e.g. SE-2026-1042)"
            className="px-3.5 py-2 rounded-xl bg-surface border border-edge-strong text-xs font-mono text-ink placeholder:text-ink-faint w-56 focus:outline-none focus:border-saffron shadow-[var(--shadow-card)]"
          />
          <button
            type="submit"
            disabled={trackingLoading}
            className="px-4 py-2 rounded-xl bg-surface border border-edge text-xs font-semibold text-ink hover:border-saffron inline-flex items-center gap-1.5 shadow-[var(--shadow-card)] transition-colors"
          >
            <Search className="w-3.5 h-3.5" />
            Track
          </button>
        </form>
      </motion.div>

      {/* Confirmed / Tracked Order Receipt */}
      <AnimatePresence>
        {activeReceipt && (
          <motion.section
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.3 }}
            className="rounded-2xl bg-surface border border-saffron/45 p-6 sm:p-8 space-y-6 shadow-[var(--shadow-elevated)]"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-7 h-7 text-emerald-text shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs text-saffron font-mono">
                    Order #{activeReceipt.orderNumber}
                  </p>
                  <h2 className="font-display text-2xl font-bold text-ink">
                    Status: {activeReceipt.status}
                  </h2>
                  <p className="text-xs text-ink-secondary mt-1">
                    Confirmation dispatched to {activeReceipt.customerEmail} · Payment:{' '}
                    {activeReceipt.paymentMethod === 'razorpay' ? 'Razorpay' : 'Cash on Delivery'} (
                    {activeReceipt.paymentStatus})
                  </p>
                </div>
              </div>

              {canCustomerCancelOrder(activeReceipt.status) && (
                <button
                  type="button"
                  onClick={() => handleCancelOrder(activeReceipt)}
                  className="px-4 py-2 rounded-lg border border-[#E51B2A]/50 text-xs font-semibold text-danger-text hover:bg-[#E51B2A]/15 self-start transition-colors"
                >
                  Cancel Order
                </button>
              )}
            </div>

            {/* Progress Stepper */}
            {activeReceipt.status !== 'Cancelled' && (
              <div className="grid grid-cols-2 sm:grid-cols-6 gap-2 pt-2">
                {ORDER_STATUS_FLOW.map((step, idx) => {
                  const activeIdx = ORDER_STATUS_FLOW.indexOf(
                    activeReceipt.status as (typeof ORDER_STATUS_FLOW)[number]
                  );
                  const done = idx <= activeIdx;
                  return (
                    <div
                      key={step}
                      className={`p-2.5 rounded-lg border text-xs font-medium text-center transition-colors ${
                        done
                          ? 'bg-[#E51B2A]/15 border-[#E51B2A] text-ink font-semibold'
                          : 'bg-input border-edge-subtle text-ink-faint'
                      }`}
                    >
                      {step}
                    </div>
                  );
                })}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-edge text-sm">
              <span className="text-ink-secondary">
                Delivering to: <strong className="text-ink">{activeReceipt.deliveryAddress.street}, {activeReceipt.deliveryAddress.city}</strong>
              </span>
              <span className="font-mono font-bold text-lg text-ink tabular-nums">
                Total: {formatINR(activeReceipt.totalAmount)}
              </span>
            </div>
          </motion.section>
        )}
      </AnimatePresence>

      {/* Main Cart & Checkout Grid */}
      {cartItems.length === 0 ? (
        <div className="rounded-2xl bg-surface border border-edge-subtle p-12 text-center space-y-4 shadow-[var(--shadow-card)]">
          <Package className="w-10 h-10 text-saffron mx-auto" />
          <h2 className="font-display text-2xl text-ink">Your Shopping Cart is Empty</h2>
          <p className="text-sm text-ink-secondary max-w-md mx-auto">
            Add signature biryanis, curries, wood-fired pasta, or desserts from our menu to place your order.
          </p>
          <button
            type="button"
            onClick={() => navigate('/menu')}
            className="px-6 py-3 rounded-xl bg-gradient-to-r from-[#E51B2A] to-[#B8111E] text-white text-sm font-semibold"
          >
            Explore Menu
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Left: Cart Items & Delivery Form */}
          <div className="lg:col-span-7 space-y-8">
            <div className="rounded-2xl bg-surface border border-edge-subtle p-6 space-y-4 shadow-[var(--shadow-card)]">
              <h2 className="font-display text-xl font-bold text-ink">
                Order Items ({cartItems.reduce((s, i) => s + i.quantity, 0)})
              </h2>
              <div className="divide-y divide-edge-subtle">
                {cartItems.map((item) => (
                  <div key={item.id} className="py-4 first:pt-0 last:pb-0 flex gap-4 items-center">
                    <div className="w-20 h-20 rounded-xl overflow-hidden shrink-0">
                      <ResilientImage src={item.imageUrl} alt={item.name} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="text-sm font-semibold text-ink truncate">{item.name}</h3>
                      {Object.keys(item.selectedCustomization || {}).length > 0 && (
                        <p className="text-xs text-ink-secondary mt-0.5">
                          {Object.values(item.selectedCustomization).join(' · ')}
                        </p>
                      )}
                      <p className="text-xs font-mono text-saffron mt-1 tabular-nums">
                        {formatINR(item.unitPrice)} each
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="inline-flex items-center rounded-lg bg-input border border-edge">
                        <button
                          type="button"
                          onClick={() => updateCartQuantity(item.id, item.quantity - 1)}
                          aria-label={`Decrease ${item.name}`}
                          className="p-1.5 text-ink-secondary hover:text-ink"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="px-2.5 text-xs font-mono text-ink tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateCartQuantity(item.id, item.quantity + 1)}
                          aria-label={`Increase ${item.name}`}
                          className="p-1.5 text-ink-secondary hover:text-ink"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <span className="text-sm font-mono font-semibold text-ink w-20 text-right tabular-nums">
                        {formatINR(item.lineTotal)}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeCartItem(item.id)}
                        aria-label={`Remove ${item.name}`}
                        className="p-1.5 text-ink-faint hover:text-[#E51B2A] transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Delivery & Payment Form */}
            <form id="checkout-form" onSubmit={handlePlaceOrder} className="rounded-2xl bg-surface border border-edge-subtle p-6 space-y-6 shadow-[var(--shadow-card)]">
              <div className="flex items-center gap-2">
                <MapPin className="w-5 h-5 text-saffron" />
                <h2 className="font-display text-xl font-bold text-ink">Delivery Details</h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="co-name" className="block text-xs font-medium text-ink-secondary mb-1">
                    Full Name *
                  </label>
                  <input
                    id="co-name"
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Aarav Mehta"
                    className="w-full px-3.5 py-2.5 rounded-lg bg-input border border-edge-strong text-sm text-ink placeholder:text-ink-faint focus:outline-none focus:border-saffron"
                  />
                </div>
                <div>
                  <label htmlFor="co-phone" className="block text-xs font-medium text-ink-secondary mb-1">
                    Phone Number *
                  </label>
                  <input
                    id="co-phone"
                    type="tel"
                    required
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="+91 98490 11223"
                    className="w-full px-3.5 py-2.5 rounded-lg bg-input border border-edge-strong text-sm text-ink placeholder:text-ink-faint focus:outline-none focus:border-saffron"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="co-email" className="block text-xs font-medium text-ink-secondary mb-1">
                    Email Address (for order confirmation) *
                  </label>
                  <input
                    id="co-email"
                    type="email"
                    required
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full px-3.5 py-2.5 rounded-lg bg-input border border-edge-strong text-sm text-ink placeholder:text-ink-faint focus:outline-none focus:border-saffron"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="co-street" className="block text-xs font-medium text-ink-secondary mb-1">
                    Street Address / Apartment *
                  </label>
                  <input
                    id="co-street"
                    type="text"
                    required
                    value={street}
                    onChange={(e) => setStreet(e.target.value)}
                    placeholder="Flat 402, Lotus Residency, Road No. 12"
                    className="w-full px-3.5 py-2.5 rounded-lg bg-input border border-edge-strong text-sm text-ink placeholder:text-ink-faint focus:outline-none focus:border-saffron"
                  />
                </div>
                <div>
                  <label htmlFor="co-city" className="block text-xs font-medium text-ink-secondary mb-1">
                    City *
                  </label>
                  <input
                    id="co-city"
                    type="text"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg bg-input border border-edge-strong text-sm text-ink focus:outline-none focus:border-saffron"
                  />
                </div>
                <div>
                  <label htmlFor="co-zip" className="block text-xs font-medium text-ink-secondary mb-1">
                    Postal Code *
                  </label>
                  <input
                    id="co-zip"
                    type="text"
                    required
                    value={postalCode}
                    onChange={(e) => setPostalCode(e.target.value)}
                    placeholder="500034"
                    className="w-full px-3.5 py-2.5 rounded-lg bg-input border border-edge-strong text-sm text-ink placeholder:text-ink-faint focus:outline-none focus:border-saffron"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="co-notes" className="block text-xs font-medium text-ink-secondary mb-1">
                    Cooking or Delivery Instructions (optional)
                  </label>
                  <input
                    id="co-notes"
                    type="text"
                    value={specialInstructions}
                    onChange={(e) => setSpecialInstructions(e.target.value)}
                    placeholder="Ring doorbell once, extra mint chutney..."
                    className="w-full px-3.5 py-2.5 rounded-lg bg-input border border-edge-strong text-sm text-ink placeholder:text-ink-faint focus:outline-none focus:border-saffron"
                  />
                </div>
              </div>

              {/* Payment Method */}
              <div className="space-y-3 pt-4 border-t border-edge">
                <h3 className="text-sm font-semibold text-ink">Payment Method</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <motion.button
                    whileTap={{ scale: 0.98 }}
                    type="button"
                    onClick={() => setPaymentMethod('razorpay')}
                    className={`p-4 rounded-xl border text-left flex items-start gap-3 transition-colors ${
                      paymentMethod === 'razorpay'
                        ? 'bg-[#E51B2A]/12 border-[#E51B2A]'
                        : 'bg-input border-edge hover:border-edge-strong'
                    }`}
                  >
                    <CreditCard className="w-5 h-5 text-saffron shrink-0 mt-0.5" />
                    <div>
                      <p className="text-sm font-semibold text-ink">Razorpay Online</p>
                      <p className="text-xs text-ink-secondary">UPI, Cards, Netbanking</p>
                    </div>
                  </motion.button>

                  <motion.button
                    whileTap={{ scale: 0.98 }}
                    type="button"
                    onClick={() => setPaymentMethod('cod')}
                    className={`p-4 rounded-xl border text-left flex items-start gap-3 transition-colors ${
                      paymentMethod === 'cod'
                        ? 'bg-[#E51B2A]/12 border-[#E51B2A]'
                        : 'bg-input border-edge hover:border-edge-strong'
                    }`}
                  >
                    <Truck className="w-5 h-5 text-emerald-text shrink-0 mt-0.5" />
                    <div>
                      <p className="text-sm font-semibold text-ink">Cash on Delivery</p>
                      <p className="text-xs text-ink-secondary">Pay on doorstep arrival</p>
                    </div>
                  </motion.button>
                </div>
              </div>
            </form>
          </div>

          {/* Right: Summary & Coupons */}
          <aside className="lg:col-span-5 rounded-2xl bg-surface border border-edge-subtle p-6 space-y-6 lg:sticky lg:top-24 shadow-[var(--shadow-card)]">
            <h2 className="font-display text-xl font-bold text-ink">Order Summary</h2>

            {/* Coupon Box */}
            <div className="space-y-3">
              <div className="flex gap-2">
                <label htmlFor="coupon-code-input" className="sr-only">
                  Promo coupon code
                </label>
                <div className="relative flex-1">
                  <Tag className="w-4 h-4 text-ink-faint absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    id="coupon-code-input"
                    type="text"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                    placeholder="Coupon code (e.g. WELCOME20)"
                    className="w-full pl-9 pr-3 py-2.5 rounded-lg bg-input border border-edge-strong text-xs font-mono text-ink placeholder:text-ink-faint uppercase focus:outline-none focus:border-saffron"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => handleApplyCoupon()}
                  className="px-4 py-2.5 rounded-lg bg-input border border-edge text-xs font-semibold text-saffron hover:border-saffron transition-colors"
                >
                  Apply
                </button>
              </div>

              {availableCoupons.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {availableCoupons.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => handleApplyCoupon(c.code)}
                      className="text-[11px] font-mono text-ink-secondary hover:text-saffron underline"
                    >
                      Use {c.code}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="space-y-3 pt-4 border-t border-edge text-sm">
              <div className="flex justify-between text-ink-secondary">
                <span>Subtotal</span>
                <span className="font-mono text-ink tabular-nums">{formatINR(totals.subtotal)}</span>
              </div>
              {totals.discountAmount > 0 && (
                <div className="flex justify-between text-emerald-text font-medium">
                  <span>Coupon Discount ({appliedCoupon?.code})</span>
                  <span className="font-mono tabular-nums">-{formatINR(totals.discountAmount)}</span>
                </div>
              )}
              <div className="flex justify-between text-ink-secondary">
                <span>Taxes &amp; GST ({settings?.taxRatePercent ?? 5}%)</span>
                <span className="font-mono text-ink tabular-nums">{formatINR(totals.taxAmount)}</span>
              </div>
              <div className="flex justify-between text-ink-secondary">
                <span>Delivery Fee</span>
                <span className="font-mono text-ink tabular-nums">
                  {totals.deliveryFee === 0 ? 'FREE' : formatINR(totals.deliveryFee)}
                </span>
              </div>
              <div className="flex justify-between pt-3 border-t border-edge text-base font-bold text-ink">
                <span>Grand Total</span>
                <span className="font-mono text-xl tabular-nums">{formatINR(totals.totalAmount)}</span>
              </div>
            </div>

            <motion.button
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.98 }}
              type="submit"
              form="checkout-form"
              disabled={submitting}
              className="w-full py-3.5 px-6 rounded-xl bg-gradient-to-r from-[#E51B2A] to-[#B8111E] text-white text-sm font-semibold hover:brightness-110 transition-all shadow-xl shadow-[#E51B2A]/20 disabled:opacity-60"
            >
              {submitting
                ? 'Processing Order...'
                : paymentMethod === 'razorpay'
                ? `Pay ${formatINR(totals.totalAmount)} via Razorpay`
                : `Place COD Order · ${formatINR(totals.totalAmount)}`}
            </motion.button>
          </aside>
        </div>
      )}

      {/* Razorpay Checkout Simulation / Demo Mode Dialog */}
      <AnimatePresence>
        {rzpDemoModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs"
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="rzp-modal-title"
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="w-full max-w-md rounded-2xl bg-elevated border border-edge p-6 space-y-5 shadow-[var(--shadow-elevated)]"
            >
              <div className="space-y-1">
                <p className="text-xs font-mono text-saffron">
                  {rzpDemoModal.isDemoMode
                    ? 'Razorpay Checkout · Development Demo Mode'
                    : 'Razorpay Secure Checkout'}
                </p>
                <h3 id="rzp-modal-title" className="font-display text-2xl font-bold text-ink">
                  Complete Payment
                </h3>
                <p className="text-xs text-ink-secondary">
                  Order {rzpDemoModal.orderNumber} · Gateway Order {rzpDemoModal.razorpayOrderId}
                </p>
              </div>

              <div className="p-4 rounded-xl bg-surface border border-edge-subtle flex items-center justify-between">
                <span className="text-sm text-ink-secondary">Payable Amount</span>
                <span className="text-xl font-mono font-bold text-ink tabular-nums">
                  {formatINR(rzpDemoModal.amountPaise / 100)}
                </span>
              </div>

              {rzpDemoModal.isDemoMode && (
                <p className="text-xs text-ink-secondary leading-relaxed">
                  Live Razorpay API keys are not configured in environment secrets, so this checkout runs in clearly labeled Demo Mode to test full backend verification and database persistence.
                </p>
              )}

              <div className="flex gap-3">
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => handleVerifyRazorpay(false)}
                  className="flex-1 py-2.5 rounded-xl bg-surface border border-edge text-xs font-semibold text-ink hover:bg-input transition-colors"
                >
                  Simulate Failure
                </button>
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => handleVerifyRazorpay(true)}
                  className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-[#E51B2A] to-[#B8111E] text-xs font-semibold text-white hover:brightness-110 transition-all"
                >
                  {submitting ? 'Verifying...' : 'Confirm Payment'}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
