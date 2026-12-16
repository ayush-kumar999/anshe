import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  ArrowRight,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Eye,
  Heart,
  Search,
  ShoppingBag,
  SlidersHorizontal,
  Star,
  X,
} from 'lucide-react';
import {
  ALL_DEPARTMENTS,
  CORE_MALL_CATEGORIES,
  FilterCategory,
  MallDepartmentFilter,
  Product,
  ProductColourName,
  ProductSize,
} from '../data/products';
import {
  getProductThemeSpec,
  OraThemeSpec,
  WINTER_EDITIONS,
  WinterEdition,
} from '../data/editions';
import { formatINR, SortOption, useStore } from '../context/StoreContext';
import { ErrorBoundary } from './ErrorBoundary';
import { OraScrollCanvas } from './OraScrollCanvas';
import { ProductImage } from './ProductImage';

interface ScrollShowcaseStageProps {
  activeEdition: WinterEdition;
  onSelectEdition: (edition: WinterEdition, manual?: boolean) => void;
  onActiveThemeChange?: (theme: OraThemeSpec) => void;
  externalDeptRequest?: { dept: MallDepartmentFilter; nonce: number } | null;
}

const ROW_HEIGHT = 204;
const ROW_GAP = 12;
const ROW_STRIDE = ROW_HEIGHT + ROW_GAP;

interface FeedRowCardProps {
  product: Product;
  index: number;
  isActive: boolean;
  selectedColour: ProductColourName;
  selectedSize: ProductSize | null;
  wishlisted: boolean;
  accentHex: string;
  onFocusItem: (index: number) => void;
  onSelectColour: (productId: string, colour: ProductColourName, index: number) => void;
  onSelectSize: (productId: string, size: ProductSize) => void;
  onToggleWishlist: (productId: string) => void;
  onQuickView: (productId: string, rect?: DOMRect, imageSrc?: string) => void;
  onOpenDetail: (productId: string, rect?: DOMRect, imageSrc?: string) => void;
  onAddToBag: (
    product: Product,
    colour: ProductColourName,
    size: ProductSize,
    rect?: DOMRect,
  ) => void;
}

const FeedRowCard = React.memo(function FeedRowCard({
  product,
  index,
  isActive,
  selectedColour,
  selectedSize,
  wishlisted,
  accentHex,
  onFocusItem,
  onSelectColour,
  onSelectSize,
  onToggleWishlist,
  onQuickView,
  onOpenDetail,
  onAddToBag,
}: FeedRowCardProps) {
  const thumbRef = useRef<HTMLDivElement | null>(null);
  const effectiveSize = selectedSize ?? product.sizes[0] ?? 'One Size';
  const activeImageSrc =
    product.colourImages?.[selectedColour]?.src ?? product.primaryImage;

  return (
    <article
      style={{
        height: `${ROW_HEIGHT}px`,
        borderColor: isActive ? `${accentHex}85` : undefined,
      }}
      onClick={() => onFocusItem(index)}
      onPointerEnter={(e) => {
        if (e.pointerType === 'mouse' && !isActive) {
          onFocusItem(index);
        }
      }}
      className={`group w-full rounded-2xl border overflow-hidden flex transition-colors duration-300 cursor-pointer ${
        isActive
          ? 'bg-[#12131B] shadow-[0_18px_42px_-18px_rgba(0,0,0,0.85)]'
          : 'bg-[#0B0B10]/90 border-white/10 hover:border-white/25'
      }`}
    >
      {/* Left Fixed Thumbnail */}
      <div
        ref={thumbRef}
        onClick={(e) => {
          e.stopPropagation();
          onOpenDetail(
            product.id,
            thumbRef.current?.getBoundingClientRect(),
            activeImageSrc,
          );
        }}
        className="relative w-[112px] sm:w-[136px] h-full shrink-0 bg-[#14151D] overflow-hidden"
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            e.stopPropagation();
            onOpenDetail(
              product.id,
              thumbRef.current?.getBoundingClientRect(),
              activeImageSrc,
            );
          }
        }}
        aria-label={`Open full details for ${product.name}`}
      >
        <ProductImage
          product={product}
          selectedColour={selectedColour}
          aspectClassName="h-full w-full"
          className="h-full w-full transition-transform duration-500 group-hover:scale-105"
        />
        <span className="anshe-canvas-hud-dark absolute top-2 left-2 px-1.5 py-0.5 rounded font-tech-mono text-[9px] tracking-[0.12em] text-[#F4F2ED]/85 tabular-nums">
          #{String(index + 1).padStart(3, '0')}
        </span>
      </div>

      {/* Right Dense Editorial Info + Swatches + Quick Actions */}
      <div className="flex-1 min-w-0 p-3 sm:p-3.5 flex flex-col justify-between">
        {/* Top Meta + Wishlist/QuickView */}
        <div>
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="font-tech-mono text-[10px] tracking-[0.12em] uppercase text-[#F4F2ED]/55 truncate">
                {product.departments.join('/')} · {product.category}
                {product.badge ? ` · ${product.badge}` : ''}
              </p>
              <h3 className="text-sm sm:text-[15px] font-semibold text-[#F4F2ED] truncate mt-0.5 leading-snug">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onOpenDetail(
                      product.id,
                      thumbRef.current?.getBoundingClientRect(),
                      activeImageSrc,
                    );
                  }}
                  className="hover:text-[#C5AA82] transition-colors text-left truncate max-w-full cursor-pointer"
                >
                  {product.name}
                </button>
              </h3>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleWishlist(product.id);
                }}
                className="w-8 h-8 rounded-full bg-white/[0.05] hover:bg-white/15 border border-white/10 flex items-center justify-center cursor-pointer transition-colors"
                aria-label={
                  wishlisted
                    ? `Remove ${product.name} from wishlist`
                    : `Save ${product.name} to wishlist`
                }
              >
                <Heart
                  className="w-3.5 h-3.5"
                  strokeWidth={1.7}
                  fill={wishlisted ? '#8FA86F' : 'none'}
                  color={wishlisted ? '#8FA86F' : '#F4F2ED'}
                />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onQuickView(
                    product.id,
                    thumbRef.current?.getBoundingClientRect(),
                    activeImageSrc,
                  );
                }}
                className="w-8 h-8 rounded-full bg-white/[0.05] hover:bg-white/15 border border-white/10 flex items-center justify-center text-[#F4F2ED] cursor-pointer transition-colors"
                aria-label={`Quick view ${product.name}`}
                title="Quick View"
              >
                <Eye className="w-3.5 h-3.5" strokeWidth={1.7} />
              </button>
            </div>
          </div>

          {/* Price & Rating Row */}
          <div className="mt-1 flex items-center justify-between gap-2">
            <div className="flex items-baseline gap-1.5 min-w-0">
              <span className="text-sm font-semibold text-[#F4F2ED] tabular-nums">
                {formatINR(product.price)}
              </span>
              {product.originalPrice && (
                <span className="text-[11px] text-[#F4F2ED]/40 line-through tabular-nums">
                  {formatINR(product.originalPrice)}
                </span>
              )}
              <span className="hidden sm:inline text-[11px] text-[#F4F2ED]/45 truncate ml-1">
                · {product.specTag}
              </span>
            </div>

            <div className="inline-flex items-center gap-1 text-[11px] shrink-0">
              <Star className="w-3 h-3 text-[#F59E0B]" fill="#F59E0B" />
              <span className="font-semibold text-[#F4F2ED] tabular-nums">
                {product.rating.toFixed(1)}
              </span>
            </div>
          </div>
        </div>

        {/* Middle: Colour Swatches + Compact Size Strip */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 min-w-0">
            {product.colours.map((col) => {
              const chosen = selectedColour === col.name;
              return (
                <button
                  key={col.name}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelectColour(product.id, col.name, index);
                  }}
                  title={col.name}
                  aria-label={`Select colour ${col.name}`}
                  aria-pressed={chosen}
                  className={`w-4 h-4 rounded-full border transition-transform cursor-pointer shrink-0 ${
                    chosen
                      ? 'ring-2 ring-[#F4F2ED] ring-offset-1 ring-offset-[#12131B] scale-110 border-white/50'
                      : 'border-white/25 hover:scale-110'
                  }`}
                  style={{ backgroundColor: col.hex }}
                />
              );
            })}
            <span className="text-[11px] text-[#F4F2ED]/60 truncate ml-0.5">
              {selectedColour}
            </span>
          </div>
        </div>

        {/* Bottom: Single-Line Scrollable Size Chips + Add to Bag */}
        <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-white/8">
          {product.sizeRequired ? (
            <div className="flex items-center gap-1 overflow-x-auto no-scrollbar min-w-0 py-0.5">
              {product.sizes.map((sz) => {
                const chosen = effectiveSize === sz;
                return (
                  <button
                    key={sz}
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectSize(product.id, sz);
                    }}
                    className={`h-6 px-1.5 rounded text-[10px] font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                      chosen
                        ? 'bg-[#F4F2ED] text-[#070709]'
                        : 'bg-white/[0.06] text-[#F4F2ED]/70 hover:bg-white/[0.14]'
                    }`}
                  >
                    {sz}
                  </button>
                );
              })}
            </div>
          ) : (
            <span className="text-[10px] font-tech-mono uppercase tracking-[0.12em] text-[#F4F2ED]/50 truncate">
              One Size · {product.material}
            </span>
          )}

          <button
            type="button"
            disabled={!product.inStock}
            onClick={(e) => {
              e.stopPropagation();
              onAddToBag(
                product,
                selectedColour,
                effectiveSize,
                thumbRef.current?.getBoundingClientRect(),
              );
            }}
            className="anshe-btn anshe-tactile-ring h-8 px-3 rounded-full bg-[#F4F2ED] hover:bg-[#C5AA82] text-[#070709] text-[10px] font-bold tracking-[0.1em] uppercase inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-45"
          >
            <ShoppingBag className="w-3 h-3" />
            <span>{product.inStock ? 'Add' : 'Sold Out'}</span>
          </button>
        </div>
      </div>
    </article>
  );
});

export function ScrollShowcaseStage({
  activeEdition,
  onSelectEdition,
  onActiveThemeChange,
  externalDeptRequest,
}: ScrollShowcaseStageProps) {
  const {
    products,
    navigateTo,
    openQuickView,
    addToCart,
    isWishlisted,
    toggleWishlist,
    playSound,
    triggerHaptic,
  } = useStore();

  const sectionRef = useRef<HTMLElement | null>(null);
  const feedRef = useRef<HTMLDivElement | null>(null);
  const spotlightImgRef = useRef<HTMLDivElement | null>(null);

  const [selectedDept, setSelectedDept] = useState<MallDepartmentFilter>('All');
  const [selectedCategory, setSelectedCategory] = useState<
    FilterCategory | 'All'
  >('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('featured');

  const [activeIndex, setActiveIndex] = useState(0);
  const [scrollTop, setScrollTop] = useState(0);
  const [viewportHeight, setViewportHeight] = useState(640);
  const [sectionScrollProgress, setSectionScrollProgress] = useState(0);

  // Per-product selected swatch & size state
  const [colourSelections, setColourSelections] = useState<
    Record<string, ProductColourName>
  >({});
  const [sizeSelections, setSizeSelections] = useState<
    Record<string, ProductSize>
  >({});

  // Sync department presets triggered from Hero quick buttons
  useEffect(() => {
    if (!externalDeptRequest) return;
    setSelectedDept(externalDeptRequest.dept);
    setSelectedCategory('All');
    setSearchQuery('');
    setActiveIndex(0);
    if (feedRef.current) {
      feedRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [externalDeptRequest]);

  const departmentCounts = useMemo<Record<MallDepartmentFilter, number>>(
    () => ({
      All: products.length,
      Men: products.filter((p) => p.departments.includes('Men')).length,
      Women: products.filter((p) => p.departments.includes('Women')).length,
      Kids: products.filter((p) => p.departments.includes('Kids')).length,
    }),
    [products],
  );

  // Filter, sort, and run strict anti-repeat pass across ALL 720 catalog items
  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const filtered = products.filter((p) => {
      if (selectedDept !== 'All' && !p.departments.includes(selectedDept)) {
        return false;
      }
      if (selectedCategory !== 'All') {
        if (selectedCategory === 'Winter Essentials') {
          if (!p.winterEssential) return false;
        } else if (p.category !== selectedCategory) {
          return false;
        }
      }
      if (q) {
        const matches =
          p.name.toLowerCase().includes(q) ||
          p.styleCode.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.subcategory.toLowerCase().includes(q) ||
          p.specTag.toLowerCase().includes(q) ||
          p.material.toLowerCase().includes(q) ||
          p.departments.some((d) => d.toLowerCase().includes(q)) ||
          p.colours.some((c) => c.name.toLowerCase().includes(q));
        if (!matches) return false;
      }
      return true;
    });

    const sorted = [...filtered].sort((a, b) => {
      switch (sortBy) {
        case 'rating-desc':
          if (b.rating !== a.rating) return b.rating - a.rating;
          return b.reviewCount - a.reviewCount;
        case 'price-asc':
          return a.price - b.price;
        case 'price-desc':
          return b.price - a.price;
        case 'newest':
          return b.releaseOrder - a.releaseOrder;
        case 'name-asc':
          return a.name.localeCompare(b.name);
        case 'featured':
        default:
          if (a.featured !== b.featured) return a.featured ? -1 : 1;
          return b.releaseOrder - a.releaseOrder;
      }
    });

    // Strict Anti-Repeat Pass: prevent adjacent repeats in scroll stream
    const isStrictAlpha = sortBy === 'name-asc';
    const isStrictPrice = sortBy === 'price-asc' || sortBy === 'price-desc';
    const windowSize = isStrictAlpha ? 4 : isStrictPrice ? 8 : 20;

    const diversified = [...sorted];
    for (let i = 1; i < diversified.length; i++) {
      const prev1 = diversified[i - 1];
      const prev2 = i >= 2 ? diversified[i - 2] : null;
      const cur = diversified[i];

      const imageRepeatsRecent =
        cur.primaryImage === prev1.primaryImage ||
        cur.primaryImage === prev2?.primaryImage;
      const sameStyleAdjacent =
        !isStrictAlpha && cur.subcategory === prev1.subcategory;

      if (!imageRepeatsRecent && !sameStyleAdjacent) continue;

      let bestIdx = -1;
      let bestScore = -1;
      const maxJ = Math.min(diversified.length - 1, i + windowSize);

      for (let j = i + 1; j <= maxJ; j++) {
        const cand = diversified[j];
        if (isStrictPrice && Math.abs(cand.price - cur.price) > 450) continue;
        if (
          isStrictAlpha &&
          cand.name[0]?.toUpperCase() !== cur.name[0]?.toUpperCase()
        ) {
          continue;
        }
        const candImgDiff =
          cand.primaryImage !== prev1.primaryImage &&
          cand.primaryImage !== prev2?.primaryImage;
        const candSubDiff = cand.subcategory !== prev1.subcategory;
        const score = (candImgDiff ? 2 : 0) + (candSubDiff ? 1 : 0);
        if (score > bestScore) {
          bestScore = score;
          bestIdx = j;
          if (score === 3) break;
        }
      }

      if (bestIdx !== -1 && bestScore > 0) {
        const [picked] = diversified.splice(bestIdx, 1);
        diversified.splice(i, 0, picked);
      }
    }

    return diversified;
  }, [products, searchQuery, selectedCategory, selectedDept, sortBy]);

  // Reset feed position smoothly when filters change
  useEffect(() => {
    setActiveIndex(0);
    setScrollTop(0);
    if (feedRef.current) {
      feedRef.current.scrollTop = 0;
    }
  }, [selectedDept, selectedCategory, searchQuery, sortBy]);

  // Clamp activeIndex if filtered list shrinks
  const safeActiveIndex = Math.min(
    Math.max(0, activeIndex),
    Math.max(0, filteredProducts.length - 1),
  );
  const activeProduct = filteredProducts[safeActiveIndex] ?? products[0];
  const activeColour: ProductColourName =
    colourSelections[activeProduct.id] ??
    activeProduct.colours[0]?.name ??
    'Jet Black';
  const activeSize: ProductSize =
    sizeSelections[activeProduct.id] ?? activeProduct.sizes[0] ?? 'One Size';

  const activeTheme = useMemo<OraThemeSpec>(
    () => getProductThemeSpec(activeProduct, activeColour),
    [activeColour, activeProduct],
  );

  // Sync dynamic active product+colour theme up to HomePage ambient lighting
  useEffect(() => {
    onActiveThemeChange?.(activeTheme);
  }, [activeTheme, onActiveThemeChange]);

  // Measure outer page scroll through this showcase section
  useEffect(() => {
    let raf = 0;
    const updatePageProgress = () => {
      raf = 0;
      const el = sectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const totalTravel = Math.max(1, rect.height - window.innerHeight * 0.45);
      const passed = window.innerHeight * 0.65 - rect.top;
      setSectionScrollProgress(Math.min(1, Math.max(0, passed / totalTravel)));
    };
    const onScroll = () => {
      if (!raf) raf = window.requestAnimationFrame(updatePageProgress);
    };
    updatePageProgress();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      if (raf) window.cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  // Measure feed container height cleanly for accurate virtual windowing
  useEffect(() => {
    const el = feedRef.current;
    if (!el) return;
    const measure = () => setViewportHeight(el.clientHeight || 600);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Virtualization window calculations
  const totalHeight = Math.max(
    ROW_HEIGHT,
    filteredProducts.length * ROW_STRIDE - ROW_GAP,
  );
  const startIndex = Math.max(0, Math.floor(scrollTop / ROW_STRIDE) - 2);
  const visibleCount = Math.ceil(viewportHeight / ROW_STRIDE) + 5;
  const endIndex = Math.min(
    filteredProducts.length - 1,
    startIndex + visibleCount,
  );
  const visibleSlice = useMemo(
    () =>
      filteredProducts.slice(startIndex, endIndex + 1).map((product, offset) => ({
        product,
        index: startIndex + offset,
      })),
    [endIndex, filteredProducts, startIndex],
  );

  // Smooth RAF scroll handler for the virtualized catalog feed
  const feedRafRef = useRef<number>(0);
  const handleFeedScroll = useCallback(() => {
    if (feedRafRef.current) return;
    feedRafRef.current = window.requestAnimationFrame(() => {
      feedRafRef.current = 0;
      const el = feedRef.current;
      if (!el || filteredProducts.length === 0) return;
      const top = el.scrollTop;
      setScrollTop(top);
      const maxTop = Math.max(1, el.scrollHeight - el.clientHeight);
      const ratio = Math.min(1, Math.max(0, top / maxTop));
      const idxByRatio = Math.round(ratio * (filteredProducts.length - 1));
      setActiveIndex(idxByRatio);
    });
  }, [filteredProducts.length]);

  useEffect(() => {
    return () => {
      if (feedRafRef.current) window.cancelAnimationFrame(feedRafRef.current);
    };
  }, []);

  const jumpToIndex = useCallback(
    (nextIndex: number, smooth = true) => {
      if (filteredProducts.length === 0) return;
      const clamped = Math.max(
        0,
        Math.min(filteredProducts.length - 1, nextIndex),
      );
      setActiveIndex(clamped);
      const el = feedRef.current;
      if (el) {
        const maxTop = Math.max(0, totalHeight - el.clientHeight);
        const ratio =
          filteredProducts.length > 1
            ? clamped / (filteredProducts.length - 1)
            : 0;
        el.scrollTo({
          top: ratio * maxTop,
          behavior: smooth ? 'smooth' : 'auto',
        });
      }
    },
    [filteredProducts.length, totalHeight],
  );

  const handleSelectColour = useCallback(
    (productId: string, colour: ProductColourName, idx?: number) => {
      playSound('dialSelect', { step: idx ?? 1 });
      triggerHaptic('selection');
      setColourSelections((prev) => ({ ...prev, [productId]: colour }));
      if (typeof idx === 'number') {
        setActiveIndex(idx);
      }
    },
    [playSound, triggerHaptic],
  );

  const handleSelectSize = useCallback(
    (productId: string, size: ProductSize) => {
      playSound('dialSelect', { step: 2 });
      triggerHaptic('selection');
      setSizeSelections((prev) => ({ ...prev, [productId]: size }));
    },
    [playSound, triggerHaptic],
  );

  const handleRowQuickView = useCallback(
    (productId: string, rect?: DOMRect, imageSrc?: string) => {
      openQuickView(
        productId,
        rect
          ? {
              rect: {
                left: rect.left,
                top: rect.top,
                width: rect.width,
                height: rect.height,
              },
              imageSrc,
            }
          : undefined,
      );
    },
    [openQuickView],
  );

  const handleRowDetail = useCallback(
    (productId: string, rect?: DOMRect, imageSrc?: string) => {
      navigateTo('product', {
        productId,
        origin: rect
          ? {
              rect: {
                left: rect.left,
                top: rect.top,
                width: rect.width,
                height: rect.height,
              },
              imageSrc,
            }
          : undefined,
      });
    },
    [navigateTo],
  );

  const handleRowAddToBag = useCallback(
    (
      product: Product,
      colour: ProductColourName,
      size: ProductSize,
      rect?: DOMRect,
    ) => {
      const imageSrc =
        product.colourImages?.[colour]?.src ?? product.primaryImage;
      addToCart(
        product.id,
        size,
        colour,
        1,
        true,
        rect
          ? {
              rect: {
                left: rect.left,
                top: rect.top,
                width: rect.width,
                height: rect.height,
              },
              imageSrc,
            }
          : undefined,
      );
    },
    [addToCart],
  );

  const feedProgress =
    filteredProducts.length > 1
      ? safeActiveIndex / (filteredProducts.length - 1)
      : 0;
  const combined3DProgress = feedProgress * 0.72 + sectionScrollProgress * 0.28;

  const activeSpotlightOrigin = () => {
    const rect = spotlightImgRef.current?.getBoundingClientRect();
    if (!rect) return undefined;
    return {
      rect: {
        left: rect.left,
        top: rect.top,
        width: rect.width,
        height: rect.height,
      },
      imageSrc:
        activeProduct.colourImages?.[activeColour]?.src ??
        activeProduct.primaryImage,
    };
  };

  return (
    <section
      id="scroll-showcase-section"
      ref={sectionRef}
      aria-label="Continuous 3D Catalog Item Scroll"
      className="relative py-16 sm:py-24 bg-[#070709] text-[#F4F2ED] border-t border-white/10"
    >
      {/* Live Dynamic Ambient Spotlight synced to scrolled item + active swatch */}
      <div
        className="pointer-events-none absolute inset-0 transition-all duration-500"
        style={{
          background: `radial-gradient(circle at 26% 36%, ${activeTheme.glowRgba} 0%, ${activeTheme.secondaryGlowRgba} 34%, rgba(7, 7, 9, 0.97) 72%)`,
        }}
        aria-hidden="true"
      />

      <div className="relative z-10 max-w-[1440px] mx-auto px-4 sm:px-8 space-y-8">
        {/* Section Heading + Quick Edition Lighting Study Switcher */}
        <div
          data-seq-block
          className="pb-6 border-b border-white/10 flex flex-col lg:flex-row lg:items-end justify-between gap-5"
        >
          <div>
            <p
              data-seq-line
              className="font-tech-mono text-[11px] tracking-[0.22em] uppercase transition-colors duration-300"
              style={{ color: activeTheme.accentHex }}
            >
              Continuous Item Scroll · All {products.length} Mall Pieces
            </p>
            <h2
              data-seq-line
              className="font-brutalist font-bold uppercase tracking-[-0.025em] text-[#F4F2ED] mt-1"
              style={{ fontSize: 'clamp(1.9rem, 4.2vw, 3.4rem)' }}
            >
              THE WINTER ARCHIVE. IN MOTION.
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {WINTER_EDITIONS.map((ed, idx) => {
              const isEd = ed.id === activeEdition.id;
              return (
                <button
                  key={ed.id}
                  type="button"
                  onClick={() => {
                    playSound('dialSelect', { step: idx });
                    triggerHaptic('selection');
                    onSelectEdition(ed, true);
                    setSelectedCategory(ed.targetCategory);
                  }}
                  className={`min-h-[38px] px-3.5 rounded-full border text-[11px] font-semibold tracking-[0.08em] uppercase inline-flex items-center gap-1.5 cursor-pointer transition-all whitespace-nowrap ${
                    isEd
                      ? 'bg-[#F4F2ED] text-[#070709] border-[#F4F2ED]'
                      : 'bg-[#0E0F14] text-[#F4F2ED]/75 border-white/12 hover:border-white/35'
                  }`}
                >
                  <span
                    className="w-2 h-2 rounded-full shrink-0"
                    style={{ backgroundColor: ed.accentHex }}
                  />
                  <span>{ed.shortName}</span>
                </button>
              );
            })}

            <button
              type="button"
              onClick={() =>
                navigateTo('shop', {
                  presetDepartment: selectedDept,
                  presetCategory:
                    selectedCategory !== 'All' ? selectedCategory : undefined,
                })
              }
              className="min-h-[38px] px-4 rounded-full border border-white/15 bg-white/[0.04] hover:bg-white/[0.12] text-[#F4F2ED] text-[11px] font-semibold tracking-[0.08em] uppercase inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>Filter Grid View</span>
            </button>
          </div>
        </div>

        {/* Unified Multi-Department Filter, Inline Search & Sort Bar */}
        <div className="rounded-2xl bg-[#0B0B10] border border-white/12 p-3 sm:p-4 flex flex-col xl:flex-row xl:items-center justify-between gap-3">
          {/* Department Switcher Tabs */}
          <div
            className="inline-flex items-center p-1 rounded-full bg-[#070709] border border-white/10 overflow-x-auto max-w-full"
            role="tablist"
            aria-label="Filter catalog scroll by department"
          >
            {ALL_DEPARTMENTS.map((dept, idx) => {
              const active = selectedDept === dept;
              return (
                <button
                  key={dept}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    playSound('dialSelect', { step: idx });
                    triggerHaptic('selection');
                    setSelectedDept(dept);
                  }}
                  className={`anshe-tactile-ring min-h-[38px] px-3.5 sm:px-4 rounded-full text-xs font-semibold tracking-[0.08em] uppercase transition-colors cursor-pointer whitespace-nowrap inline-flex items-center gap-1.5 ${
                    active
                      ? 'bg-[#F4F2ED] text-[#070709]'
                      : 'text-[#F4F2ED]/70 hover:text-[#F4F2ED]'
                  }`}
                >
                  <span>{dept === 'All' ? 'All Mall' : dept}</span>
                  <span
                    className={`font-tech-mono text-[10px] tabular-nums ${
                      active ? 'text-[#070709]/65' : 'text-[#F4F2ED]/40'
                    }`}
                  >
                    {departmentCounts[dept]}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Search + Category + Sort Controls */}
          <div className="flex flex-wrap items-center gap-2.5 flex-1 xl:justify-end">
            <div className="relative flex-1 min-w-[200px] sm:max-w-xs">
              <Search className="w-4 h-4 text-[#F4F2ED]/45 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search coats, watches, kids, colour..."
                aria-label="Filter scroll catalog by keyword"
                className="w-full h-10 pl-9 pr-8 rounded-full bg-[#070709] border border-white/15 focus:border-[#8FA86F] text-xs text-[#F4F2ED] placeholder:text-[#F4F2ED]/40 focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search query"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 w-5 h-5 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-[#F4F2ED] cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>

            <select
              value={selectedCategory}
              onChange={(e) => {
                playSound('dialSelect', { step: 2 });
                triggerHaptic('selection');
                setSelectedCategory(
                  e.target.value as FilterCategory | 'All',
                );
              }}
              aria-label="Filter catalog scroll by category"
              className="h-10 px-3.5 rounded-full bg-[#070709] border border-white/15 text-xs font-semibold text-[#F4F2ED] cursor-pointer"
            >
              <option value="All">All 8 Categories</option>
              <option value="Winter Essentials">Winter Essentials</option>
              {CORE_MALL_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>

            <label className="relative inline-flex items-center">
              <ArrowUpDown className="w-3.5 h-3.5 text-[#F4F2ED]/55 absolute left-3.5 pointer-events-none" />
              <select
                value={sortBy}
                onChange={(e) => {
                  playSound('dialSelect', { step: 3 });
                  triggerHaptic('selection');
                  setSortBy(e.target.value as SortOption);
                }}
                aria-label="Sort catalog scroll"
                className="h-10 pl-9 pr-4 rounded-full bg-[#070709] border border-white/15 text-xs font-semibold text-[#F4F2ED] cursor-pointer"
              >
                <option value="featured">Featured</option>
                <option value="rating-desc">Top Rated</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="newest">Newest</option>
                <option value="name-asc">Name: A to Z</option>
              </select>
            </label>
          </div>
        </div>

        {/* Two-Column Scroll-Driven Stage */}
        {filteredProducts.length === 0 ? (
          <div className="rounded-3xl border border-white/12 bg-[#0B0B10] p-12 text-center space-y-4">
            <p className="font-editorial text-3xl text-[#F4F2ED]">
              No matching pieces in this filter combination
            </p>
            <p className="text-sm text-[#F4F2ED]/65 max-w-md mx-auto">
              Reset your search or category selection to scrub cleanly through
              all {products.length} winter garments and accessories.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedDept('All');
                setSelectedCategory('All');
                setSearchQuery('');
              }}
              className="anshe-btn min-h-[44px] px-6 rounded-full bg-[#F4F2ED] text-[#070709] text-xs font-bold tracking-[0.12em] uppercase cursor-pointer"
            >
              Reset Catalog Scroll Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
            {/* LEFT: Sticky Interactive 3D Viewport + Active Item Spotlight Deck */}
            <div className="lg:col-span-6 lg:sticky lg:top-20">
              <div
                className="rounded-3xl border bg-[#0B0B10] overflow-hidden shadow-[0_32px_90px_-24px_rgba(0,0,0,0.9)] transition-colors duration-500"
                style={{ borderColor: `${activeTheme.accentHex}45` }}
              >
                {/* Live 3D Sculpture Canvas (Unobstructed) */}
                <div className="relative w-full h-[270px] sm:h-[320px] lg:h-[340px] bg-[#07070A] overflow-hidden">
                  <div
                    className="pointer-events-none absolute inset-0 transition-all duration-500"
                    style={{
                      background: `radial-gradient(circle at 50% 48%, ${activeTheme.glowRgba} 0%, transparent 66%)`,
                    }}
                    aria-hidden="true"
                  />

                  <ErrorBoundary
                    fallback={
                      <div className="w-full h-full flex items-center justify-center p-6 text-center">
                        <p
                          className="font-brutalist text-xl tracking-tight"
                          style={{ color: activeTheme.accentHex }}
                        >
                          {activeProduct.name}
                        </p>
                      </div>
                    }
                  >
                    <OraScrollCanvas
                      edition={activeTheme}
                      scrollProgress={combined3DProgress}
                      itemSeed={safeActiveIndex}
                      variant="showcase"
                    />
                  </ErrorBoundary>

                  {/* Top Minimal Non-Blurred Canvas HUD */}
                  <div className="absolute top-3 left-3 right-3 z-10 flex items-center justify-between gap-2 pointer-events-none">
                    <span className="anshe-canvas-hud-dark px-3 py-1 rounded-full font-tech-mono text-[10px] tracking-[0.16em] uppercase text-[#F4F2ED] tabular-nums">
                      Item {String(safeActiveIndex + 1).padStart(3, '0')} /{' '}
                      {String(filteredProducts.length).padStart(3, '0')}
                    </span>
                    <span className="anshe-canvas-hud-dark px-3 py-1 rounded-full font-tech-mono text-[10px] tracking-[0.14em] uppercase text-[#F4F2ED]/85 inline-flex items-center gap-1.5">
                      <span
                        className="w-2 h-2 rounded-full"
                        style={{ backgroundColor: activeTheme.accentHex }}
                      />
                      <span>{activeColour}</span>
                    </span>
                  </div>
                </div>

                {/* Docked Active Product Spotlight Card */}
                <div className="border-t border-white/10 bg-[#0D0E14] p-4 sm:p-5 space-y-4">
                  <div className="flex items-start gap-3.5 sm:gap-4">
                    <div
                      ref={spotlightImgRef}
                      onClick={() =>
                        handleRowDetail(
                          activeProduct.id,
                          spotlightImgRef.current?.getBoundingClientRect(),
                          activeProduct.colourImages?.[activeColour]?.src ??
                            activeProduct.primaryImage,
                        )
                      }
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          handleRowDetail(
                            activeProduct.id,
                            spotlightImgRef.current?.getBoundingClientRect(),
                            activeProduct.colourImages?.[activeColour]?.src ??
                              activeProduct.primaryImage,
                          );
                        }
                      }}
                      className="w-24 sm:w-28 aspect-[4/5] rounded-2xl overflow-hidden border border-white/12 bg-[#14151D] shrink-0 cursor-pointer group"
                      aria-label={`View full details for ${activeProduct.name}`}
                    >
                      <ProductImage
                        product={activeProduct}
                        selectedColour={activeColour}
                        aspectClassName="aspect-[4/5]"
                        priority
                        className="group-hover:scale-105 transition-transform duration-500"
                      />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <p
                          className="font-tech-mono text-[10px] tracking-[0.15em] uppercase truncate"
                          style={{ color: activeTheme.accentHex }}
                        >
                          {activeProduct.styleCode} ·{' '}
                          {activeProduct.departments.join('/')} ·{' '}
                          {activeProduct.category}
                        </p>
                        <button
                          type="button"
                          onClick={() => toggleWishlist(activeProduct.id)}
                          className="w-9 h-9 rounded-full bg-white/[0.06] hover:bg-white/15 border border-white/10 flex items-center justify-center shrink-0 cursor-pointer"
                          aria-label={
                            isWishlisted(activeProduct.id)
                              ? `Remove ${activeProduct.name} from wishlist`
                              : `Save ${activeProduct.name} to wishlist`
                          }
                        >
                          <Heart
                            className="w-4 h-4"
                            strokeWidth={1.7}
                            fill={
                              isWishlisted(activeProduct.id) ? '#8FA86F' : 'none'
                            }
                            color={
                              isWishlisted(activeProduct.id)
                                ? '#8FA86F'
                                : '#F4F2ED'
                            }
                          />
                        </button>
                      </div>

                      <h3 className="font-editorial text-xl sm:text-2xl font-semibold text-[#F4F2ED] mt-0.5 leading-tight line-clamp-1">
                        {activeProduct.name}
                      </h3>

                      <p className="text-xs text-[#F4F2ED]/60 mt-0.5 truncate">
                        {activeProduct.specTag} · {activeProduct.material}
                      </p>

                      <div className="mt-2 flex items-center flex-wrap gap-x-3 gap-y-1">
                        <span className="text-lg font-bold text-[#F4F2ED] tabular-nums">
                          {formatINR(activeProduct.price)}
                        </span>
                        {activeProduct.originalPrice && (
                          <span className="text-xs text-[#F4F2ED]/40 line-through tabular-nums">
                            {formatINR(activeProduct.originalPrice)}
                          </span>
                        )}
                        <span className="inline-flex items-center gap-1 text-xs text-[#F4F2ED]/80 tabular-nums">
                          <Star
                            className="w-3.5 h-3.5 text-[#F59E0B]"
                            fill="#F59E0B"
                          />
                          {activeProduct.rating.toFixed(1)} (
                          {activeProduct.reviewCount})
                        </span>
                      </div>

                      {/* Active Colour Swatches */}
                      <div className="mt-2.5 flex items-center gap-2 flex-wrap">
                        {activeProduct.colours.map((col, idx) => {
                          const chosen = activeColour === col.name;
                          return (
                            <button
                              key={col.name}
                              type="button"
                              onClick={() =>
                                handleSelectColour(
                                  activeProduct.id,
                                  col.name,
                                  idx,
                                )
                              }
                              title={col.name}
                              aria-label={`Preview 3D glow and garment in ${col.name}`}
                              aria-pressed={chosen}
                              className={`w-5 h-5 rounded-full border cursor-pointer transition-transform ${
                                chosen
                                  ? 'ring-2 ring-[#F4F2ED] ring-offset-2 ring-offset-[#0D0E14] scale-110 border-white/50'
                                  : 'border-white/25 hover:scale-110'
                              }`}
                              style={{ backgroundColor: col.hex }}
                            />
                          );
                        })}
                        <span className="text-[11px] text-[#F4F2ED]/65 ml-0.5">
                          {activeColour}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Interactive Size Selector */}
                  {activeProduct.sizeRequired && activeProduct.inStock && (
                    <div className="flex items-center gap-1.5 flex-wrap pt-2 border-t border-white/8">
                      <span className="font-tech-mono text-[10px] uppercase tracking-[0.14em] text-[#F4F2ED]/45 mr-1">
                        Size
                      </span>
                      {activeProduct.sizes.map((sz) => {
                        const chosen = activeSize === sz;
                        return (
                          <button
                            key={sz}
                            type="button"
                            onClick={() =>
                              handleSelectSize(activeProduct.id, sz)
                            }
                            className={`h-7 min-w-[30px] px-2 rounded-lg text-[11px] font-semibold cursor-pointer transition-colors ${
                              chosen
                                ? 'bg-[#F4F2ED] text-[#070709]'
                                : 'bg-white/[0.06] text-[#F4F2ED]/75 hover:bg-white/[0.15]'
                            }`}
                          >
                            {sz}
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {/* Spotlight Primary Actions */}
                  <div className="pt-2 border-t border-white/10 flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      disabled={!activeProduct.inStock}
                      onClick={() =>
                        addToCart(
                          activeProduct.id,
                          activeSize,
                          activeColour,
                          1,
                          true,
                          activeSpotlightOrigin(),
                        )
                      }
                      style={{ backgroundColor: activeTheme.accentHex }}
                      className="anshe-btn anshe-tactile-ring flex-1 min-h-[42px] px-4 rounded-full text-[#070709] text-xs font-bold tracking-[0.12em] uppercase inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap disabled:opacity-45"
                    >
                      <ShoppingBag className="w-4 h-4" />
                      <span>
                        {activeProduct.inStock ? 'Add to Bag' : 'Out of Stock'}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        openQuickView(activeProduct.id, activeSpotlightOrigin())
                      }
                      className="anshe-btn anshe-tactile-ring min-h-[42px] px-4 rounded-full bg-white/[0.06] hover:bg-white/[0.14] border border-white/15 text-[#F4F2ED] text-xs font-semibold tracking-[0.08em] uppercase inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Quick View</span>
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        navigateTo('product', {
                          productId: activeProduct.id,
                          origin: activeSpotlightOrigin(),
                        })
                      }
                      className="anshe-btn anshe-tactile-ring min-h-[42px] px-4 rounded-full bg-white/[0.04] hover:bg-white/[0.12] border border-white/12 text-[#F4F2ED]/85 text-xs font-semibold tracking-[0.08em] uppercase inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                    >
                      <span>Details</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* RIGHT: Smooth Mouse-Scroll-Driven Virtualized Stream (All 720 Items) */}
            <div className="lg:col-span-6 space-y-3">
              {/* Timeline Scrubber + Stepper Bar */}
              <div className="rounded-2xl bg-[#0B0B10] border border-white/12 px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center justify-between sm:justify-start gap-3">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        playSound('dialSelect', { step: 0 });
                        jumpToIndex(safeActiveIndex - 1);
                      }}
                      disabled={safeActiveIndex <= 0}
                      aria-label="Previous item"
                      className="w-9 h-9 rounded-full bg-white/[0.05] hover:bg-white/15 border border-white/12 flex items-center justify-center text-[#F4F2ED] cursor-pointer disabled:opacity-35"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        playSound('dialSelect', { step: 1 });
                        jumpToIndex(safeActiveIndex + 1);
                      }}
                      disabled={safeActiveIndex >= filteredProducts.length - 1}
                      aria-label="Next item"
                      className="w-9 h-9 rounded-full bg-white/[0.05] hover:bg-white/15 border border-white/12 flex items-center justify-center text-[#F4F2ED] cursor-pointer disabled:opacity-35"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="min-w-0">
                    <p
                      className="font-tech-mono text-[11px] tracking-[0.16em] uppercase tabular-nums"
                      style={{ color: activeTheme.accentHex }}
                    >
                      Scroll Feed · {safeActiveIndex + 1} /{' '}
                      {filteredProducts.length}
                    </p>
                    <p className="text-[11px] text-[#F4F2ED]/55 truncate">
                      Scroll wheel, drag slider, or tap any piece to shift 3D
                      light
                    </p>
                  </div>
                </div>

                {filteredProducts.length > 1 && (
                  <div className="flex items-center gap-2.5 sm:w-52 shrink-0">
                    <input
                      type="range"
                      min={0}
                      max={filteredProducts.length - 1}
                      value={safeActiveIndex}
                      onChange={(e) => jumpToIndex(Number(e.target.value), false)}
                      aria-label="Scrub through filtered products"
                      style={{ accentColor: activeTheme.accentHex }}
                      className="w-full h-1.5 rounded-full bg-white/15 cursor-pointer"
                    />
                  </div>
                )}
              </div>

              {/* Virtualized Smooth Scroll Stream Container */}
              <div
                ref={feedRef}
                onScroll={handleFeedScroll}
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'ArrowDown') {
                    e.preventDefault();
                    jumpToIndex(safeActiveIndex + 1);
                  } else if (e.key === 'ArrowUp') {
                    e.preventDefault();
                    jumpToIndex(safeActiveIndex - 1);
                  }
                }}
                aria-label="Scrollable catalog stream"
                className="relative h-[500px] sm:h-[580px] lg:h-[630px] overflow-y-auto pr-1.5 sm:pr-2 focus:outline-none rounded-2xl"
              >
                <div
                  className="relative w-full"
                  style={{ height: `${totalHeight}px` }}
                >
                  {visibleSlice.map(({ product, index }) => {
                    const rowColour =
                      colourSelections[product.id] ??
                      product.colours[0]?.name ??
                      'Jet Black';
                    const rowSize = sizeSelections[product.id] ?? null;

                    return (
                      <div
                        key={product.id}
                        style={{
                          position: 'absolute',
                          top: 0,
                          left: 0,
                          right: 0,
                          transform: `translate3d(0, ${index * ROW_STRIDE}px, 0)`,
                        }}
                      >
                        <FeedRowCard
                          product={product}
                          index={index}
                          isActive={index === safeActiveIndex}
                          selectedColour={rowColour}
                          selectedSize={rowSize}
                          wishlisted={isWishlisted(product.id)}
                          accentHex={activeTheme.accentHex}
                          onFocusItem={setActiveIndex}
                          onSelectColour={(pid, col, idx) =>
                            handleSelectColour(pid, col, idx)
                          }
                          onSelectSize={handleSelectSize}
                          onToggleWishlist={toggleWishlist}
                          onQuickView={handleRowQuickView}
                          onOpenDetail={handleRowDetail}
                          onAddToBag={handleRowAddToBag}
                        />
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
