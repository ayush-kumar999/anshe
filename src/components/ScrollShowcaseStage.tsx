import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Eye,
  Heart,
  Search,
  ShoppingBag,
  SlidersHorizontal,
  Sparkles,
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
import { ShowcaseGarmentConveyor } from './ApparelMotionStage';
import { ProductImage } from './ProductImage';

interface ScrollShowcaseStageProps {
  activeEdition: WinterEdition;
  onSelectEdition: (edition: WinterEdition, manual?: boolean) => void;
  onActiveThemeChange?: (theme: OraThemeSpec) => void;
  externalDeptRequest?: { dept: MallDepartmentFilter; nonce: number } | null;
}

const CURATED_RUNWAY_IDS = [
  'men-01', // Arctic Down Puffer
  'women-01', // Belted Virgin Wool Wrap Coat
  'men-02', // Matte Leather Biker Jacket
  'kids-01', // Bubble Down Winter Puffer
  'men-06', // Heavyweight 480GSM Studio Hoodie
  'women-03', // Shearling Moto Aviator
  'women-06', // Chunky Merino Turtleneck Knit
  'men-04', // Collegiate Varsity Jacket
  'kids-07', // Fair-Isle Jacquard Knit
  'women-02', // Cropped Thermal Puffer
];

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
  onSelectColour: (
    productId: string,
    colour: ProductColourName,
    index: number,
  ) => void;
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

      <div className="flex-1 min-w-0 p-3 sm:p-3.5 flex flex-col justify-between">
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
  const leftStageRef = useRef<HTMLDivElement | null>(null);
  const runwayCardRefs = useRef<(HTMLElement | null)[]>([]);

  // 'runway' = curated 10 standout apparel sequence driven directly by page scroll
  // 'archive' = full filtered catalog (up to all 720 items) inside fast virtualized stream
  const [browseMode, setBrowseMode] = useState<'runway' | 'archive'>('runway');

  const [selectedDept, setSelectedDept] = useState<MallDepartmentFilter>('All');
  const [selectedCategory, setSelectedCategory] = useState<
    FilterCategory | 'All'
  >('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('featured');

  const [activeIndex, setActiveIndex] = useState(0);
  const [continuousIndex, setContinuousIndex] = useState(0);
  const [scrollTop, setScrollTop] = useState(0);
  const [viewportHeight, setViewportHeight] = useState(640);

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
    setBrowseMode(externalDeptRequest.dept === 'All' ? 'archive' : 'archive');
    setActiveIndex(0);
    setContinuousIndex(0);
    if (feedRef.current) {
      feedRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [externalDeptRequest]);

  // Curated 10-Garment Standout Sequence across Men, Women & Kids
  const runwayProducts = useMemo(() => {
    const resolved = CURATED_RUNWAY_IDS.map((id) =>
      products.find((p) => p.id === id),
    ).filter((p): p is Product => Boolean(p));
    return resolved.length > 0 ? resolved : products.slice(0, 10);
  }, [products]);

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
  const archiveProducts = useMemo(() => {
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

  const activeItems = browseMode === 'runway' ? runwayProducts : archiveProducts;

  // Switching department, category, or typing search automatically enters Archive mode so all 720 items are searchable/filterable
  const handleSelectDept = (dept: MallDepartmentFilter, idx: number) => {
    playSound('dialSelect', { step: idx });
    triggerHaptic('selection');
    setSelectedDept(dept);
    setBrowseMode('archive');
  };

  useEffect(() => {
    setActiveIndex(0);
    setContinuousIndex(0);
    setScrollTop(0);
    if (feedRef.current) {
      feedRef.current.scrollTop = 0;
    }
  }, [browseMode, selectedDept, selectedCategory, searchQuery, sortBy]);

  const safeActiveIndex = Math.min(
    Math.max(0, activeIndex),
    Math.max(0, activeItems.length - 1),
  );
  const activeProduct = activeItems[safeActiveIndex] ?? products[0];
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

  useEffect(() => {
    onActiveThemeChange?.(activeTheme);
  }, [activeTheme, onActiveThemeChange]);

  // RUNWAY MODE: True browser window scroll continuously drives garment-to-garment vertical motion
  useEffect(() => {
    if (browseMode !== 'runway') return;

    let raf = 0;
    const measureRunwayScroll = () => {
      raf = 0;
      const cards = runwayCardRefs.current.filter(
        (el): el is HTMLElement => Boolean(el),
      );
      if (cards.length === 0) return;

      const anchorY = window.innerHeight * 0.42;
      const centers = cards.map((card) => {
        const rect = card.getBoundingClientRect();
        return rect.top + rect.height * 0.5;
      });

      let floatIdx = 0;
      if (anchorY <= centers[0]) {
        floatIdx = 0;
      } else if (anchorY >= centers[centers.length - 1]) {
        floatIdx = centers.length - 1;
      } else {
        for (let i = 0; i < centers.length - 1; i++) {
          if (anchorY >= centers[i] && anchorY <= centers[i + 1]) {
            const span = Math.max(1, centers[i + 1] - centers[i]);
            floatIdx = i + (anchorY - centers[i]) / span;
            break;
          }
        }
      }

      const clampedFloat = Math.max(
        0,
        Math.min(cards.length - 1, floatIdx),
      );
      setContinuousIndex(clampedFloat);
      setActiveIndex(Math.round(clampedFloat));
    };

    const onScroll = () => {
      if (!raf) raf = window.requestAnimationFrame(measureRunwayScroll);
    };

    measureRunwayScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      if (raf) window.cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [browseMode, runwayProducts.length]);

  // ARCHIVE MODE: Measure feed height & forward desktop mouse-wheel smoothly
  useEffect(() => {
    if (browseMode !== 'archive') return;
    const el = feedRef.current;
    if (!el) return;
    const measure = () => setViewportHeight(el.clientHeight || 600);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [browseMode]);

  useEffect(() => {
    if (browseMode !== 'archive') return;
    const stageEl = leftStageRef.current;
    if (!stageEl || typeof window === 'undefined') return;
    if (window.matchMedia('(pointer: coarse)').matches) return;

    const onWheel = (e: WheelEvent) => {
      const feed = feedRef.current;
      if (!feed || Math.abs(e.deltaY) < 1) return;
      const maxTop = feed.scrollHeight - feed.clientHeight;
      if (maxTop <= 0) return;

      const scrollingDown = e.deltaY > 0;
      const canScrollDown = feed.scrollTop < maxTop - 2;
      const canScrollUp = feed.scrollTop > 2;

      if ((scrollingDown && canScrollDown) || (!scrollingDown && canScrollUp)) {
        e.preventDefault();
        feed.scrollTop = Math.max(
          0,
          Math.min(maxTop, feed.scrollTop + e.deltaY),
        );
      }
    };

    stageEl.addEventListener('wheel', onWheel, { passive: false });
    return () => stageEl.removeEventListener('wheel', onWheel);
  }, [browseMode, archiveProducts.length]);

  const totalHeight = Math.max(
    ROW_HEIGHT,
    archiveProducts.length * ROW_STRIDE - ROW_GAP,
  );
  const startIndex = Math.max(0, Math.floor(scrollTop / ROW_STRIDE) - 2);
  const visibleCount = Math.ceil(viewportHeight / ROW_STRIDE) + 5;
  const endIndex = Math.min(
    archiveProducts.length - 1,
    startIndex + visibleCount,
  );
  const visibleSlice = useMemo(
    () =>
      archiveProducts.slice(startIndex, endIndex + 1).map((product, offset) => ({
        product,
        index: startIndex + offset,
      })),
    [archiveProducts, endIndex, startIndex],
  );

  const feedRafRef = useRef<number>(0);
  const handleFeedScroll = useCallback(() => {
    if (feedRafRef.current) return;
    feedRafRef.current = window.requestAnimationFrame(() => {
      feedRafRef.current = 0;
      const el = feedRef.current;
      if (!el || archiveProducts.length === 0) return;
      const top = el.scrollTop;
      setScrollTop(top);
      const maxTop = Math.max(1, el.scrollHeight - el.clientHeight);
      const ratio = Math.min(1, Math.max(0, top / maxTop));
      const floatIdx = ratio * (archiveProducts.length - 1);
      setContinuousIndex(floatIdx);
      setActiveIndex(Math.round(floatIdx));
    });
  }, [archiveProducts.length]);

  useEffect(() => {
    return () => {
      if (feedRafRef.current) window.cancelAnimationFrame(feedRafRef.current);
    };
  }, []);

  const jumpToIndex = useCallback(
    (nextIndex: number, smooth = true) => {
      if (activeItems.length === 0) return;
      const clamped = Math.max(0, Math.min(activeItems.length - 1, nextIndex));
      setActiveIndex(clamped);
      setContinuousIndex(clamped);

      if (browseMode === 'runway') {
        const card = runwayCardRefs.current[clamped];
        if (card) {
          card.scrollIntoView({
            behavior: smooth ? 'smooth' : 'auto',
            block: 'center',
          });
        }
        return;
      }

      const el = feedRef.current;
      if (el) {
        const maxTop = Math.max(0, totalHeight - el.clientHeight);
        const ratio =
          activeItems.length > 1 ? clamped / (activeItems.length - 1) : 0;
        el.scrollTo({
          top: ratio * maxTop,
          behavior: smooth ? 'smooth' : 'auto',
        });
      }
    },
    [activeItems.length, browseMode, totalHeight],
  );

  const handleSelectColour = useCallback(
    (productId: string, colour: ProductColourName, idx?: number) => {
      playSound('dialSelect', { step: idx ?? 1 });
      triggerHaptic('selection');
      setColourSelections((prev) => ({ ...prev, [productId]: colour }));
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

  const handleQuickView = useCallback(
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

  const handleOpenDetail = useCallback(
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

  const handleAddToBag = useCallback(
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

  return (
    <section
      id="scroll-showcase-section"
      ref={sectionRef}
      aria-label="Scroll-Driven Real Apparel Showcase"
      className="relative py-16 sm:py-24 bg-[#070709] text-[#F4F2ED] border-t border-white/10 overflow-x-clip"
    >
      {/* Dynamic Ambient Spotlight synced to the currently scrolled garment + colourway */}
      <div
        className="pointer-events-none absolute inset-0 transition-all duration-500"
        style={{
          background: `radial-gradient(circle at 26% 32%, ${activeTheme.glowRgba} 0%, ${activeTheme.secondaryGlowRgba} 34%, rgba(7, 7, 9, 0.97) 72%)`,
        }}
        aria-hidden="true"
      />

      <div className="relative z-10 max-w-[1440px] mx-auto px-4 sm:px-8 space-y-8">
        {/* Heading + Mode Switch */}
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
              {browseMode === 'runway'
                ? 'Scroll-Driven Garment Sequence · 10 Standout Pieces'
                : `Full Archive Stream · All ${products.length} Mall Pieces`}
            </p>
            <h2
              data-seq-line
              className="font-brutalist font-bold uppercase tracking-[-0.025em] text-[#F4F2ED] mt-1"
              style={{ fontSize: 'clamp(1.9rem, 4.2vw, 3.4rem)' }}
            >
              GARMENTS IN MOTION.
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
                    setBrowseMode('archive');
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

        {/* Runway Sequence + Full Department Filter, Inline Search & Sort Bar */}
        <div className="rounded-2xl bg-[#0B0B10] border border-white/12 p-3 sm:p-4 flex flex-col xl:flex-row xl:items-center justify-between gap-3">
          {/* Runway 10 + Mall Department Switcher */}
          <div
            className="inline-flex items-center p-1 rounded-full bg-[#070709] border border-white/10 overflow-x-auto max-w-full"
            role="tablist"
            aria-label="Switch between curated runway and full mall departments"
          >
            <button
              type="button"
              role="tab"
              aria-selected={browseMode === 'runway'}
              onClick={() => {
                playSound('dialSelect', { step: 0 });
                triggerHaptic('selection');
                setBrowseMode('runway');
                setSelectedDept('All');
                setSelectedCategory('All');
                setSearchQuery('');
              }}
              className={`anshe-tactile-ring min-h-[38px] px-3.5 sm:px-4 rounded-full text-xs font-semibold tracking-[0.08em] uppercase transition-colors cursor-pointer whitespace-nowrap inline-flex items-center gap-1.5 ${
                browseMode === 'runway'
                  ? 'bg-[#F4F2ED] text-[#070709]'
                  : 'text-[#F4F2ED]/70 hover:text-[#F4F2ED]'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Runway 10</span>
            </button>

            {ALL_DEPARTMENTS.map((dept, idx) => {
              const active =
                browseMode === 'archive' && selectedDept === dept;
              return (
                <button
                  key={dept}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => handleSelectDept(dept, idx + 1)}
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
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  if (browseMode !== 'archive') setBrowseMode('archive');
                }}
                placeholder="Search coats, hoodies, kids, colour..."
                aria-label="Search full catalog stream"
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
                setBrowseMode('archive');
              }}
              aria-label="Filter catalog scroll by category"
              className="h-10 px-3.5 rounded-full bg-[#070709] border border-white/15 text-xs font-semibold text-[#F4F2ED] cursor-pointer"
            >
              <option value="All" className="bg-[#0B0B10] text-[#F4F2ED]">
                All 8 Categories
              </option>
              <option
                value="Winter Essentials"
                className="bg-[#0B0B10] text-[#F4F2ED]"
              >
                Winter Essentials
              </option>
              {CORE_MALL_CATEGORIES.map((cat) => (
                <option
                  key={cat}
                  value={cat}
                  className="bg-[#0B0B10] text-[#F4F2ED]"
                >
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
                  setBrowseMode('archive');
                }}
                aria-label="Sort catalog scroll"
                className="h-10 pl-9 pr-4 rounded-full bg-[#070709] border border-white/15 text-xs font-semibold text-[#F4F2ED] cursor-pointer"
              >
                <option value="featured" className="bg-[#0B0B10] text-[#F4F2ED]">
                  Featured
                </option>
                <option
                  value="rating-desc"
                  className="bg-[#0B0B10] text-[#F4F2ED]"
                >
                  Top Rated
                </option>
                <option
                  value="price-asc"
                  className="bg-[#0B0B10] text-[#F4F2ED]"
                >
                  Price: Low to High
                </option>
                <option
                  value="price-desc"
                  className="bg-[#0B0B10] text-[#F4F2ED]"
                >
                  Price: High to Low
                </option>
                <option value="newest" className="bg-[#0B0B10] text-[#F4F2ED]">
                  Newest
                </option>
                <option
                  value="name-asc"
                  className="bg-[#0B0B10] text-[#F4F2ED]"
                >
                  Name: A to Z
                </option>
              </select>
            </label>
          </div>
        </div>

        {/* Empty State */}
        {activeItems.length === 0 ? (
          <div className="rounded-3xl border border-white/12 bg-[#0B0B10] p-12 text-center space-y-4">
            <p className="font-editorial text-3xl text-[#F4F2ED]">
              No matching garments in this filter combination
            </p>
            <p className="text-sm text-[#F4F2ED]/65 max-w-md mx-auto">
              Reset your search or return to the 10-piece Runway sequence to
              scroll cleanly through ANSHE outerwear and knitwear.
            </p>
            <button
              type="button"
              onClick={() => {
                setBrowseMode('runway');
                setSelectedDept('All');
                setSelectedCategory('All');
                setSearchQuery('');
              }}
              className="anshe-btn min-h-[44px] px-6 rounded-full bg-[#F4F2ED] text-[#070709] text-xs font-bold tracking-[0.12em] uppercase cursor-pointer"
            >
              Reset Garment Scroll Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
            {/* LEFT: Sticky Real Apparel Scroll Conveyor Stage (Floating Specs + Swatches + Add to Bag) */}
            <div ref={leftStageRef} className="lg:col-span-6 lg:sticky lg:top-20">
              <ShowcaseGarmentConveyor
                items={activeItems}
                activeIndex={safeActiveIndex}
                continuousIndex={continuousIndex}
                selectedColour={activeColour}
                selectedSize={activeSize}
                wishlisted={isWishlisted(activeProduct.id)}
                theme={activeTheme}
                onSelectColour={handleSelectColour}
                onSelectSize={handleSelectSize}
                onToggleWishlist={toggleWishlist}
                onQuickView={handleQuickView}
                onOpenDetail={handleOpenDetail}
                onAddToBag={handleAddToBag}
              />
            </div>

            {/* RIGHT: Sequential Runway Chapters OR Full 720-Piece Virtualized Stream */}
            <div className="lg:col-span-6 space-y-3">
              {/* Scrubber + Stepper Header */}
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
                      aria-label="Previous garment"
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
                      disabled={safeActiveIndex >= activeItems.length - 1}
                      aria-label="Next garment"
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
                      {browseMode === 'runway' ? 'Runway Look' : 'Archive Item'}{' '}
                      · {safeActiveIndex + 1} / {activeItems.length}
                    </p>
                    <p className="text-[11px] text-[#F4F2ED]/55 truncate">
                      {browseMode === 'runway'
                        ? 'Scroll page down to glide garments sequentially into focus'
                        : 'Scroll wheel, scrub slider, or tap any garment'}
                    </p>
                  </div>
                </div>

                {activeItems.length > 1 && (
                  <div className="flex items-center gap-2.5 sm:w-48 shrink-0">
                    <input
                      type="range"
                      min={0}
                      max={activeItems.length - 1}
                      value={safeActiveIndex}
                      onChange={(e) => jumpToIndex(Number(e.target.value), true)}
                      aria-label="Scrub through garments"
                      style={{ accentColor: activeTheme.accentHex }}
                      className="w-full h-1.5 rounded-full bg-white/15 cursor-pointer"
                    />
                  </div>
                )}
              </div>

              {browseMode === 'runway' ? (
                /* Sequential Page-Scroll Chapters for 10 Standout Garments */
                <div className="space-y-5">
                  {runwayProducts.map((item, idx) => {
                    const isCurrent = idx === safeActiveIndex;
                    const itemColour =
                      colourSelections[item.id] ??
                      item.colours[0]?.name ??
                      'Jet Black';
                    const itemSize =
                      sizeSelections[item.id] ?? item.sizes[0] ?? 'One Size';
                    const itemTheme = getProductThemeSpec(item, itemColour);

                    return (
                      <article
                        key={item.id}
                        ref={(el) => {
                          runwayCardRefs.current[idx] = el;
                        }}
                        onClick={() => jumpToIndex(idx, true)}
                        style={{
                          borderColor: isCurrent
                            ? `${itemTheme.accentHex}85`
                            : undefined,
                        }}
                        className={`rounded-3xl border p-4 sm:p-5 transition-all duration-500 cursor-pointer flex flex-col sm:flex-row gap-4 ${
                          isCurrent
                            ? 'bg-[#11121A] shadow-[0_24px_60px_-24px_rgba(0,0,0,0.85)]'
                            : 'bg-[#0B0B10]/85 border-white/10 hover:border-white/25 opacity-75 hover:opacity-100'
                        }`}
                      >
                        <div className="w-full sm:w-32 aspect-[4/3] sm:aspect-[4/5] rounded-2xl overflow-hidden bg-[#14151D] shrink-0 relative">
                          <ProductImage
                            product={item}
                            selectedColour={itemColour}
                            aspectClassName="w-full h-full"
                            className="w-full h-full"
                          />
                          <span className="anshe-canvas-hud-dark absolute top-2 left-2 px-2 py-0.5 rounded-full font-tech-mono text-[9px] tracking-[0.14em] text-[#F4F2ED]">
                            {String(idx + 1).padStart(2, '0')}
                          </span>
                        </div>

                        <div className="flex-1 min-w-0 flex flex-col justify-between gap-3">
                          <div>
                            <div className="flex items-start justify-between gap-2">
                              <div className="min-w-0">
                                <p
                                  className="font-tech-mono text-[10px] tracking-[0.16em] uppercase truncate"
                                  style={{ color: itemTheme.accentHex }}
                                >
                                  {item.departments.join('/')} · {item.category}{' '}
                                  · {item.material}
                                </p>
                                <h3 className="font-editorial text-2xl font-semibold text-[#F4F2ED] mt-0.5 leading-tight">
                                  {item.name}
                                </h3>
                              </div>
                              <span className="text-base font-bold text-[#F4F2ED] tabular-nums shrink-0">
                                {formatINR(item.price)}
                              </span>
                            </div>

                            <p className="text-xs text-[#F4F2ED]/68 mt-1.5 line-clamp-2 leading-relaxed">
                              {item.description}
                            </p>
                          </div>

                          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-white/8">
                            <div className="flex items-center gap-1.5">
                              {item.colours.map((col) => {
                                const chosen = itemColour === col.name;
                                return (
                                  <button
                                    key={col.name}
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleSelectColour(item.id, col.name, idx);
                                    }}
                                    title={col.name}
                                    aria-label={`Select colour ${col.name}`}
                                    aria-pressed={chosen}
                                    className={`w-4.5 h-4.5 rounded-full border cursor-pointer transition-transform ${
                                      chosen
                                        ? 'ring-2 ring-[#F4F2ED] ring-offset-1 ring-offset-[#11121A] scale-110 border-white/50'
                                        : 'border-white/25 hover:scale-110'
                                    }`}
                                    style={{ backgroundColor: col.hex }}
                                  />
                                );
                              })}
                              <span className="text-[11px] text-[#F4F2ED]/60 ml-1">
                                {itemColour}
                              </span>
                            </div>

                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleOpenDetail(item.id);
                                }}
                                className="anshe-btn h-8 px-3 rounded-full bg-white/[0.06] hover:bg-white/15 border border-white/12 text-[#F4F2ED] text-[10px] font-semibold tracking-[0.08em] uppercase cursor-pointer whitespace-nowrap"
                              >
                                Details
                              </button>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleAddToBag(item, itemColour, itemSize);
                                }}
                                className="anshe-btn h-8 px-3.5 rounded-full bg-[#F4F2ED] hover:bg-[#C5AA82] text-[#070709] text-[10px] font-bold tracking-[0.1em] uppercase inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
                              >
                                <ShoppingBag className="w-3 h-3" />
                                <span>Add</span>
                              </button>
                            </div>
                          </div>
                        </div>
                      </article>
                    );
                  })}

                  <div className="rounded-2xl border border-white/10 bg-[#0B0B10] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <p className="text-xs text-[#F4F2ED]/70">
                      Want to explore every jacket, knit, boot &amp; watch? Open
                      the full {products.length}-piece archive stream right here.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        playSound('panelOpen');
                        triggerHaptic('selection');
                        setBrowseMode('archive');
                      }}
                      className="anshe-btn min-h-[38px] px-5 rounded-full bg-[#F4F2ED] hover:bg-[#C5AA82] text-[#070709] text-[11px] font-bold tracking-[0.1em] uppercase cursor-pointer whitespace-nowrap shrink-0"
                    >
                      Browse All {products.length} Pieces
                    </button>
                  </div>
                </div>
              ) : (
                /* Virtualized Smooth Scroll Stream Container for ALL 720 Products */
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
                  className="relative h-[500px] sm:h-[580px] lg:h-[600px] overflow-y-auto pr-1.5 sm:pr-2 focus:outline-none rounded-2xl"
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
                            onFocusItem={(idx) => {
                              setActiveIndex(idx);
                              setContinuousIndex(idx);
                            }}
                            onSelectColour={handleSelectColour}
                            onSelectSize={handleSelectSize}
                            onToggleWishlist={toggleWishlist}
                            onQuickView={handleQuickView}
                            onOpenDetail={handleOpenDetail}
                            onAddToBag={handleAddToBag}
                          />
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
