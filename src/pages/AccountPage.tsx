import React, { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  CalendarCheck,
  Heart,
  LogOut,
  MapPin,
  Package,
  Plus,
  ShieldCheck,
  Trash2,
  User,
} from 'lucide-react';
import { FoodCard } from '../components/FoodCard';
import { useApp } from '../context/AppContext';
import { apiFetch } from '../lib/api';
import type { FoodItem, OrderRecord, ReservationRecord } from '../types/restaurant';

interface SavedAddress {
  id: number;
  label: string;
  recipientName: string;
  phone: string;
  street: string;
  city: string;
  state: string;
  postalCode: string;
  isDefault: boolean;
}

type AccountTab = 'orders' | 'reservations' | 'addresses' | 'favorites';

export function AccountPage() {
  const {
    user,
    navigate,
    logout,
    setIsAuthModalOpen,
    signInWithGoogle,
    favoriteIds,
    showToast,
  } = useApp();

  const [activeTab, setActiveTab] = useState<AccountTab>('orders');
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [reservations, setReservations] = useState<ReservationRecord[]>([]);
  const [addresses, setAddresses] = useState<SavedAddress[]>([]);
  const [allMenu, setAllMenu] = useState<FoodItem[]>([]);
  const [loading, setLoading] = useState(false);

  // Add address form state
  const [showAddrForm, setShowAddrForm] = useState(false);
  const [addrLabel, setAddrLabel] = useState('Home');
  const [addrStreet, setAddrStreet] = useState('');
  const [addrCity, setAddrCity] = useState('Hyderabad');
  const [addrState, setAddrState] = useState('Telangana');
  const [addrPostal, setAddrPostal] = useState('');
  const [addrPhone, setAddrPhone] = useState('');
  const [addrDefault, setAddrDefault] = useState(true);
  const [savingAddr, setSavingAddr] = useState(false);

  const loadAccountData = useCallback(async () => {
    if (!user || user.id === 0) return;
    setLoading(true);
    try {
      const [ord, resv, addr, menu] = await Promise.all([
        apiFetch<OrderRecord[]>('/api/orders/my'),
        apiFetch<ReservationRecord[]>('/api/reservations/my'),
        apiFetch<SavedAddress[]>('/api/addresses'),
        apiFetch<FoodItem[]>('/api/menu'),
      ]);
      setOrders(ord);
      setReservations(resv);
      setAddresses(addr);
      setAllMenu(menu);
    } catch {
      // handled silently if guest/admin token
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    loadAccountData();
  }, [loadAccountData]);

  const handleCancelOrder = async (orderId: number) => {
    try {
      await apiFetch(`/api/orders/${orderId}/cancel`, { method: 'POST', body: JSON.stringify({}) });
      showToast('Order has been cancelled.');
      loadAccountData();
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : 'Unable to cancel order.', 'error');
    }
  };

  const handleAddAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingAddr(true);
    try {
      await apiFetch('/api/addresses', {
        method: 'POST',
        body: JSON.stringify({
          label: addrLabel,
          recipientName: user?.name || 'Customer',
          phone: addrPhone || user?.phone || '',
          street: addrStreet,
          city: addrCity,
          state: addrState,
          postalCode: addrPostal,
          isDefault: addrDefault,
        }),
      });
      setShowAddrForm(false);
      setAddrStreet('');
      setAddrPostal('');
      showToast('Delivery address saved.');
      loadAccountData();
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : 'Failed to save address.', 'error');
    } finally {
      setSavingAddr(false);
    }
  };

  const handleDeleteAddress = async (id: number) => {
    try {
      await apiFetch(`/api/addresses/${id}`, { method: 'DELETE' });
      setAddresses((prev) => prev.filter((a) => a.id !== id));
      showToast('Address removed.', 'info');
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : 'Failed to remove address.', 'error');
    }
  };

  if (!user) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="max-w-xl mx-auto px-4 py-20 text-center space-y-6"
      >
        <div className="w-16 h-16 mx-auto rounded-2xl bg-surface border border-edge flex items-center justify-center shadow-[var(--shadow-card)]">
          <User className="w-8 h-8 text-saffron" />
        </div>
        <div className="space-y-2">
          <h1 className="font-display text-3xl font-bold text-ink">Your Dining Account</h1>
          <p className="text-sm text-ink-secondary">
            Sign in to view past orders, manage saved delivery addresses, track table reservations,
            and access your favorite dishes.
          </p>
        </div>
        <div className="flex flex-col sm:flex-row justify-center gap-3">
          <button
            type="button"
            onClick={() => setIsAuthModalOpen(true)}
            className="px-6 py-3 rounded-xl bg-gradient-to-r from-[#E51B2A] to-[#B8111E] text-white text-sm font-semibold hover:brightness-110 transition-all shadow-lg shadow-[#E51B2A]/20"
          >
            Sign In / Create Account
          </button>
          <button
            type="button"
            onClick={signInWithGoogle}
            className="px-6 py-3 rounded-xl bg-surface border border-edge text-ink text-sm font-semibold hover:border-saffron/60 transition-colors shadow-[var(--shadow-card)]"
          >
            Continue with Google
          </button>
        </div>
      </motion.div>
    );
  }

  const favoriteDishes = allMenu.filter((item) => favoriteIds.includes(item.id));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      {/* Profile Header */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="rounded-2xl bg-surface border border-edge-subtle p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-[var(--shadow-card)]"
      >
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-input border border-saffron/45 flex items-center justify-center text-saffron font-display text-2xl font-bold shrink-0">
            {user.name.charAt(0).toUpperCase()}
          </div>
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="font-display text-2xl font-bold text-ink">{user.name}</h1>
              {user.roleName === 'admin' && (
                <span className="px-2 py-0.5 rounded bg-saffron/15 text-saffron text-xs font-semibold">
                  Administrator
                </span>
              )}
            </div>
            <p className="text-sm text-ink-secondary">{user.email}</p>
            {user.phone && <p className="text-xs text-ink-secondary font-mono mt-0.5">{user.phone}</p>}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {user.roleName === 'admin' && (
            <button
              type="button"
              onClick={() => navigate('/admin')}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#F5B942] text-[#171717] text-xs font-semibold hover:brightness-105 transition-all"
            >
              <ShieldCheck className="w-4 h-4" />
              Open Admin Dashboard
            </button>
          )}
          <button
            type="button"
            onClick={logout}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-input border border-edge text-xs font-semibold text-ink-secondary hover:text-ink hover:border-edge-strong transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>
      </motion.div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-edge pb-3" role="tablist">
        {(
          [
            { id: 'orders', label: `Orders (${orders.length})`, icon: Package },
            { id: 'reservations', label: `Reservations (${reservations.length})`, icon: CalendarCheck },
            { id: 'addresses', label: `Addresses (${addresses.length})`, icon: MapPin },
            { id: 'favorites', label: `Favorites (${favoriteDishes.length})`, icon: Heart },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTab(tab.id)}
              className={`relative inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-colors ${
                active ? 'text-white' : 'bg-surface border border-edge-subtle text-ink-secondary hover:text-ink'
              }`}
            >
              {active && (
                <motion.span
                  layoutId="account-tab-pill"
                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  className="absolute inset-0 rounded-lg bg-[#E51B2A]"
                />
              )}
              <Icon className="w-4 h-4 relative z-10" />
              <span className="relative z-10">{tab.label}</span>
            </button>
          );
        })}
      </div>

      {loading && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[1, 2].map((n) => (
            <div key={n} className="h-36 rounded-2xl bg-surface border border-edge-subtle animate-pulse" />
          ))}
        </div>
      )}

      {/* Orders Tab */}
      <AnimatePresence mode="wait">
        {!loading && activeTab === 'orders' && (
          <motion.div
            key="orders"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2 }}
            className="space-y-4"
          >
            {orders.length === 0 ? (
              <div className="rounded-2xl bg-surface border border-edge-subtle p-10 text-center space-y-3 shadow-[var(--shadow-card)]">
                <p className="text-base font-medium text-ink">No orders placed yet</p>
                <p className="text-xs text-ink-secondary">
                  Explore our 17 cuisines and place your first delivery order.
                </p>
                <button
                  type="button"
                  onClick={() => navigate('/menu')}
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#E51B2A] to-[#B8111E] text-white text-xs font-semibold"
                >
                  Explore Menu
                </button>
              </div>
            ) : (
              orders.map((ord) => {
                const canCancel = ord.status === 'Pending' || ord.status === 'Confirmed';
                return (
                  <div
                    key={ord.id}
                    className="rounded-2xl bg-surface border border-edge-subtle p-6 space-y-4 shadow-[var(--shadow-card)]"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-edge-subtle pb-3">
                      <div>
                        <p className="font-mono text-sm font-bold text-saffron">{ord.orderNumber}</p>
                        <p className="text-xs text-ink-secondary">
                          {new Date(ord.createdAt).toLocaleString()} • {ord.paymentMethod.toUpperCase()} (
                          {ord.paymentStatus})
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="px-3 py-1 rounded-lg bg-input border border-edge text-xs font-semibold text-ink">
                          {ord.status}
                        </span>
                        <span className="font-mono text-base font-bold text-ink tabular-nums">
                          ₹{ord.totalAmount}
                        </span>
                      </div>
                    </div>

                    {ord.items && ord.items.length > 0 && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                        {ord.items.map((it) => (
                          <div
                            key={it.id}
                            className="flex items-center justify-between px-3 py-2 rounded-lg bg-input border border-edge-subtle"
                          >
                            <span className="text-ink truncate">
                              {it.quantity}× {it.foodName}
                            </span>
                            <span className="font-mono text-ink-secondary tabular-nums">
                              ₹{it.totalPrice}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-1 text-xs text-ink-secondary">
                      <span>
                        Deliver to: {ord.deliveryAddress.street}, {ord.deliveryAddress.city}
                      </span>
                      {canCancel && (
                        <button
                          type="button"
                          onClick={() => handleCancelOrder(ord.id)}
                          className="px-3 py-1.5 rounded-lg border border-red-500/40 text-danger-text hover:bg-red-500/10 font-medium"
                        >
                          Cancel Order
                        </button>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </motion.div>
        )}

        {/* Reservations Tab */}
        {!loading && activeTab === 'reservations' && (
          <motion.div
            key="reservations"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2 }}
            className="space-y-4"
          >
            {reservations.length === 0 ? (
              <div className="rounded-2xl bg-surface border border-edge-subtle p-10 text-center space-y-3 shadow-[var(--shadow-card)]">
                <p className="text-base font-medium text-ink">No table reservations found</p>
                <button
                  type="button"
                  onClick={() => navigate('/reservations')}
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#E51B2A] to-[#B8111E] text-white text-xs font-semibold"
                >
                  Book a Table
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {reservations.map((resv) => (
                  <div
                    key={resv.id}
                    className="rounded-2xl bg-surface border border-edge-subtle p-5 space-y-3 shadow-[var(--shadow-card)]"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-sm font-bold text-saffron">
                        {resv.bookingCode}
                      </span>
                      <span className="px-2.5 py-1 rounded bg-input border border-edge-subtle text-xs font-semibold text-ink">
                        {resv.status}
                      </span>
                    </div>
                    <div className="text-sm text-ink font-medium tabular-nums">
                      {resv.reservationDate} at {resv.reservationTime} • {resv.partySize} Guests
                    </div>
                    <p className="text-xs text-ink-secondary">Seating: {resv.seatingPreference}</p>
                    {resv.specialRequests && (
                      <p className="text-xs text-ink-secondary italic">Note: {resv.specialRequests}</p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        )}

        {/* Addresses Tab */}
        {!loading && activeTab === 'addresses' && (
          <motion.div
            key="addresses"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2 }}
            className="space-y-5"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-semibold text-ink">Saved Delivery Addresses</h2>
              <button
                type="button"
                onClick={() => setShowAddrForm((v) => !v)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#E51B2A] text-white text-xs font-semibold"
              >
                <Plus className="w-4 h-4" />
                Add Address
              </button>
            </div>

            <AnimatePresence>
              {showAddrForm && (
                <motion.form
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  onSubmit={handleAddAddress}
                  className="rounded-2xl bg-surface border border-edge p-6 space-y-4 overflow-hidden shadow-[var(--shadow-card)]"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs text-ink-secondary mb-1">Label (e.g. Home, Work)</label>
                      <input
                        type="text"
                        required
                        value={addrLabel}
                        onChange={(e) => setAddrLabel(e.target.value)}
                        className="w-full px-3.5 py-2 rounded-lg bg-input border border-edge-strong text-sm text-ink"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-ink-secondary mb-1">Contact Phone</label>
                      <input
                        type="tel"
                        value={addrPhone}
                        onChange={(e) => setAddrPhone(e.target.value)}
                        placeholder="+91 98765 43210"
                        className="w-full px-3.5 py-2 rounded-lg bg-input border border-edge-strong text-sm text-ink placeholder:text-ink-faint"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-xs text-ink-secondary mb-1">Street Address *</label>
                      <input
                        type="text"
                        required
                        value={addrStreet}
                        onChange={(e) => setAddrStreet(e.target.value)}
                        className="w-full px-3.5 py-2 rounded-lg bg-input border border-edge-strong text-sm text-ink"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-ink-secondary mb-1">City *</label>
                      <input
                        type="text"
                        required
                        value={addrCity}
                        onChange={(e) => setAddrCity(e.target.value)}
                        className="w-full px-3.5 py-2 rounded-lg bg-input border border-edge-strong text-sm text-ink"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-ink-secondary mb-1">Postal Code *</label>
                      <input
                        type="text"
                        required
                        value={addrPostal}
                        onChange={(e) => setAddrPostal(e.target.value)}
                        className="w-full px-3.5 py-2 rounded-lg bg-input border border-edge-strong text-sm text-ink"
                      />
                    </div>
                  </div>
                  <label className="flex items-center gap-2 text-xs text-ink-secondary">
                    <input
                      type="checkbox"
                      checked={addrDefault}
                      onChange={(e) => setAddrDefault(e.target.checked)}
                    />
                    Set as default delivery address
                  </label>
                  <div className="flex gap-3">
                    <button
                      type="submit"
                      disabled={savingAddr}
                      className="px-5 py-2 rounded-lg bg-[#E51B2A] text-white text-xs font-semibold"
                    >
                      {savingAddr ? 'Saving...' : 'Save Address'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowAddrForm(false)}
                      className="px-4 py-2 rounded-lg bg-input border border-edge text-ink-secondary text-xs"
                    >
                      Cancel
                    </button>
                  </div>
                </motion.form>
              )}
            </AnimatePresence>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {addresses.map((a) => (
                <div
                  key={a.id}
                  className="rounded-2xl bg-surface border border-edge-subtle p-5 flex items-start justify-between gap-4 shadow-[var(--shadow-card)]"
                >
                  <div className="space-y-1 text-xs">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-ink">{a.label}</span>
                      {a.isDefault && (
                        <span className="px-2 py-0.5 rounded bg-saffron/15 text-saffron text-[10px] font-semibold">
                          Default
                        </span>
                      )}
                    </div>
                    <p className="text-ink-secondary">{a.street}</p>
                    <p className="text-ink-secondary">
                      {a.city}, {a.state} {a.postalCode}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteAddress(a.id)}
                    aria-label={`Delete ${a.label} address`}
                    className="p-2 rounded-lg text-ink-secondary hover:text-danger-text hover:bg-input transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {/* Favorites Tab */}
        {!loading && activeTab === 'favorites' && (
          <motion.div
            key="favorites"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2 }}
          >
            {favoriteDishes.length === 0 ? (
              <div className="rounded-2xl bg-surface border border-edge-subtle p-10 text-center space-y-3 shadow-[var(--shadow-card)]">
                <p className="text-base font-medium text-ink">No favorite dishes saved yet</p>
                <p className="text-xs text-ink-secondary">
                  Tap the heart icon on any dish in our menu to save it here.
                </p>
                <button
                  type="button"
                  onClick={() => navigate('/menu')}
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#E51B2A] to-[#B8111E] text-white text-xs font-semibold"
                >
                  Browse Menu
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {favoriteDishes.map((dish, idx) => (
                  <FoodCard key={dish.id} item={dish} index={idx} />
                ))}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
