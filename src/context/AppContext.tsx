import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import { flushSync } from 'react-dom';
import { onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth';
import { apiFetch, setAuthToken } from '../lib/api';
import { auth, googleAuthProvider } from '../lib/firebase';
import type {
  CartItem,
  Cuisine,
  FoodCategory,
  RestaurantSettings,
  UserProfile,
} from '../types/restaurant';

export interface ToastNotice {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info';
}

export type ColorSchemePreference = 'light' | 'dark' | 'system';
export type ResolvedTheme = 'light' | 'dark';

const COLOR_SCHEME_STORAGE_KEY = 'color-scheme';

function readStoredScheme(): ColorSchemePreference {
  try {
    const raw = localStorage.getItem(COLOR_SCHEME_STORAGE_KEY);
    if (raw === 'light' || raw === 'dark') return raw;
  } catch {
    // ignore storage access failure
  }
  return 'system';
}

function getSystemPrefersDark(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-color-scheme: dark)').matches;
}

function syncColorSchemeMeta(pref: ColorSchemePreference) {
  const meta = document.querySelector('meta[name="color-scheme"]');
  if (meta) {
    meta.setAttribute('content', pref === 'system' ? 'light dark' : pref);
  }
}

interface AppContextValue {
  currentPath: string;
  navigate: (path: string) => void;
  themePreference: ColorSchemePreference;
  resolvedTheme: ResolvedTheme;
  toggleTheme: (origin?: { x: number; y: number }) => void;
  user: UserProfile | null;
  authLoading: boolean;
  setSessionUser: (user: UserProfile | null, token?: string | null) => void;
  signInWithGoogle: () => Promise<UserProfile | null>;
  logout: () => Promise<void>;
  cartItems: CartItem[];
  cartCount: number;
  cartSubtotal: number;
  cartBounceKey: number;
  refreshCart: () => Promise<void>;
  addToCart: (
    foodItemId: number,
    quantity?: number,
    selectedCustomization?: Record<string, string>,
    openDrawer?: boolean
  ) => Promise<void>;
  updateCartQuantity: (cartItemId: number, quantity: number) => Promise<void>;
  removeCartItem: (cartItemId: number) => Promise<void>;
  clearCart: () => Promise<void>;
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  isAuthModalOpen: boolean;
  setIsAuthModalOpen: (open: boolean) => void;
  settings: RestaurantSettings | null;
  cuisines: Cuisine[];
  categories: FoodCategory[];
  favoriteIds: number[];
  toggleFavorite: (foodItemId: number) => Promise<void>;
  refreshCatalog: () => Promise<void>;
  toasts: ToastNotice[];
  showToast: (message: string, type?: 'success' | 'error' | 'info') => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [themePreference, setThemePreference] = useState<ColorSchemePreference>(readStoredScheme);
  const [systemPrefersDark, setSystemPrefersDark] = useState<boolean>(getSystemPrefersDark);
  const resolvedTheme: ResolvedTheme =
    themePreference === 'system' ? (systemPrefersDark ? 'dark' : 'light') : themePreference;

  useEffect(() => {
    syncColorSchemeMeta(themePreference);
  }, [themePreference]);

  useEffect(() => {
    if (!window.matchMedia) return;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = (e: MediaQueryListEvent) => setSystemPrefersDark(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === COLOR_SCHEME_STORAGE_KEY) {
        setThemePreference(readStoredScheme());
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const toggleTheme = useCallback(
    (origin?: { x: number; y: number }) => {
      const systemScheme: ResolvedTheme = systemPrefersDark ? 'dark' : 'light';
      const target: ResolvedTheme = resolvedTheme === 'dark' ? 'light' : 'dark';
      const nextPref: ColorSchemePreference = target === systemScheme ? 'system' : target;

      const apply = () => {
        try {
          if (nextPref === 'system') {
            localStorage.removeItem(COLOR_SCHEME_STORAGE_KEY);
          } else {
            localStorage.setItem(COLOR_SCHEME_STORAGE_KEY, nextPref);
          }
        } catch {
          // ignore storage failure while still updating current document
        }
        syncColorSchemeMeta(nextPref);
        setThemePreference(nextPref);
      };

      const prefersReducedMotion =
        window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
      const docWithTransition = document as Document & {
        startViewTransition?: (cb: () => void) => { finished: Promise<void> };
      };

      if (!docWithTransition.startViewTransition || prefersReducedMotion) {
        apply();
        return;
      }

      const x = origin?.x ?? window.innerWidth / 2;
      const y = origin?.y ?? 32;
      const radius = Math.hypot(
        Math.max(x, window.innerWidth - x),
        Math.max(y, window.innerHeight - y)
      );
      const root = document.documentElement;
      root.style.setProperty('--theme-tx', `${x}px`);
      root.style.setProperty('--theme-ty', `${y}px`);
      root.style.setProperty('--theme-tr', `${radius}px`);
      root.classList.add('theme-transitioning');

      const transition = docWithTransition.startViewTransition(() => {
        flushSync(apply);
      });
      transition.finished.finally(() => {
        root.classList.remove('theme-transitioning');
      });
    },
    [resolvedTheme, systemPrefersDark]
  );

  const [currentPath, setCurrentPath] = useState<string>(() => {
    return window.location.pathname + window.location.search || '/';
  });
  const [user, setUser] = useState<UserProfile | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [cartBounceKey, setCartBounceKey] = useState(0);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [settings, setSettings] = useState<RestaurantSettings | null>(null);
  const [cuisines, setCuisines] = useState<Cuisine[]>([]);
  const [categories, setCategories] = useState<FoodCategory[]>([]);
  const [favoriteIds, setFavoriteIds] = useState<number[]>([]);
  const [toasts, setToasts] = useState<ToastNotice[]>([]);

  const showToast = useCallback(
    (message: string, type: 'success' | 'error' | 'info' = 'success') => {
      const id = `${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-2), { id, message, type }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3600);
    },
    []
  );

  const navigate = useCallback((path: string) => {
    const normalized = path.startsWith('/') ? path : `/${path}`;
    if (window.location.pathname + window.location.search !== normalized) {
      window.history.pushState({}, '', normalized);
    }
    setCurrentPath(normalized);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  useEffect(() => {
    const onPopState = () => {
      setCurrentPath(window.location.pathname + window.location.search || '/');
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const refreshCart = useCallback(async () => {
    try {
      const res = await apiFetch<{ items: CartItem[] }>('/api/cart');
      setCartItems(res.items || []);
    } catch {
      // silent fallback
    }
  }, []);

  const refreshFavorites = useCallback(async (signedInUser: UserProfile | null) => {
    if (!signedInUser || signedInUser.id === 0) {
      setFavoriteIds([]);
      return;
    }
    try {
      const ids = await apiFetch<number[]>('/api/favorites');
      setFavoriteIds(ids);
    } catch {
      setFavoriteIds([]);
    }
  }, []);

  const refreshCatalog = useCallback(async () => {
    try {
      const [s, c, cat] = await Promise.all([
        apiFetch<RestaurantSettings>('/api/settings'),
        apiFetch<Cuisine[]>('/api/cuisines'),
        apiFetch<FoodCategory[]>('/api/categories'),
      ]);
      setSettings(s);
      setCuisines(c);
      setCategories(cat);
    } catch (err) {
      console.error('Failed to load catalog:', err);
    }
  }, []);

  useEffect(() => {
    refreshCatalog();
    refreshCart();
  }, [refreshCatalog, refreshCart]);

  // Listen to Firebase Auth state changes (if user signed in via Google)
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      if (fbUser) {
        try {
          const idToken = await fbUser.getIdToken();
          setAuthToken(idToken);
          const data = await apiFetch<{ user: UserProfile }>('/api/auth/firebase', {
            method: 'POST',
            body: JSON.stringify({ idToken }),
          });
          setUser(data.user);
          await refreshFavorites(data.user);
          await refreshCart();
        } catch {
          // ignore if token sync fails
        }
      }
      setAuthLoading(false);
    });
    return () => unsub();
  }, [refreshCart, refreshFavorites]);

  const setSessionUser = useCallback(
    (nextUser: UserProfile | null, token?: string | null) => {
      if (token !== undefined) {
        setAuthToken(token);
      }
      setUser(nextUser);
      refreshFavorites(nextUser);
      refreshCart();
    },
    [refreshCart, refreshFavorites]
  );

  const signInWithGoogle = useCallback(async (): Promise<UserProfile | null> => {
    try {
      const cred = await signInWithPopup(auth, googleAuthProvider);
      const idToken = await cred.user.getIdToken();
      setAuthToken(idToken);
      const data = await apiFetch<{ user: UserProfile }>('/api/auth/firebase', {
        method: 'POST',
        body: JSON.stringify({ idToken }),
      });
      setUser(data.user);
      await refreshFavorites(data.user);
      await refreshCart();
      showToast(`Welcome back, ${data.user.name}`);
      return data.user;
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Google sign-in was cancelled.';
      showToast(msg, 'error');
      return null;
    }
  }, [refreshCart, refreshFavorites, showToast]);

  const logout = useCallback(async () => {
    try {
      await signOut(auth);
    } catch {
      // ignore firebase signout if local token
    }
    setAuthToken(null);
    setUser(null);
    setFavoriteIds([]);
    showToast('You have been signed out.');
  }, [showToast]);

  const addToCart = useCallback(
    async (
      foodItemId: number,
      quantity = 1,
      selectedCustomization: Record<string, string> = {},
      openDrawer = false
    ) => {
      try {
        await apiFetch('/api/cart', {
          method: 'POST',
          body: JSON.stringify({ foodItemId, quantity, selectedCustomization }),
        });
        await refreshCart();
        setCartBounceKey((k) => k + 1);
        showToast('Added to your order.');
        if (openDrawer) setIsCartOpen(true);
      } catch (err: unknown) {
        showToast(err instanceof Error ? err.message : 'Failed to add item.', 'error');
      }
    },
    [refreshCart, showToast]
  );

  const updateCartQuantity = useCallback(
    async (cartItemId: number, quantity: number) => {
      try {
        await apiFetch(`/api/cart/${cartItemId}`, {
          method: 'PATCH',
          body: JSON.stringify({ quantity }),
        });
        await refreshCart();
      } catch (err: unknown) {
        showToast(err instanceof Error ? err.message : 'Failed to update quantity.', 'error');
      }
    },
    [refreshCart, showToast]
  );

  const removeCartItem = useCallback(
    async (cartItemId: number) => {
      try {
        await apiFetch(`/api/cart/${cartItemId}`, { method: 'DELETE' });
        await refreshCart();
        showToast('Item removed from cart.', 'info');
      } catch (err: unknown) {
        showToast(err instanceof Error ? err.message : 'Failed to remove item.', 'error');
      }
    },
    [refreshCart, showToast]
  );

  const clearCart = useCallback(async () => {
    try {
      await apiFetch('/api/cart', { method: 'DELETE' });
      setCartItems([]);
    } catch {
      // ignore
    }
  }, []);

  const toggleFavorite = useCallback(
    async (foodItemId: number) => {
      if (!user || user.id === 0) {
        setIsAuthModalOpen(true);
        showToast('Sign in to save your favorite dishes.', 'info');
        return;
      }
      try {
        const res = await apiFetch<{ favorited: boolean }>('/api/favorites/toggle', {
          method: 'POST',
          body: JSON.stringify({ foodItemId }),
        });
        setFavoriteIds((prev) =>
          res.favorited
            ? [...new Set([...prev, foodItemId])]
            : prev.filter((id) => id !== foodItemId)
        );
        showToast(res.favorited ? 'Saved to favorites.' : 'Removed from favorites.', 'info');
      } catch (err: unknown) {
        showToast(err instanceof Error ? err.message : 'Unable to update favorites.', 'error');
      }
    },
    [showToast, user]
  );

  const cartCount = cartItems.reduce((sum, i) => sum + i.quantity, 0);
  const cartSubtotal = cartItems.reduce((sum, i) => sum + i.lineTotal, 0);

  return (
    <AppContext.Provider
      value={{
        currentPath,
        navigate,
        themePreference,
        resolvedTheme,
        toggleTheme,
        user,
        authLoading,
        setSessionUser,
        signInWithGoogle,
        logout,
        cartItems,
        cartCount,
        cartSubtotal,
        cartBounceKey,
        refreshCart,
        addToCart,
        updateCartQuantity,
        removeCartItem,
        clearCart,
        isCartOpen,
        setIsCartOpen,
        isAuthModalOpen,
        setIsAuthModalOpen,
        settings,
        cuisines,
        categories,
        favoriteIds,
        toggleFavorite,
        refreshCatalog,
        toasts,
        showToast,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
