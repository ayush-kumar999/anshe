import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  FilterCategory,
  MallDepartmentFilter,
  MAX_PRICE,
  MIN_PRICE,
  Product,
  ProductColourName,
  ProductFit,
  ProductMaterial,
  PRODUCTS,
  ProductSize,
} from '../data/products';
import {
  AudioEngineStatus,
  PlaySoundOptions,
  SoundEffectType,
  useSound,
} from '../hooks/useSound';
import {
  HapticPatternType,
  isHapticsApiSupported,
  useHaptics,
} from '../hooks/useHaptics';

export type ActivePage = 'home' | 'shop' | 'product' | 'wishlist';

export type SortOption =
  | 'featured'
  | 'rating-desc'
  | 'newest'
  | 'price-asc'
  | 'price-desc'
  | 'name-asc';

export interface ShopFilterState {
  department: MallDepartmentFilter;
  categories: FilterCategory[];
  sizes: Exclude<ProductSize, 'One Size'>[];
  colours: ProductColourName[];
  fits: ProductFit[];
  materials: ProductMaterial[];
  availability: ('in-stock' | 'out-of-stock')[];
  priceRange: [number, number];
  sortBy: SortOption;
}

export interface CartItem {
  lineId: string;
  productId: string;
  size: ProductSize;
  colour: ProductColourName;
  quantity: number;
}

export interface StorePreferences {
  soundEnabled: boolean;
  soundVolume: number;
  hapticsEnabled: boolean;
}

export interface FlightRect {
  left: number;
  top: number;
  width: number;
  height: number;
}

export interface BagFlightState {
  id: number;
  imageSrc: string;
  productName: string;
  fromRect: FlightRect;
  toRect: FlightRect;
}

export interface ProductSpotlightOrigin {
  rect: FlightRect;
  imageSrc?: string;
}

export interface ProductSpotlightState {
  id: number;
  mode: 'quickview' | 'detail';
  productId: string;
  productName: string;
  category: string;
  imageSrc: string;
  origin?: ProductSpotlightOrigin;
}

export interface ProductReverseCloseState {
  id: number;
  returnPage: ActivePage;
  returnScrollY: number;
}

export const INITIAL_FILTERS: ShopFilterState = {
  department: 'All',
  categories: [],
  sizes: [],
  colours: [],
  fits: [],
  materials: [],
  availability: [],
  priceRange: [MIN_PRICE, MAX_PRICE],
  sortBy: 'featured',
};

const STORAGE_KEYS = {
  cart: 'anshe_cart_v1',
  wishlist: 'anshe_wishlist_v1',
  prefs: 'anshe_prefs_v2',
} as const;

function safeReadStorage<T>(
  key: string,
  fallback: T,
  validator: (val: unknown) => val is T,
): T {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return fallback;
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed: unknown = JSON.parse(raw);
    return validator(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}

function safeWriteStorage(key: string, value: unknown): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or private-mode restrictions
  }
}

function isCartArray(val: unknown): val is CartItem[] {
  if (!Array.isArray(val)) return false;
  return val.every(
    (item) =>
      item &&
      typeof item === 'object' &&
      typeof (item as CartItem).lineId === 'string' &&
      typeof (item as CartItem).productId === 'string' &&
      typeof (item as CartItem).size === 'string' &&
      typeof (item as CartItem).colour === 'string' &&
      typeof (item as CartItem).quantity === 'number' &&
      (item as CartItem).quantity > 0,
  );
}

function isStringArray(val: unknown): val is string[] {
  return Array.isArray(val) && val.every((x) => typeof x === 'string');
}

function isPreferences(val: unknown): val is StorePreferences {
  if (!val || typeof val !== 'object') return false;
  const p = val as StorePreferences;
  return (
    typeof p.soundEnabled === 'boolean' &&
    typeof p.soundVolume === 'number' &&
    p.soundVolume >= 0 &&
    p.soundVolume <= 1 &&
    typeof p.hapticsEnabled === 'boolean'
  );
}

const inrFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

export function formatINR(amount: number): string {
  return inrFormatter.format(amount);
}

interface StoreContextValue {
  products: Product[];
  activePage: ActivePage;
  selectedProductId: string | null;
  navigateTo: (
    page: ActivePage,
    options?: {
      productId?: string;
      scrollToId?: string;
      presetDepartment?: MallDepartmentFilter;
      presetCategory?: FilterCategory;
      resetFilters?: boolean;
      origin?: ProductSpotlightOrigin;
      skipSpotlight?: boolean;
    },
  ) => void;
  closeProductDetail: () => void;
  filters: ShopFilterState;
  setFilters: React.Dispatch<React.SetStateAction<ShopFilterState>>;
  clearAllFilters: () => void;
  cart: CartItem[];
  cartCount: number;
  cartSubtotal: number;
  addToCart: (
    productId: string,
    size: ProductSize,
    colour: ProductColourName,
    quantity?: number,
    openDrawer?: boolean,
    flightOrigin?: { rect: FlightRect; imageSrc?: string },
  ) => void;
  removeFromCart: (lineId: string) => void;
  updateCartQuantity: (lineId: string, quantity: number) => void;
  updateCartVariant: (
    lineId: string,
    size: ProductSize,
    colour: ProductColourName,
  ) => void;
  clearCart: () => void;
  wishlist: string[];
  wishlistCount: number;
  isWishlisted: (productId: string) => boolean;
  toggleWishlist: (productId: string) => void;
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  isSearchOpen: boolean;
  setIsSearchOpen: (open: boolean) => void;
  quickViewProductId: string | null;
  openQuickView: (productId: string, origin?: ProductSpotlightOrigin) => void;
  closeQuickView: (silent?: boolean) => void;
  spotlightTransition: ProductSpotlightState | null;
  spotlightUnfoldKey: number;
  revealSpotlightTarget: () => void;
  completeSpotlightTransition: () => void;
  reverseCloseTransition: ProductReverseCloseState | null;
  swapReverseClosePage: () => void;
  completeReverseClose: () => void;
  preferences: StorePreferences;
  toggleSound: () => void;
  setSoundVolume: (volume: number) => void;
  toggleHaptics: () => void;
  hapticsSupported: boolean;
  audioStatus: AudioEngineStatus;
  unlockAudio: () => void;
  sensoryPulseCount: number;
  playSound: (effect: SoundEffectType, options?: PlaySoundOptions) => void;
  triggerHaptic: (pattern: HapticPatternType) => void;
  toastMessage: string | null;
  showToast: (msg: string) => void;
  registerBagButton: (el: HTMLElement | null) => void;
  activeFlight: BagFlightState | null;
  completeBagFlight: () => void;
  bagPulse: boolean;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [activePage, setActivePage] = useState<ActivePage>('home');
  const [selectedProductId, setSelectedProductId] = useState<string | null>(
    null,
  );
  const [filters, setFilters] = useState<ShopFilterState>(INITIAL_FILTERS);

  const [cart, setCart] = useState<CartItem[]>(() =>
    safeReadStorage(STORAGE_KEYS.cart, [], isCartArray),
  );
  const [wishlist, setWishlist] = useState<string[]>(() =>
    safeReadStorage(STORAGE_KEYS.wishlist, [], isStringArray),
  );
  const [preferences, setPreferences] = useState<StorePreferences>(() =>
    safeReadStorage(
      STORAGE_KEYS.prefs,
      {
        soundEnabled: true,
        soundVolume: 0.72,
        hapticsEnabled: isHapticsApiSupported(),
      },
      isPreferences,
    ),
  );

  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [quickViewProductId, setQuickViewProductId] = useState<string | null>(
    null,
  );
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [activeFlight, setActiveFlight] = useState<BagFlightState | null>(null);
  const [bagPulse, setBagPulse] = useState(false);
  const [spotlightTransition, setSpotlightTransition] =
    useState<ProductSpotlightState | null>(null);
  const [spotlightUnfoldKey, setSpotlightUnfoldKey] = useState(0);
  const [reverseCloseTransition, setReverseCloseTransition] =
    useState<ProductReverseCloseState | null>(null);

  const bagButtonRef = useRef<HTMLElement | null>(null);
  const flightCounterRef = useRef(0);
  const spotlightCounterRef = useRef(0);
  const returnTargetRef = useRef<{ page: ActivePage; scrollY: number }>({
    page: 'shop',
    scrollY: 0,
  });
  const openTimerRef = useRef<number | null>(null);
  const pulseTimerRef = useRef<number | null>(null);

  const registerBagButton = useCallback((el: HTMLElement | null) => {
    bagButtonRef.current = el;
  }, []);

  const triggerBagPulse = useCallback(() => {
    if (pulseTimerRef.current) window.clearTimeout(pulseTimerRef.current);
    setBagPulse(true);
    pulseTimerRef.current = window.setTimeout(() => {
      setBagPulse(false);
    }, 420);
  }, []);

  const completeBagFlight = useCallback(() => {
    setActiveFlight(null);
    triggerBagPulse();
  }, [triggerBagPulse]);

  useEffect(() => {
    return () => {
      if (openTimerRef.current) window.clearTimeout(openTimerRef.current);
      if (pulseTimerRef.current) window.clearTimeout(pulseTimerRef.current);
    };
  }, []);

  const [sensoryPulseCount, setSensoryPulseCount] = useState(0);
  const lastVisualPulseRef = useRef(0);

  const {
    play: rawPlaySound,
    unlockAudio,
    status: audioStatus,
  } = useSound(preferences.soundEnabled, preferences.soundVolume);
  const { trigger: rawTriggerHaptic, isSupported: hapticsSupported } =
    useHaptics(preferences.hapticsEnabled);

  const bumpSensoryVisual = useCallback(() => {
    const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
    if (now - lastVisualPulseRef.current < 160) return;
    lastVisualPulseRef.current = now;
    setSensoryPulseCount((c) => c + 1);
  }, []);

  const playSound = useCallback(
    (effect: SoundEffectType, options?: PlaySoundOptions) => {
      const played = rawPlaySound(effect, options);
      if (played) {
        bumpSensoryVisual();
      }
    },
    [bumpSensoryVisual, rawPlaySound],
  );

  const triggerHaptic = useCallback(
    (pattern: HapticPatternType) => {
      const fired = rawTriggerHaptic(pattern);
      if (fired) {
        bumpSensoryVisual();
      }
    },
    [bumpSensoryVisual, rawTriggerHaptic],
  );

  useEffect(() => {
    safeWriteStorage(STORAGE_KEYS.cart, cart);
  }, [cart]);

  useEffect(() => {
    safeWriteStorage(STORAGE_KEYS.wishlist, wishlist);
  }, [wishlist]);

  useEffect(() => {
    safeWriteStorage(STORAGE_KEYS.prefs, preferences);
  }, [preferences]);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 2600);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  const navigateTo = useCallback(
    (
      page: ActivePage,
      options?: {
        productId?: string;
        scrollToId?: string;
        presetDepartment?: MallDepartmentFilter;
        presetCategory?: FilterCategory;
        resetFilters?: boolean;
        origin?: ProductSpotlightOrigin;
        skipSpotlight?: boolean;
      },
    ) => {
      if (page === 'product' && options?.productId && !options?.skipSpotlight) {
        const targetProduct = PRODUCTS.find((p) => p.id === options.productId);
        if (targetProduct) {
          if (spotlightTransition || reverseCloseTransition) return;

          if (activePage !== 'product') {
            returnTargetRef.current = {
              page: activePage,
              scrollY: typeof window !== 'undefined' ? window.scrollY : 0,
            };
          }

          setIsSearchOpen(false);
          setIsCartOpen(false);
          setQuickViewProductId(null);

          playSound('spotlightReveal');
          triggerHaptic('spotlight');

          const prefersReducedMotion =
            typeof window !== 'undefined' &&
            window.matchMedia('(prefers-reduced-motion: reduce)').matches;

          if (prefersReducedMotion) {
            setSelectedProductId(targetProduct.id);
            setActivePage('product');
            window.scrollTo({ top: 0 });
            return;
          }

          spotlightCounterRef.current += 1;
          setSpotlightTransition({
            id: spotlightCounterRef.current,
            mode: 'detail',
            productId: targetProduct.id,
            productName: targetProduct.name,
            category: targetProduct.category,
            imageSrc: options.origin?.imageSrc ?? targetProduct.primaryImage,
            origin: options.origin,
          });
          return;
        }
      }

      playSound('navSelect');
      triggerHaptic('light');

      if (options?.resetFilters) {
        setFilters(INITIAL_FILTERS);
      }
      if (options?.presetDepartment || options?.presetCategory) {
        setFilters({
          ...INITIAL_FILTERS,
          department: options.presetDepartment ?? 'All',
          categories: options.presetCategory ? [options.presetCategory] : [],
        });
      }
      if (page === 'product' && options?.productId) {
        if (activePage !== 'product') {
          returnTargetRef.current = {
            page: activePage,
            scrollY: typeof window !== 'undefined' ? window.scrollY : 0,
          };
        }
        setSelectedProductId(options.productId);
      }

      setActivePage(page);
      setIsSearchOpen(false);
      setQuickViewProductId(null);

      if (options?.scrollToId) {
        window.setTimeout(() => {
          const el = document.getElementById(options.scrollToId!);
          if (el) {
            el.scrollIntoView({ behavior: 'smooth', block: 'start' });
          } else {
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }
        }, 60);
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    },
    [
      activePage,
      playSound,
      reverseCloseTransition,
      spotlightTransition,
      triggerHaptic,
    ],
  );

  const closeProductDetail = useCallback(() => {
    if (spotlightTransition || reverseCloseTransition) return;
    playSound('spotlightClose');
    triggerHaptic('light');

    const { page, scrollY } = returnTargetRef.current;
    const targetPage = page === 'product' ? 'shop' : page;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      setActivePage(targetPage);
      window.requestAnimationFrame(() => {
        window.scrollTo({ top: scrollY });
      });
      return;
    }

    spotlightCounterRef.current += 1;
    setReverseCloseTransition({
      id: spotlightCounterRef.current,
      returnPage: targetPage,
      returnScrollY: scrollY,
    });
  }, [playSound, reverseCloseTransition, spotlightTransition, triggerHaptic]);

  const clearAllFilters = useCallback(() => {
    playSound('dialSelect', { step: 0 });
    triggerHaptic('selection');
    setFilters(INITIAL_FILTERS);
  }, [playSound, triggerHaptic]);

  const addToCart = useCallback(
    (
      productId: string,
      size: ProductSize,
      colour: ProductColourName,
      quantity = 1,
      openDrawer = true,
      flightOrigin?: { rect: FlightRect; imageSrc?: string },
    ) => {
      const product = PRODUCTS.find((p) => p.id === productId);
      if (!product || !product.inStock) return;

      const lineId = `${productId}__${size}__${colour}`;
      setCart((prev) => {
        const existing = prev.find((item) => item.lineId === lineId);
        if (existing) {
          return prev.map((item) =>
            item.lineId === lineId
              ? { ...item, quantity: Math.min(10, item.quantity + quantity) }
              : item,
          );
        }
        return [
          ...prev,
          { lineId, productId, size, colour, quantity: Math.max(1, quantity) },
        ];
      });

      playSound('addToBag');
      triggerHaptic('confirm');
      showToast(`Added ${product.name} (${size}) to bag`);

      const prefersReducedMotion =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const bagRect = bagButtonRef.current?.getBoundingClientRect();

      if (
        !prefersReducedMotion &&
        flightOrigin &&
        bagRect &&
        bagRect.width > 0 &&
        flightOrigin.rect.width > 0
      ) {
        const resolvedImage =
          flightOrigin.imageSrc ??
          product.colourImages?.[colour]?.src ??
          product.primaryImage;
        flightCounterRef.current += 1;
        setActiveFlight({
          id: flightCounterRef.current,
          imageSrc: resolvedImage,
          productName: product.name,
          fromRect: flightOrigin.rect,
          toRect: {
            left: bagRect.left,
            top: bagRect.top,
            width: bagRect.width,
            height: bagRect.height,
          },
        });
        if (openDrawer) {
          if (openTimerRef.current) window.clearTimeout(openTimerRef.current);
          openTimerRef.current = window.setTimeout(() => {
            setIsCartOpen(true);
          }, 560);
        }
      } else {
        triggerBagPulse();
        if (openDrawer) {
          setIsCartOpen(true);
        }
      }
    },
    [playSound, showToast, triggerBagPulse, triggerHaptic],
  );

  const removeFromCart = useCallback(
    (lineId: string) => {
      playSound('cartRemove');
      triggerHaptic('light');
      setCart((prev) => prev.filter((item) => item.lineId !== lineId));
    },
    [playSound, triggerHaptic],
  );

  const updateCartQuantity = useCallback(
    (lineId: string, quantity: number) => {
      const current = cart.find((item) => item.lineId === lineId);
      const direction =
        current && quantity < current.quantity ? 'down' : 'up';
      if (quantity <= 0) {
        playSound('cartRemove');
        triggerHaptic('light');
        setCart((prev) => prev.filter((item) => item.lineId !== lineId));
        return;
      }
      playSound('quantityStep', { direction });
      triggerHaptic('selection');
      setCart((prev) =>
        prev.map((item) =>
          item.lineId === lineId
            ? { ...item, quantity: Math.min(10, quantity) }
            : item,
        ),
      );
    },
    [cart, playSound, triggerHaptic],
  );

  const updateCartVariant = useCallback(
    (lineId: string, size: ProductSize, colour: ProductColourName) => {
      playSound('dialSelect', { step: 2 });
      triggerHaptic('selection');
      setCart((prev) => {
        const current = prev.find((item) => item.lineId === lineId);
        if (!current) return prev;
        const nextLineId = `${current.productId}__${size}__${colour}`;
        if (nextLineId === lineId) return prev;

        const duplicate = prev.find((item) => item.lineId === nextLineId);
        if (duplicate) {
          return prev
            .filter((item) => item.lineId !== lineId)
            .map((item) =>
              item.lineId === nextLineId
                ? {
                    ...item,
                    quantity: Math.min(10, item.quantity + current.quantity),
                  }
                : item,
            );
        }

        return prev.map((item) =>
          item.lineId === lineId
            ? { ...item, lineId: nextLineId, size, colour }
            : item,
        );
      });
    },
    [playSound, triggerHaptic],
  );

  const clearCart = useCallback(() => {
    playSound('glassClick');
    setCart([]);
  }, [playSound]);

  const toggleWishlist = useCallback(
    (productId: string) => {
      const product = PRODUCTS.find((p) => p.id === productId);
      const exists = wishlist.includes(productId);
      if (exists) {
        playSound('wishlistRemove');
        triggerHaptic('light');
        if (product) showToast(`Removed ${product.name} from wishlist`);
        setWishlist((prev) => prev.filter((id) => id !== productId));
        return;
      }
      playSound('wishlistSave');
      triggerHaptic('confirm');
      if (product) showToast(`Saved ${product.name} to wishlist`);
      setWishlist((prev) => [productId, ...prev]);
    },
    [playSound, showToast, triggerHaptic, wishlist],
  );

  const isWishlisted = useCallback(
    (productId: string) => wishlist.includes(productId),
    [wishlist],
  );

  const openQuickView = useCallback(
    (productId: string, origin?: ProductSpotlightOrigin) => {
      const targetProduct = PRODUCTS.find((p) => p.id === productId);
      if (!targetProduct) return;
      if (spotlightTransition || reverseCloseTransition) return;

      playSound('spotlightReveal');
      triggerHaptic('spotlight');

      const prefersReducedMotion =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      if (prefersReducedMotion) {
        setQuickViewProductId(productId);
        return;
      }

      spotlightCounterRef.current += 1;
      setSpotlightTransition({
        id: spotlightCounterRef.current,
        mode: 'quickview',
        productId: targetProduct.id,
        productName: targetProduct.name,
        category: targetProduct.category,
        imageSrc: origin?.imageSrc ?? targetProduct.primaryImage,
        origin,
      });
    },
    [playSound, reverseCloseTransition, spotlightTransition, triggerHaptic],
  );

  const revealSpotlightTarget = useCallback(() => {
    if (!spotlightTransition) return;
    setSpotlightUnfoldKey((k) => k + 1);
    if (spotlightTransition.mode === 'quickview') {
      setQuickViewProductId(spotlightTransition.productId);
      return;
    }
    setSelectedProductId(spotlightTransition.productId);
    setActivePage('product');
    window.scrollTo({ top: 0 });
  }, [spotlightTransition]);

  const completeSpotlightTransition = useCallback(() => {
    setSpotlightTransition(null);
  }, []);

  const swapReverseClosePage = useCallback(() => {
    if (!reverseCloseTransition) return;
    const { returnPage, returnScrollY } = reverseCloseTransition;
    setActivePage(returnPage);
    window.requestAnimationFrame(() => {
      window.scrollTo({ top: returnScrollY });
      window.requestAnimationFrame(() => {
        window.scrollTo({ top: returnScrollY });
      });
    });
  }, [reverseCloseTransition]);

  const completeReverseClose = useCallback(() => {
    setReverseCloseTransition(null);
  }, []);

  const closeQuickView = useCallback(
    (silent = false) => {
      if (!silent) {
        playSound('spotlightClose');
        triggerHaptic('light');
      }
      setQuickViewProductId(null);
    },
    [playSound, triggerHaptic],
  );

  const toggleSound = useCallback(() => {
    unlockAudio();
    setPreferences((prev) => {
      const nextEnabled = !prev.soundEnabled;
      if (nextEnabled) {
        window.setTimeout(() => {
          rawPlaySound('dialSelect', { step: 3 });
        }, 25);
      }
      return {
        ...prev,
        soundEnabled: nextEnabled,
      };
    });
    rawTriggerHaptic('selection');
  }, [rawPlaySound, rawTriggerHaptic, unlockAudio]);

  const setSoundVolume = useCallback(
    (volume: number) => {
      unlockAudio();
      const clamped = Math.max(0, Math.min(1, volume));
      setPreferences((prev) => ({
        ...prev,
        soundVolume: clamped,
        soundEnabled: clamped > 0.01 ? true : prev.soundEnabled,
      }));
    },
    [unlockAudio],
  );

  const toggleHaptics = useCallback(() => {
    setPreferences((prev) => {
      const next = !prev.hapticsEnabled;
      if (next && isHapticsApiSupported()) {
        try {
          navigator.vibrate([18, 40, 28]);
        } catch {
          // Ignore restriction
        }
      }
      return {
        ...prev,
        hapticsEnabled: next,
      };
    });
  }, []);

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart],
  );

  const cartSubtotal = useMemo(
    () =>
      cart.reduce((sum, item) => {
        const product = PRODUCTS.find((p) => p.id === item.productId);
        return sum + (product ? product.price * item.quantity : 0);
      }, 0),
    [cart],
  );

  const value: StoreContextValue = {
    products: PRODUCTS,
    activePage,
    selectedProductId,
    navigateTo,
    closeProductDetail,
    filters,
    setFilters,
    clearAllFilters,
    cart,
    cartCount,
    cartSubtotal,
    addToCart,
    removeFromCart,
    updateCartQuantity,
    updateCartVariant,
    clearCart,
    wishlist,
    wishlistCount: wishlist.length,
    isWishlisted,
    toggleWishlist,
    isCartOpen,
    setIsCartOpen,
    isSearchOpen,
    setIsSearchOpen,
    quickViewProductId,
    openQuickView,
    closeQuickView,
    spotlightTransition,
    spotlightUnfoldKey,
    revealSpotlightTarget,
    completeSpotlightTransition,
    reverseCloseTransition,
    swapReverseClosePage,
    completeReverseClose,
    preferences,
    toggleSound,
    setSoundVolume,
    toggleHaptics,
    hapticsSupported,
    audioStatus,
    unlockAudio,
    sensoryPulseCount,
    playSound,
    triggerHaptic,
    toastMessage,
    showToast,
    registerBagButton,
    activeFlight,
    completeBagFlight,
    bagPulse,
  };

  return (
    <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
  );
}

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error('useStore must be used inside StoreProvider');
  }
  return ctx;
}
