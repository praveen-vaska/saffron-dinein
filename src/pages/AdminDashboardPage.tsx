import React, { useCallback, useEffect, useState } from 'react';
import { motion } from 'motion/react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  BarChart3,
  CalendarCheck,
  Check,
  CreditCard,
  Edit3,
  Image as ImageIcon,
  Layers,
  Lock,
  MessageSquare,
  Plus,
  Settings,
  ShieldCheck,
  ShoppingBag,
  Tag,
  Trash2,
  Upload,
  Users,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import { ResilientImage } from '../components/ResilientImage';
import { useApp } from '../context/AppContext';
import { apiFetch } from '../lib/api';
import type {
  CouponRecord,
  FoodItem,
  GalleryItem,
  OpeningHour,
  OrderRecord,
  ReservationRecord,
  ReviewItem,
} from '../types/restaurant';

interface AdminStatus {
  isAdmin: boolean;
  requiresFirstRunClaim: boolean;
  hasEnvPasscode: boolean;
}

interface AdminOverview {
  kpis: {
    totalOrders: number;
    totalRevenue: number;
    totalCustomers: number;
    totalReservations: number;
    pendingOrders: number;
  };
  popularDishes: { name: string; orders: number; revenue: number }[];
  orderStats: { status: string; count: number }[];
  dailyRevenue: { day: string; revenue: number; orders: number }[];
  weeklySales: { week: string; sales: number; orders: number }[];
  monthlySales: { month: string; revenue: number }[];
}

interface AdminCustomer {
  id: number;
  email: string;
  name: string;
  phone: string | null;
  roleName: string;
  createdAt: string;
  orderCount: number;
  totalSpent: number;
}

interface AdminPayment {
  id: number;
  orderId: number;
  orderNumber: string;
  customerName: string;
  gateway: string;
  gatewayPaymentId: string | null;
  amount: number;
  status: string;
  mode: string;
  refundStatus: string;
  createdAt: string;
}

type AdminSection =
  | 'overview'
  | 'menu'
  | 'categories'
  | 'orders'
  | 'reservations'
  | 'customers'
  | 'coupons'
  | 'reviews'
  | 'gallery'
  | 'payments'
  | 'settings';

const CHART_TOOLTIP_STYLE: React.CSSProperties = {
  backgroundColor: 'var(--bg-elevated)',
  border: '1px solid var(--border-default)',
  borderRadius: '10px',
  fontSize: '12px',
  color: 'var(--text-primary)',
};

export function AdminDashboardPage() {
  const {
    user,
    setSessionUser,
    signInWithGoogle,
    cuisines,
    categories,
    settings,
    refreshCatalog,
    showToast,
  } = useApp();

  const [adminStatus, setAdminStatus] = useState<AdminStatus | null>(null);
  const [passcodeInput, setPasscodeInput] = useState('');
  const [authSubmitting, setAuthSubmitting] = useState(false);

  const [section, setSection] = useState<AdminSection>('overview');
  const [overview, setOverview] = useState<AdminOverview | null>(null);
  const [menuList, setMenuList] = useState<FoodItem[]>([]);
  const [ordersList, setOrdersList] = useState<OrderRecord[]>([]);
  const [reservationsList, setReservationsList] = useState<ReservationRecord[]>([]);
  const [customersList, setCustomersList] = useState<AdminCustomer[]>([]);
  const [couponsList, setCouponsList] = useState<CouponRecord[]>([]);
  const [reviewsList, setReviewsList] = useState<ReviewItem[]>([]);
  const [galleryList, setGalleryList] = useState<GalleryItem[]>([]);
  const [paymentsList, setPaymentsList] = useState<AdminPayment[]>([]);
  const [menuSearch, setMenuSearch] = useState('');

  // Dish modal/editor state
  const [editingDish, setEditingDish] = useState<FoodItem | null>(null);
  const [showDishForm, setShowDishForm] = useState(false);
  const [dishName, setDishName] = useState('');
  const [dishDesc, setDishDesc] = useState('');
  const [dishPrice, setDishPrice] = useState('395');
  const [dishOriginalPrice, setDishOriginalPrice] = useState('');
  const [dishImageUrl, setDishImageUrl] = useState('/src/assets/images/dish_butter_chicken_naan_1795238538456.jpg');
  const [dishCuisineId, setDishCuisineId] = useState('');
  const [dishCategoryId, setDishCategoryId] = useState('');
  const [dishIsVeg, setDishIsVeg] = useState(true);
  const [dishSpice, setDishSpice] = useState('Medium');
  const [dishIngredients, setDishIngredients] = useState('Fresh herbs, House spices, Clarified butter');
  const [dishPopular, setDishPopular] = useState(false);
  const [dishRecommended, setDishRecommended] = useState(false);
  const [dishOffer, setDishOffer] = useState(false);
  const [dishCombo, setDishCombo] = useState(false);

  // Category form
  const [newCategoryName, setNewCategoryName] = useState('');
  const [newCategoryDesc, setNewCategoryDesc] = useState('');

  // Coupon form
  const [couponCode, setCouponCode] = useState('');
  const [couponDesc, setCouponDesc] = useState('');
  const [couponType, setCouponType] = useState<'percentage' | 'flat'>('percentage');
  const [couponValue, setCouponValue] = useState('15');
  const [couponMin, setCouponMin] = useState('500');

  // Gallery form
  const [galTitle, setGalTitle] = useState('');
  const [galCategory, setGalCategory] = useState('Dishes');
  const [galUrl, setGalUrl] = useState('/src/assets/images/hero_feast_table_1795238539012.jpg');
  const [galCaption, setGalCaption] = useState('');

  // Settings form
  const [setName, setSetName] = useState('');
  const [setTagline, setSetTagline] = useState('');
  const [setAddress, setSetAddress] = useState('');
  const [setPhone, setSetPhone] = useState('');
  const [setEmail, setSetEmail] = useState('');
  const [setWhatsapp, setSetWhatsapp] = useState('');
  const [setDeliveryFee, setSetDeliveryFee] = useState('60');
  const [setFreeThreshold, setSetFreeThreshold] = useState('999');
  const [setTaxRate, setSetTaxRate] = useState('5');
  const [setPromoText, setSetPromoText] = useState('');
  const [setPromoActive, setSetPromoActive] = useState(true);
  const [setHours, setSetHours] = useState<OpeningHour[]>([]);

  const checkAdminStatus = useCallback(async () => {
    try {
      const s = await apiFetch<AdminStatus>('/api/auth/admin-status');
      setAdminStatus(s);
    } catch {
      setAdminStatus({ isAdmin: false, requiresFirstRunClaim: false, hasEnvPasscode: false });
    }
  }, []);

  useEffect(() => {
    checkAdminStatus();
  }, [checkAdminStatus, user]);

  useEffect(() => {
    if (settings) {
      setSetName(settings.restaurantName);
      setSetTagline(settings.tagline);
      setSetAddress(settings.address);
      setSetPhone(settings.phone);
      setSetEmail(settings.email);
      setSetWhatsapp(settings.whatsappNumber);
      setSetDeliveryFee(String(settings.deliveryFee));
      setSetFreeThreshold(String(settings.freeDeliveryThreshold));
      setSetTaxRate(String(settings.taxRatePercent));
      setSetPromoText(settings.promoBannerText);
      setSetPromoActive(settings.promoBannerActive);
      setSetHours(settings.openingHours || []);
    }
  }, [settings]);

  const loadAdminData = useCallback(async () => {
    if (!adminStatus?.isAdmin) return;
    try {
      const [ov, mn, ord, rsv, cus, cpn, rev, gal, pay] = await Promise.all([
        apiFetch<AdminOverview>('/api/admin/overview'),
        apiFetch<FoodItem[]>('/api/menu?includeUnavailable=true'),
        apiFetch<OrderRecord[]>('/api/admin/orders'),
        apiFetch<ReservationRecord[]>('/api/admin/reservations'),
        apiFetch<AdminCustomer[]>('/api/admin/customers'),
        apiFetch<CouponRecord[]>('/api/admin/coupons'),
        apiFetch<ReviewItem[]>('/api/admin/reviews'),
        apiFetch<GalleryItem[]>('/api/gallery'),
        apiFetch<AdminPayment[]>('/api/admin/payments'),
      ]);
      setOverview(ov);
      setMenuList(mn);
      setOrdersList(ord);
      setReservationsList(rsv);
      setCustomersList(cus);
      setCouponsList(cpn);
      setReviewsList(rev);
      setGalleryList(gal);
      setPaymentsList(pay);
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : 'Unable to load admin data.', 'error');
    }
  }, [adminStatus?.isAdmin, showToast]);

  useEffect(() => {
    if (adminStatus?.isAdmin) {
      loadAdminData();
    }
  }, [adminStatus?.isAdmin, loadAdminData]);

  const handlePasscodeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthSubmitting(true);
    try {
      const endpoint = adminStatus?.requiresFirstRunClaim
        ? '/api/auth/admin-claim'
        : '/api/auth/admin-login';
      const data = await apiFetch<{ token: string; user: { id: number; email: string; name: string; phone: string | null; roleName: string } }>(
        endpoint,
        {
          method: 'POST',
          body: JSON.stringify({ passcode: passcodeInput }),
        }
      );
      setSessionUser(data.user, data.token);
      setPasscodeInput('');
      showToast('Administrator access granted.');
      await checkAdminStatus();
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : 'Authentication failed.', 'error');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const openAddDish = () => {
    setEditingDish(null);
    setDishName('');
    setDishDesc('');
    setDishPrice('395');
    setDishOriginalPrice('');
    setDishImageUrl('/src/assets/images/dish_butter_chicken_naan_1795238538456.jpg');
    setDishCuisineId(String(cuisines[0]?.id || 1));
    setDishCategoryId(String(categories[0]?.id || 1));
    setDishIsVeg(true);
    setDishSpice('Medium');
    setDishIngredients('Fresh herbs, House spices, Clarified butter');
    setDishPopular(false);
    setDishRecommended(true);
    setDishOffer(false);
    setDishCombo(false);
    setShowDishForm(true);
  };

  const openEditDish = (item: FoodItem) => {
    setEditingDish(item);
    setDishName(item.name);
    setDishDesc(item.description);
    setDishPrice(String(item.price));
    setDishOriginalPrice(item.originalPrice ? String(item.originalPrice) : '');
    setDishImageUrl(item.imageUrl);
    setDishCuisineId(String(item.cuisineId));
    setDishCategoryId(String(item.categoryId));
    setDishIsVeg(item.isVeg);
    setDishSpice(item.spiceLevel);
    setDishIngredients((item.ingredients || []).join(', '));
    setDishPopular(item.isPopular);
    setDishRecommended(item.isRecommended);
    setDishOffer(item.isSpecialOffer);
    setDishCombo(item.isCombo);
    setShowDishForm(true);
  };

  const handleImageUpload = (
    e: React.ChangeEvent<HTMLInputElement>,
    setter: (val: string) => void
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      showToast('Please select an image smaller than 2 MB.', 'error');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setter(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSaveDish = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      name: dishName,
      description: dishDesc,
      price: Number(dishPrice),
      originalPrice: dishOriginalPrice ? Number(dishOriginalPrice) : null,
      imageUrl: dishImageUrl,
      cuisineId: Number(dishCuisineId),
      categoryId: Number(dishCategoryId),
      isVeg: dishIsVeg,
      spiceLevel: dishSpice,
      ingredients: dishIngredients
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      isPopular: dishPopular,
      isRecommended: dishRecommended,
      isSpecialOffer: dishOffer,
      isCombo: dishCombo,
    };

    try {
      if (editingDish) {
        await apiFetch(`/api/admin/menu/${editingDish.id}`, {
          method: 'PATCH',
          body: JSON.stringify(payload),
        });
        showToast(`${dishName} updated.`);
      } else {
        await apiFetch('/api/admin/menu', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        showToast(`${dishName} added to menu.`);
      }
      setShowDishForm(false);
      await loadAdminData();
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : 'Failed to save dish.', 'error');
    }
  };

  const toggleDishFlag = async (
    item: FoodItem,
    field: 'isAvailable' | 'isPopular' | 'isRecommended'
  ) => {
    try {
      await apiFetch(`/api/admin/menu/${item.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ [field]: !item[field] }),
      });
      setMenuList((prev) =>
        prev.map((m) => (m.id === item.id ? { ...m, [field]: !m[field] } : m))
      );
      showToast(`Updated ${item.name}.`, 'info');
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : 'Update failed.', 'error');
    }
  };

  const deleteDish = async (item: FoodItem) => {
    try {
      await apiFetch(`/api/admin/menu/${item.id}`, { method: 'DELETE' });
      setMenuList((prev) => prev.filter((m) => m.id !== item.id));
      showToast(`${item.name} deleted.`, 'info');
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : 'Unable to delete dish.', 'error');
    }
  };

  const handleOrderStatus = async (orderId: number, status: string) => {
    try {
      await apiFetch(`/api/admin/orders/${orderId}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      setOrdersList((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, status } : o))
      );
      showToast(`Order status updated to ${status}.`);
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : 'Status update failed.', 'error');
    }
  };

  const handleReservationStatus = async (id: number, status: string) => {
    try {
      await apiFetch(`/api/admin/reservations/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      setReservationsList((prev) =>
        prev.map((r) => (r.id === id ? { ...r, status } : r))
      );
      showToast(`Reservation marked ${status}.`);
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : 'Reservation update failed.', 'error');
    }
  };

  const handleCreateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiFetch('/api/admin/categories', {
        method: 'POST',
        body: JSON.stringify({ name: newCategoryName, description: newCategoryDesc }),
      });
      setNewCategoryName('');
      setNewCategoryDesc('');
      await refreshCatalog();
      showToast('Category added.');
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : 'Failed to create category.', 'error');
    }
  };

  const handleDeleteCategory = async (id: number) => {
    try {
      await apiFetch(`/api/admin/categories/${id}`, { method: 'DELETE' });
      await refreshCatalog();
      showToast('Category removed.', 'info');
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : 'Category is in use.', 'error');
    }
  };

  const handleCreateCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiFetch('/api/admin/coupons', {
        method: 'POST',
        body: JSON.stringify({
          code: couponCode,
          description: couponDesc,
          discountType: couponType,
          discountValue: Number(couponValue),
          minOrderAmount: Number(couponMin),
        }),
      });
      setCouponCode('');
      setCouponDesc('');
      await loadAdminData();
      showToast('Promo offer created.');
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : 'Failed to create coupon.', 'error');
    }
  };

  const handleToggleCoupon = async (cpn: CouponRecord) => {
    try {
      await apiFetch(`/api/admin/coupons/${cpn.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ isActive: !cpn.isActive }),
      });
      setCouponsList((prev) =>
        prev.map((c) => (c.id === cpn.id ? { ...c, isActive: !c.isActive } : c))
      );
      showToast(`Coupon ${cpn.code} updated.`, 'info');
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : 'Failed to update coupon.', 'error');
    }
  };

  const handleDeleteCoupon = async (id: number) => {
    try {
      await apiFetch(`/api/admin/coupons/${id}`, { method: 'DELETE' });
      setCouponsList((prev) => prev.filter((c) => c.id !== id));
      showToast('Coupon deleted.', 'info');
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : 'Failed to delete coupon.', 'error');
    }
  };

  const handleReviewModeration = async (id: number, status: 'approved' | 'rejected') => {
    try {
      await apiFetch(`/api/admin/reviews/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      setReviewsList((prev) => prev.map((r) => (r.id === id ? { ...r, status } : r)));
      showToast(`Review ${status}.`);
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : 'Failed to moderate review.', 'error');
    }
  };

  const handleAddGallery = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiFetch('/api/admin/gallery', {
        method: 'POST',
        body: JSON.stringify({
          title: galTitle,
          category: galCategory,
          imageUrl: galUrl,
          caption: galCaption || galTitle,
        }),
      });
      setGalTitle('');
      setGalCaption('');
      await loadAdminData();
      showToast('Gallery photo published.');
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : 'Failed to add photo.', 'error');
    }
  };

  const handleDeleteGallery = async (id: number) => {
    try {
      await apiFetch(`/api/admin/gallery/${id}`, { method: 'DELETE' });
      setGalleryList((prev) => prev.filter((g) => g.id !== id));
      showToast('Photo removed from gallery.', 'info');
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : 'Delete failed.', 'error');
    }
  };

  const handleRefundPayment = async (id: number) => {
    try {
      await apiFetch(`/api/admin/payments/${id}/refund`, {
        method: 'PATCH',
        body: JSON.stringify({ refundStatus: 'processed' }),
      });
      await loadAdminData();
      showToast('Refund marked as processed.');
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : 'Refund failed.', 'error');
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiFetch('/api/admin/settings', {
        method: 'PATCH',
        body: JSON.stringify({
          restaurantName: setName,
          tagline: setTagline,
          address: setAddress,
          phone: setPhone,
          email: setEmail,
          whatsappNumber: setWhatsapp,
          deliveryFee: Number(setDeliveryFee),
          freeDeliveryThreshold: Number(setFreeThreshold),
          taxRatePercent: Number(setTaxRate),
          promoBannerText: setPromoText,
          promoBannerActive: setPromoActive,
          openingHours: setHours,
        }),
      });
      await refreshCatalog();
      showToast('Restaurant settings saved.');
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : 'Failed to save settings.', 'error');
    }
  };

  // ==================== ADMIN AUTH GATE ====================
  if (!adminStatus?.isAdmin) {
    return (
      <div className="max-w-md mx-auto px-4 py-20">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="rounded-2xl bg-surface border border-edge p-6 sm:p-8 space-y-6 shadow-[var(--shadow-elevated)]"
        >
          <div className="text-center space-y-2">
            <div className="w-12 h-12 mx-auto rounded-xl bg-input border border-saffron/45 flex items-center justify-center">
              <ShieldCheck className="w-6 h-6 text-saffron" />
            </div>
            <h1 className="font-display text-2xl font-bold text-ink">
              {adminStatus?.requiresFirstRunClaim
                ? 'Initial Admin Console Setup'
                : 'Restaurant Admin Console'}
            </h1>
            <p className="text-xs text-ink-secondary leading-relaxed">
              {adminStatus?.requiresFirstRunClaim
                ? 'Claim this installation by setting a private administrator passcode (minimum 6 characters), or sign in with the authorized owner Google account.'
                : 'Sign in with the owner Google account or enter your administrator passcode to manage menus, orders, and analytics.'}
            </p>
          </div>

          <button
            type="button"
            onClick={signInWithGoogle}
            className="w-full py-2.5 px-4 rounded-xl bg-white text-[#171717] border border-edge text-sm font-semibold hover:bg-neutral-100 transition-colors shadow-xs"
          >
            Sign In with Owner Google Account
          </button>

          <div className="flex items-center gap-3">
            <div className="h-px flex-1 bg-edge" />
            <span className="text-[11px] text-ink-secondary">OR PASSCODE</span>
            <div className="h-px flex-1 bg-edge" />
          </div>

          <form onSubmit={handlePasscodeSubmit} className="space-y-4">
            <div>
              <label htmlFor="admin-passcode" className="block text-xs font-medium text-ink-secondary mb-1">
                {adminStatus?.requiresFirstRunClaim
                  ? 'Create Administrator Passcode'
                  : 'Administrator Passcode'}
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-ink-secondary absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  id="admin-passcode"
                  type="password"
                  required
                  minLength={6}
                  value={passcodeInput}
                  onChange={(e) => setPasscodeInput(e.target.value)}
                  placeholder="Enter at least 6 characters"
                  className="w-full pl-9 pr-4 py-2.5 rounded-lg bg-input border border-edge-strong text-sm text-ink placeholder:text-ink-faint focus:outline-none focus:border-saffron"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={authSubmitting}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-[#E51B2A] to-[#B8111E] text-white text-sm font-semibold hover:brightness-110 transition-all disabled:opacity-60"
            >
              {authSubmitting
                ? 'Verifying...'
                : adminStatus?.requiresFirstRunClaim
                ? 'Claim & Open Admin Console'
                : 'Unlock Admin Console'}
            </button>
          </form>
        </motion.div>
      </div>
    );
  }

  const navItems: { id: AdminSection; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'overview', label: 'Overview & Analytics', icon: BarChart3 },
    { id: 'menu', label: 'Menu Items', icon: UtensilsCrossed },
    { id: 'categories', label: 'Categories', icon: Layers },
    { id: 'orders', label: 'Orders', icon: ShoppingBag },
    { id: 'reservations', label: 'Reservations', icon: CalendarCheck },
    { id: 'customers', label: 'Customers', icon: Users },
    { id: 'coupons', label: 'Coupons & Offers', icon: Tag },
    { id: 'reviews', label: 'Reviews', icon: MessageSquare },
    { id: 'gallery', label: 'Gallery', icon: ImageIcon },
    { id: 'payments', label: 'Payments', icon: CreditCard },
    { id: 'settings', label: 'Settings & Hours', icon: Settings },
  ];

  const filteredMenu = menuList.filter(
    (m) =>
      !menuSearch.trim() ||
      m.name.toLowerCase().includes(menuSearch.toLowerCase()) ||
      (m.cuisineName || '').toLowerCase().includes(menuSearch.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-col lg:flex-row gap-8">
        {/* Sidebar Navigation */}
        <aside className="lg:w-60 shrink-0">
          <div className="rounded-2xl bg-surface border border-edge-subtle p-3 flex lg:flex-col gap-1 overflow-x-auto shadow-[var(--shadow-card)]">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = section === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSection(item.id)}
                  className={`relative flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-medium whitespace-nowrap transition-colors ${
                    active
                      ? 'text-white'
                      : 'text-ink-secondary hover:text-ink hover:bg-input/70'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="admin-nav-pill"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-xl bg-[#E51B2A]"
                    />
                  )}
                  <Icon className="w-4 h-4 shrink-0 relative z-10" />
                  <span className="relative z-10">{item.label}</span>
                </button>
              );
            })}
          </div>
        </aside>

        {/* Main Workspace */}
        <div className="flex-1 min-w-0 space-y-6">
          {/* SECTION 1: OVERVIEW & ANALYTICS */}
          {section === 'overview' && overview && (
            <div className="space-y-6">
              <div>
                <h1 className="font-display text-2xl sm:text-3xl font-bold text-ink">
                  Operations &amp; Revenue Analytics
                </h1>
                <p className="text-xs text-ink-secondary mt-1">
                  Live metrics powered by your PostgreSQL database.
                </p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-5 gap-4">
                {[
                  { label: 'Total Revenue', val: `₹${overview.kpis.totalRevenue.toLocaleString()}` },
                  { label: 'Total Orders', val: String(overview.kpis.totalOrders) },
                  { label: 'Active Kitchen', val: String(overview.kpis.pendingOrders) },
                  { label: 'Customers', val: String(overview.kpis.totalCustomers) },
                  { label: 'Reservations', val: String(overview.kpis.totalReservations) },
                ].map((kpi, idx) => (
                  <motion.div
                    key={kpi.label}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.25, delay: idx * 0.04 }}
                    className="rounded-2xl bg-surface border border-edge-subtle p-4 space-y-1 shadow-[var(--shadow-card)]"
                  >
                    <p className="text-xs text-ink-secondary">{kpi.label}</p>
                    <p className="font-mono text-2xl font-bold text-ink tabular-nums">{kpi.val}</p>
                  </motion.div>
                ))}
              </div>

              {/* Charts Grid */}
              <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                {/* Daily Revenue */}
                <div className="rounded-2xl bg-surface border border-edge-subtle p-5 space-y-4 shadow-[var(--shadow-card)]">
                  <h2 className="font-semibold text-sm text-ink">Daily Revenue (₹)</h2>
                  <div className="h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={overview.dailyRevenue}>
                        <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" />
                        <XAxis dataKey="day" stroke="var(--text-secondary)" fontSize={11} />
                        <YAxis stroke="var(--text-secondary)" fontSize={11} />
                        <Tooltip contentStyle={CHART_TOOLTIP_STYLE} />
                        <Area
                          type="monotone"
                          dataKey="revenue"
                          stroke="#E51B2A"
                          fill="#E51B2A"
                          fillOpacity={0.2}
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Weekly Sales */}
                <div className="rounded-2xl bg-surface border border-edge-subtle p-5 space-y-4 shadow-[var(--shadow-card)]">
                  <h2 className="font-semibold text-sm text-ink">Weekly Sales Performance</h2>
                  <div className="h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={overview.weeklySales}>
                        <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" />
                        <XAxis dataKey="week" stroke="var(--text-secondary)" fontSize={11} />
                        <YAxis stroke="var(--text-secondary)" fontSize={11} />
                        <Tooltip contentStyle={CHART_TOOLTIP_STYLE} />
                        <Bar dataKey="sales" fill="var(--accent-gold-star)" radius={[6, 6, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Monthly Sales */}
                <div className="rounded-2xl bg-surface border border-edge-subtle p-5 space-y-4 shadow-[var(--shadow-card)]">
                  <h2 className="font-semibold text-sm text-ink">Monthly Revenue Trend</h2>
                  <div className="h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={overview.monthlySales}>
                        <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" />
                        <XAxis dataKey="month" stroke="var(--text-secondary)" fontSize={11} />
                        <YAxis stroke="var(--text-secondary)" fontSize={11} />
                        <Tooltip contentStyle={CHART_TOOLTIP_STYLE} />
                        <Area
                          type="monotone"
                          dataKey="revenue"
                          stroke="var(--accent-gold-star)"
                          fill="var(--accent-gold-star)"
                          fillOpacity={0.2}
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Popular Dishes */}
                <div className="rounded-2xl bg-surface border border-edge-subtle p-5 space-y-4 shadow-[var(--shadow-card)]">
                  <h2 className="font-semibold text-sm text-ink">Top Ordered Dishes</h2>
                  <div className="h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={overview.popularDishes} layout="vertical" margin={{ left: 10 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" />
                        <XAxis type="number" stroke="var(--text-secondary)" fontSize={11} />
                        <YAxis
                          type="category"
                          dataKey="name"
                          stroke="var(--text-secondary)"
                          fontSize={11}
                          width={140}
                          tickFormatter={(v: string) => (v.length > 20 ? `${v.slice(0, 18)}…` : v)}
                        />
                        <Tooltip contentStyle={CHART_TOOLTIP_STYLE} />
                        <Bar dataKey="orders" fill="#E51B2A" radius={[0, 6, 6, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* SECTION 2: MENU ITEMS CRUD */}
          {section === 'menu' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <h1 className="font-display text-2xl font-bold text-ink">
                  Menu Management ({menuList.length})
                </h1>
                <div className="flex items-center gap-3">
                  <input
                    type="search"
                    value={menuSearch}
                    onChange={(e) => setMenuSearch(e.target.value)}
                    placeholder="Filter dishes..."
                    className="px-3.5 py-2 rounded-lg bg-surface border border-edge-strong text-xs text-ink placeholder:text-ink-faint focus:outline-none focus:border-saffron"
                  />
                  <button
                    type="button"
                    onClick={openAddDish}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-gradient-to-r from-[#E51B2A] to-[#B8111E] text-white text-xs font-semibold"
                  >
                    <Plus className="w-4 h-4" />
                    Add Dish
                  </button>
                </div>
              </div>

              {showDishForm && (
                <form
                  onSubmit={handleSaveDish}
                  className="rounded-2xl bg-surface border border-saffron/35 p-6 space-y-4 shadow-[var(--shadow-card)]"
                >
                  <div className="flex items-center justify-between">
                    <h2 className="font-display text-xl font-bold text-ink">
                      {editingDish ? `Edit ${editingDish.name}` : 'Create New Dish'}
                    </h2>
                    <button
                      type="button"
                      onClick={() => setShowDishForm(false)}
                      aria-label="Close dish form"
                      className="text-ink-secondary hover:text-ink"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs text-ink-secondary mb-1">Dish Name *</label>
                      <input
                        type="text"
                        required
                        value={dishName}
                        onChange={(e) => setDishName(e.target.value)}
                        className="w-full px-3.5 py-2 rounded-lg bg-input border border-edge-strong text-sm text-ink"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs text-ink-secondary mb-1">Price (₹) *</label>
                        <input
                          type="number"
                          required
                          min={1}
                          value={dishPrice}
                          onChange={(e) => setDishPrice(e.target.value)}
                          className="w-full px-3.5 py-2 rounded-lg bg-input border border-edge-strong text-sm text-ink"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-ink-secondary mb-1">Original Price</label>
                        <input
                          type="number"
                          min={0}
                          value={dishOriginalPrice}
                          onChange={(e) => setDishOriginalPrice(e.target.value)}
                          placeholder="Optional"
                          className="w-full px-3.5 py-2 rounded-lg bg-input border border-edge-strong text-sm text-ink placeholder:text-ink-faint"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs text-ink-secondary mb-1">Cuisine *</label>
                      <select
                        value={dishCuisineId}
                        onChange={(e) => setDishCuisineId(e.target.value)}
                        className="w-full px-3.5 py-2 rounded-lg bg-input border border-edge-strong text-sm text-ink"
                      >
                        {cuisines.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.name} ({c.regionGroup})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs text-ink-secondary mb-1">Category *</label>
                      <select
                        value={dishCategoryId}
                        onChange={(e) => setDishCategoryId(e.target.value)}
                        className="w-full px-3.5 py-2 rounded-lg bg-input border border-edge-strong text-sm text-ink"
                      >
                        {categories.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs text-ink-secondary mb-1">Dietary Preference</label>
                      <select
                        value={dishIsVeg ? 'veg' : 'non-veg'}
                        onChange={(e) => setDishIsVeg(e.target.value === 'veg')}
                        className="w-full px-3.5 py-2 rounded-lg bg-input border border-edge-strong text-sm text-ink"
                      >
                        <option value="veg">Vegetarian</option>
                        <option value="non-veg">Non-Vegetarian</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs text-ink-secondary mb-1">Spice Level</label>
                      <select
                        value={dishSpice}
                        onChange={(e) => setDishSpice(e.target.value)}
                        className="w-full px-3.5 py-2 rounded-lg bg-input border border-edge-strong text-sm text-ink"
                      >
                        <option value="Mild">Mild</option>
                        <option value="Medium">Medium</option>
                        <option value="Spicy">Spicy</option>
                        <option value="Extra Hot">Extra Hot</option>
                      </select>
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block text-xs text-ink-secondary mb-1">Description *</label>
                      <textarea
                        rows={2}
                        required
                        value={dishDesc}
                        onChange={(e) => setDishDesc(e.target.value)}
                        className="w-full px-3.5 py-2 rounded-lg bg-input border border-edge-strong text-sm text-ink"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block text-xs text-ink-secondary mb-1">
                        Ingredients (comma-separated)
                      </label>
                      <input
                        type="text"
                        value={dishIngredients}
                        onChange={(e) => setDishIngredients(e.target.value)}
                        className="w-full px-3.5 py-2 rounded-lg bg-input border border-edge-strong text-sm text-ink"
                      />
                    </div>

                    <div className="sm:col-span-2 space-y-2">
                      <label className="block text-xs text-ink-secondary">Dish Photo URL or Upload</label>
                      <div className="flex flex-wrap gap-3">
                        <input
                          type="text"
                          value={dishImageUrl}
                          onChange={(e) => setDishImageUrl(e.target.value)}
                          className="flex-1 min-w-[220px] px-3.5 py-2 rounded-lg bg-input border border-edge-strong text-sm text-ink"
                        />
                        <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-input border border-edge text-xs text-ink cursor-pointer hover:border-saffron transition-colors">
                          <Upload className="w-3.5 h-3.5" />
                          Upload Image
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => handleImageUpload(e, setDishImageUrl)}
                          />
                        </label>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-5 text-xs text-ink-secondary">
                    <label className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={dishPopular}
                        onChange={(e) => setDishPopular(e.target.checked)}
                      />
                      Popular Dish
                    </label>
                    <label className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={dishRecommended}
                        onChange={(e) => setDishRecommended(e.target.checked)}
                      />
                      Chef&apos;s Recommended
                    </label>
                    <label className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={dishOffer}
                        onChange={(e) => setDishOffer(e.target.checked)}
                      />
                      Special Offer
                    </label>
                    <label className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={dishCombo}
                        onChange={(e) => setDishCombo(e.target.checked)}
                      />
                      Combo Meal
                    </label>
                  </div>

                  <div className="flex gap-3">
                    <button
                      type="submit"
                      className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#E51B2A] to-[#B8111E] text-white text-xs font-semibold"
                    >
                      {editingDish ? 'Save Dish Changes' : 'Publish Dish'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowDishForm(false)}
                      className="px-4 py-2.5 rounded-xl bg-input border border-edge text-ink-secondary text-xs"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}

              <div className="space-y-3">
                {filteredMenu.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-2xl bg-surface border border-edge-subtle p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-[var(--shadow-card)]"
                  >
                    <div className="flex items-center gap-4 min-w-0">
                      <ResilientImage
                        src={item.imageUrl}
                        alt={item.name}
                        className="w-16 h-16 rounded-xl object-cover shrink-0"
                      />
                      <div className="min-w-0">
                        <p className="font-semibold text-sm text-ink truncate">{item.name}</p>
                        <p className="text-xs text-ink-secondary">
                          {item.cuisineName} • {item.categoryName} •{' '}
                          <span className="font-mono text-saffron font-semibold">₹{item.price}</span>
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => toggleDishFlag(item, 'isAvailable')}
                        className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold border ${
                          item.isAvailable
                            ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-text'
                            : 'bg-input border-edge text-ink-secondary'
                        }`}
                      >
                        {item.isAvailable ? 'Available' : 'Hidden'}
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleDishFlag(item, 'isPopular')}
                        className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold border ${
                          item.isPopular
                            ? 'bg-saffron/15 border-saffron/45 text-saffron'
                            : 'bg-input border-edge text-ink-secondary'
                        }`}
                      >
                        Popular
                      </button>
                      <button
                        type="button"
                        onClick={() => openEditDish(item)}
                        aria-label={`Edit ${item.name}`}
                        className="p-2 rounded-lg bg-input border border-edge text-ink hover:border-saffron transition-colors"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteDish(item)}
                        aria-label={`Delete ${item.name}`}
                        className="p-2 rounded-lg bg-input border border-edge text-ink-secondary hover:text-danger-text transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* SECTION 3: CATEGORIES */}
          {section === 'categories' && (
            <div className="space-y-6">
              <h1 className="font-display text-2xl font-bold text-ink">Food Categories</h1>
              <form
                onSubmit={handleCreateCategory}
                className="rounded-2xl bg-surface border border-edge-subtle p-5 flex flex-wrap gap-3 items-end shadow-[var(--shadow-card)]"
              >
                <div className="flex-1 min-w-[180px]">
                  <label className="block text-xs text-ink-secondary mb-1">Category Name *</label>
                  <input
                    type="text"
                    required
                    value={newCategoryName}
                    onChange={(e) => setNewCategoryName(e.target.value)}
                    placeholder="e.g. Wood-Fired Specials"
                    className="w-full px-3.5 py-2 rounded-lg bg-input border border-edge-strong text-sm text-ink placeholder:text-ink-faint"
                  />
                </div>
                <div className="flex-1 min-w-[200px]">
                  <label className="block text-xs text-ink-secondary mb-1">Description</label>
                  <input
                    type="text"
                    value={newCategoryDesc}
                    onChange={(e) => setNewCategoryDesc(e.target.value)}
                    placeholder="Short category summary"
                    className="w-full px-3.5 py-2 rounded-lg bg-input border border-edge-strong text-sm text-ink placeholder:text-ink-faint"
                  />
                </div>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-lg bg-[#E51B2A] text-white text-xs font-semibold"
                >
                  Add Category
                </button>
              </form>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {categories.map((cat) => (
                  <div
                    key={cat.id}
                    className="rounded-xl bg-surface border border-edge-subtle p-4 flex items-center justify-between shadow-[var(--shadow-card)]"
                  >
                    <div>
                      <p className="text-sm font-semibold text-ink">{cat.name}</p>
                      <p className="text-xs text-ink-secondary">{cat.description}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteCategory(cat.id)}
                      aria-label={`Delete category ${cat.name}`}
                      className="p-1.5 text-ink-secondary hover:text-danger-text transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* SECTION 4: ORDERS */}
          {section === 'orders' && (
            <div className="space-y-4">
              <h1 className="font-display text-2xl font-bold text-ink">
                Customer Orders ({ordersList.length})
              </h1>
              {ordersList.map((ord) => (
                <div
                  key={ord.id}
                  className="rounded-2xl bg-surface border border-edge-subtle p-5 space-y-3 shadow-[var(--shadow-card)]"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="font-mono text-sm font-bold text-saffron">
                        {ord.orderNumber} — {ord.customerName}
                      </p>
                      <p className="text-xs text-ink-secondary">
                        {ord.customerEmail} • {ord.customerPhone} • {ord.paymentMethod.toUpperCase()} (
                        {ord.paymentStatus})
                      </p>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="font-mono text-base font-bold text-ink tabular-nums">
                        ₹{ord.totalAmount}
                      </span>
                      <select
                        aria-label={`Order status for ${ord.orderNumber}`}
                        value={ord.status}
                        onChange={(e) => handleOrderStatus(ord.id, e.target.value)}
                        className="px-3 py-1.5 rounded-lg bg-input border border-edge-strong text-xs font-semibold text-ink"
                      >
                        <option value="Pending">Pending</option>
                        <option value="Confirmed">Confirmed</option>
                        <option value="Preparing">Preparing</option>
                        <option value="Out for Delivery">Out for Delivery</option>
                        <option value="Delivered">Delivered</option>
                        <option value="Cancelled">Cancelled</option>
                      </select>
                    </div>
                  </div>
                  <p className="text-xs text-ink-secondary">
                    Address: {ord.deliveryAddress.street}, {ord.deliveryAddress.city}{' '}
                    {ord.deliveryAddress.postalCode}
                  </p>
                </div>
              ))}
            </div>
          )}

          {/* SECTION 5: RESERVATIONS */}
          {section === 'reservations' && (
            <div className="space-y-4">
              <h1 className="font-display text-2xl font-bold text-ink">
                Table Reservations ({reservationsList.length})
              </h1>
              {reservationsList.map((r) => (
                <div
                  key={r.id}
                  className="rounded-2xl bg-surface border border-edge-subtle p-5 flex flex-wrap items-center justify-between gap-4 shadow-[var(--shadow-card)]"
                >
                  <div className="space-y-1">
                    <p className="font-mono text-sm font-bold text-saffron">
                      {r.bookingCode} • {r.guestName} ({r.partySize} Guests)
                    </p>
                    <p className="text-xs text-ink-secondary">
                      {r.reservationDate} at {r.reservationTime} • Zone: {r.seatingPreference}{' '}
                      {r.tableNumber ? `(Table ${r.tableNumber})` : ''}
                    </p>
                    <p className="text-xs text-ink-secondary">
                      {r.guestEmail} • {r.guestPhone}
                    </p>
                  </div>
                  <select
                    aria-label={`Reservation status for ${r.bookingCode}`}
                    value={r.status}
                    onChange={(e) => handleReservationStatus(r.id, e.target.value)}
                    className="px-3 py-1.5 rounded-lg bg-input border border-edge-strong text-xs font-semibold text-ink"
                  >
                    <option value="Pending">Pending</option>
                    <option value="Confirmed">Confirmed</option>
                    <option value="Seated">Seated</option>
                    <option value="Completed">Completed</option>
                    <option value="Cancelled">Cancelled</option>
                    <option value="Rejected">Rejected</option>
                  </select>
                </div>
              ))}
            </div>
          )}

          {/* SECTION 6: CUSTOMERS */}
          {section === 'customers' && (
            <div className="space-y-4">
              <h1 className="font-display text-2xl font-bold text-ink">
                Customer Directory ({customersList.length})
              </h1>
              <div className="rounded-2xl bg-surface border border-edge-subtle overflow-x-auto shadow-[var(--shadow-card)]">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-edge text-ink-secondary">
                    <tr>
                      <th className="p-4">Name</th>
                      <th className="p-4">Email</th>
                      <th className="p-4">Role</th>
                      <th className="p-4">Orders</th>
                      <th className="p-4">Total Spent</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-edge-subtle">
                    {customersList.map((c) => (
                      <tr key={c.id}>
                        <td className="p-4 font-medium text-ink">{c.name}</td>
                        <td className="p-4 text-ink-secondary">{c.email}</td>
                        <td className="p-4 text-saffron font-medium">{c.roleName}</td>
                        <td className="p-4 font-mono tabular-nums text-ink">{c.orderCount}</td>
                        <td className="p-4 font-mono tabular-nums text-ink">₹{c.totalSpent}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* SECTION 7: COUPONS & OFFERS */}
          {section === 'coupons' && (
            <div className="space-y-6">
              <h1 className="font-display text-2xl font-bold text-ink">Coupons &amp; Offers</h1>
              <form
                onSubmit={handleCreateCoupon}
                className="rounded-2xl bg-surface border border-edge-subtle p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end shadow-[var(--shadow-card)]"
              >
                <div>
                  <label className="block text-xs text-ink-secondary mb-1">Code *</label>
                  <input
                    type="text"
                    required
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value)}
                    placeholder="FESTIVE25"
                    className="w-full px-3 py-2 rounded-lg bg-input border border-edge-strong text-xs text-ink uppercase"
                  />
                </div>
                <div>
                  <label className="block text-xs text-ink-secondary mb-1">Description *</label>
                  <input
                    type="text"
                    required
                    value={couponDesc}
                    onChange={(e) => setCouponDesc(e.target.value)}
                    placeholder="25% off weekend feasts"
                    className="w-full px-3 py-2 rounded-lg bg-input border border-edge-strong text-xs text-ink"
                  />
                </div>
                <div>
                  <label className="block text-xs text-ink-secondary mb-1">Type &amp; Value</label>
                  <div className="flex gap-1.5">
                    <select
                      value={couponType}
                      onChange={(e) => setCouponType(e.target.value as 'percentage' | 'flat')}
                      className="px-2 py-2 rounded-lg bg-input border border-edge-strong text-xs text-ink"
                    >
                      <option value="percentage">%</option>
                      <option value="flat">₹</option>
                    </select>
                    <input
                      type="number"
                      required
                      min={1}
                      value={couponValue}
                      onChange={(e) => setCouponValue(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg bg-input border border-edge-strong text-xs text-ink"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs text-ink-secondary mb-1">Min Order (₹)</label>
                  <input
                    type="number"
                    value={couponMin}
                    onChange={(e) => setCouponMin(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-input border border-edge-strong text-xs text-ink"
                  />
                </div>
                <button
                  type="submit"
                  className="py-2.5 px-4 rounded-lg bg-[#E51B2A] text-white text-xs font-semibold"
                >
                  Create Offer
                </button>
              </form>

              <div className="space-y-3">
                {couponsList.map((cpn) => (
                  <div
                    key={cpn.id}
                    className="rounded-xl bg-surface border border-edge-subtle p-4 flex items-center justify-between gap-4 shadow-[var(--shadow-card)]"
                  >
                    <div>
                      <p className="font-mono text-sm font-bold text-saffron">{cpn.code}</p>
                      <p className="text-xs text-ink-secondary">{cpn.description}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleToggleCoupon(cpn)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                          cpn.isActive
                            ? 'bg-emerald-500/15 text-emerald-text'
                            : 'bg-input border border-edge text-ink-secondary'
                        }`}
                      >
                        {cpn.isActive ? 'Active' : 'Paused'}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteCoupon(cpn.id)}
                        aria-label={`Delete coupon ${cpn.code}`}
                        className="p-1.5 text-ink-secondary hover:text-danger-text transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* SECTION 8: REVIEWS MODERATION */}
          {section === 'reviews' && (
            <div className="space-y-4">
              <h1 className="font-display text-2xl font-bold text-ink">Customer Reviews</h1>
              {reviewsList.map((rev) => (
                <div
                  key={rev.id}
                  className="rounded-2xl bg-surface border border-edge-subtle p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-[var(--shadow-card)]"
                >
                  <div className="space-y-1">
                    <p className="text-sm font-semibold text-ink">
                      {rev.authorName} • <span className="text-saffron">{rev.rating}/5 ★</span>
                    </p>
                    <p className="text-xs text-ink-secondary">&ldquo;{rev.comment}&rdquo;</p>
                    <p className="text-[11px] text-ink-muted">Status: {rev.status}</p>
                  </div>
                  <div className="flex gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleReviewModeration(rev.id, 'approved')}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-500/15 text-emerald-text text-xs font-semibold"
                    >
                      <Check className="w-3.5 h-3.5" />
                      Approve
                    </button>
                    <button
                      type="button"
                      onClick={() => handleReviewModeration(rev.id, 'rejected')}
                      className="px-3 py-1.5 rounded-lg bg-input border border-edge text-danger-text text-xs font-semibold"
                    >
                      Hide
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* SECTION 9: GALLERY */}
          {section === 'gallery' && (
            <div className="space-y-6">
              <h1 className="font-display text-2xl font-bold text-ink">Restaurant Gallery</h1>
              <form
                onSubmit={handleAddGallery}
                className="rounded-2xl bg-surface border border-edge-subtle p-5 grid grid-cols-1 sm:grid-cols-2 gap-4 shadow-[var(--shadow-card)]"
              >
                <input
                  type="text"
                  required
                  value={galTitle}
                  onChange={(e) => setGalTitle(e.target.value)}
                  placeholder="Photo Title *"
                  className="px-3.5 py-2 rounded-lg bg-input border border-edge-strong text-xs text-ink placeholder:text-ink-faint"
                />
                <select
                  value={galCategory}
                  onChange={(e) => setGalCategory(e.target.value)}
                  className="px-3.5 py-2 rounded-lg bg-input border border-edge-strong text-xs text-ink"
                >
                  <option value="Dishes">Dishes</option>
                  <option value="Dining Room">Dining Room</option>
                  <option value="Chefs">Chefs</option>
                  <option value="Events">Events</option>
                </select>
                <div className="sm:col-span-2 flex flex-wrap gap-3">
                  <input
                    type="text"
                    required
                    value={galUrl}
                    onChange={(e) => setGalUrl(e.target.value)}
                    placeholder="Image URL *"
                    className="flex-1 min-w-[200px] px-3.5 py-2 rounded-lg bg-input border border-edge-strong text-xs text-ink placeholder:text-ink-faint"
                  />
                  <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-input border border-edge text-xs text-ink cursor-pointer hover:border-saffron transition-colors">
                    <Upload className="w-3.5 h-3.5" />
                    Upload Photo
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => handleImageUpload(e, setGalUrl)}
                    />
                  </label>
                </div>
                <input
                  type="text"
                  value={galCaption}
                  onChange={(e) => setGalCaption(e.target.value)}
                  placeholder="Caption"
                  className="px-3.5 py-2 rounded-lg bg-input border border-edge-strong text-xs text-ink placeholder:text-ink-faint"
                />
                <button
                  type="submit"
                  className="py-2.5 px-5 rounded-lg bg-[#E51B2A] text-white text-xs font-semibold"
                >
                  Add to Gallery
                </button>
              </form>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {galleryList.map((g) => (
                  <div
                    key={g.id}
                    className="rounded-xl overflow-hidden bg-surface border border-edge-subtle shadow-[var(--shadow-card)]"
                  >
                    <ResilientImage
                      src={g.imageUrl}
                      alt={g.title}
                      className="w-full h-40 object-cover"
                    />
                    <div className="p-3 flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-ink truncate">{g.title}</p>
                        <p className="text-[11px] text-ink-secondary">{g.category}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeleteGallery(g.id)}
                        aria-label={`Delete photo ${g.title}`}
                        className="p-1.5 text-ink-secondary hover:text-danger-text transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* SECTION 10: PAYMENTS & REFUNDS */}
          {section === 'payments' && (
            <div className="space-y-4">
              <h1 className="font-display text-2xl font-bold text-ink">Payments &amp; Refunds</h1>
              <div className="rounded-2xl bg-surface border border-edge-subtle overflow-x-auto shadow-[var(--shadow-card)]">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-edge text-ink-secondary">
                    <tr>
                      <th className="p-4">Order</th>
                      <th className="p-4">Customer</th>
                      <th className="p-4">Gateway</th>
                      <th className="p-4">Amount</th>
                      <th className="p-4">Status</th>
                      <th className="p-4">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-edge-subtle">
                    {paymentsList.map((p) => (
                      <tr key={p.id}>
                        <td className="p-4 font-mono text-saffron font-medium">{p.orderNumber}</td>
                        <td className="p-4 text-ink">{p.customerName}</td>
                        <td className="p-4 text-ink-secondary">
                          {p.gateway.toUpperCase()} ({p.mode})
                        </td>
                        <td className="p-4 font-mono tabular-nums text-ink">₹{p.amount}</td>
                        <td className="p-4 text-ink-secondary">{p.status}</td>
                        <td className="p-4">
                          {p.status === 'captured' && p.refundStatus === 'none' ? (
                            <button
                              type="button"
                              onClick={() => handleRefundPayment(p.id)}
                              className="px-3 py-1 rounded bg-input border border-edge text-xs text-ink hover:border-saffron transition-colors"
                            >
                              Mark Refunded
                            </button>
                          ) : (
                            <span className="text-ink-secondary">{p.refundStatus}</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* SECTION 11: SETTINGS & HOURS */}
          {section === 'settings' && (
            <form onSubmit={handleSaveSettings} className="space-y-6">
              <h1 className="font-display text-2xl font-bold text-ink">
                Restaurant Settings &amp; Opening Hours
              </h1>

              <div className="rounded-2xl bg-surface border border-edge-subtle p-6 grid grid-cols-1 sm:grid-cols-2 gap-4 shadow-[var(--shadow-card)]">
                <div>
                  <label className="block text-xs text-ink-secondary mb-1">Restaurant Name</label>
                  <input
                    type="text"
                    value={setName}
                    onChange={(e) => setSetName(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-lg bg-input border border-edge-strong text-sm text-ink"
                  />
                </div>
                <div>
                  <label className="block text-xs text-ink-secondary mb-1">Tagline</label>
                  <input
                    type="text"
                    value={setTagline}
                    onChange={(e) => setSetTagline(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-lg bg-input border border-edge-strong text-sm text-ink"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs text-ink-secondary mb-1">Address</label>
                  <input
                    type="text"
                    value={setAddress}
                    onChange={(e) => setSetAddress(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-lg bg-input border border-edge-strong text-sm text-ink"
                  />
                </div>
                <div>
                  <label className="block text-xs text-ink-secondary mb-1">Phone</label>
                  <input
                    type="text"
                    value={setPhone}
                    onChange={(e) => setSetPhone(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-lg bg-input border border-edge-strong text-sm text-ink"
                  />
                </div>
                <div>
                  <label className="block text-xs text-ink-secondary mb-1">Email</label>
                  <input
                    type="email"
                    value={setEmail}
                    onChange={(e) => setSetEmail(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-lg bg-input border border-edge-strong text-sm text-ink"
                  />
                </div>
                <div>
                  <label className="block text-xs text-ink-secondary mb-1">Delivery Fee (₹)</label>
                  <input
                    type="number"
                    value={setDeliveryFee}
                    onChange={(e) => setSetDeliveryFee(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-lg bg-input border border-edge-strong text-sm text-ink"
                  />
                </div>
                <div>
                  <label className="block text-xs text-ink-secondary mb-1">
                    Free Delivery Threshold (₹)
                  </label>
                  <input
                    type="number"
                    value={setFreeThreshold}
                    onChange={(e) => setSetFreeThreshold(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-lg bg-input border border-edge-strong text-sm text-ink"
                  />
                </div>
                <div>
                  <label className="block text-xs text-ink-secondary mb-1">GST / Tax Rate (%)</label>
                  <input
                    type="number"
                    value={setTaxRate}
                    onChange={(e) => setSetTaxRate(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-lg bg-input border border-edge-strong text-sm text-ink"
                  />
                </div>
                <div>
                  <label className="block text-xs text-ink-secondary mb-1">WhatsApp Number</label>
                  <input
                    type="text"
                    value={setWhatsapp}
                    onChange={(e) => setSetWhatsapp(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-lg bg-input border border-edge-strong text-sm text-ink"
                  />
                </div>
                <div className="sm:col-span-2 space-y-2">
                  <label className="flex items-center gap-2 text-xs text-ink-secondary">
                    <input
                      type="checkbox"
                      checked={setPromoActive}
                      onChange={(e) => setSetPromoActive(e.target.checked)}
                    />
                    Display Promotional Banner Above Navigation
                  </label>
                  <input
                    type="text"
                    value={setPromoText}
                    onChange={(e) => setSetPromoText(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-lg bg-input border border-edge-strong text-sm text-ink"
                  />
                </div>
              </div>

              <div className="rounded-2xl bg-surface border border-edge-subtle p-6 space-y-3 shadow-[var(--shadow-card)]">
                <h2 className="font-semibold text-sm text-ink">Weekly Opening Hours</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {setHours.map((oh, idx) => (
                    <div
                      key={oh.day}
                      className="flex items-center justify-between gap-2 p-2.5 rounded-lg bg-input border border-edge-subtle"
                    >
                      <span className="text-xs font-medium text-ink w-24">{oh.day}</span>
                      <input
                        type="text"
                        value={oh.open}
                        onChange={(e) => {
                          const next = [...setHours];
                          next[idx] = { ...oh, open: e.target.value };
                          setSetHours(next);
                        }}
                        className="w-20 px-2 py-1 rounded bg-surface border border-edge text-xs font-mono text-ink"
                      />
                      <span className="text-xs text-ink-secondary">to</span>
                      <input
                        type="text"
                        value={oh.close}
                        onChange={(e) => {
                          const next = [...setHours];
                          next[idx] = { ...oh, close: e.target.value };
                          setSetHours(next);
                        }}
                        className="w-20 px-2 py-1 rounded bg-surface border border-edge text-xs font-mono text-ink"
                      />
                    </div>
                  ))}
                </div>
              </div>

              <button
                type="submit"
                className="px-6 py-3 rounded-xl bg-gradient-to-r from-[#E51B2A] to-[#B8111E] text-white text-sm font-semibold shadow-lg shadow-[#E51B2A]/20"
              >
                Save All Settings
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
