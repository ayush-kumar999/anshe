import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  LayoutGrid,
  Rows3,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import {
  ALL_DEPARTMENTS,
  CORE_MALL_CATEGORIES,
  DEPARTMENT_BANNERS,
  MallDepartmentFilter,
  MAX_PRICE,
  MIN_PRICE,
  ProductCategory,
  ProductDepartment,
} from '../data/products';
import {
  formatINR,
  SortOption,
  useStore,
} from '../context/StoreContext';
import { useScrollDepth } from '../hooks/useScrollDepth';
import { FilterPanel } from './FilterPanel';
import { ProductCard } from './ProductCard';

interface ActiveChip {
  key: string;
  label: string;
  onRemove: () => void;
}

const PAGE_SIZE = 24;

function getPaginationTokens(
  currentPage: number,
  totalPages: number,
): (number | 'ellipsis-left' | 'ellipsis-right')[] {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }

  const tokens: (number | 'ellipsis-left' | 'ellipsis-right')[] = [1];

  if (currentPage <= 3) {
    tokens.push(2, 3, 4, 'ellipsis-right', totalPages);
    return tokens;
  }

  if (currentPage >= totalPages - 2) {
    tokens.push(
      'ellipsis-left',
      totalPages - 3,
      totalPages - 2,
      totalPages - 1,
      totalPages,
    );
    return tokens;
  }

  tokens.push(
    'ellipsis-left',
    currentPage - 1,
    currentPage,
    currentPage + 1,
    'ellipsis-right',
    totalPages,
  );
  return tokens;
}

export function Shop() {
  const {
    products,
    filters,
    setFilters,
    clearAllFilters,
    playSound,
    triggerHaptic,
  } = useStore();

  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [layoutMode, setLayoutMode] = useState<'shelves' | 'grid'>('grid');
  const [currentPage, setCurrentPage] = useState(1);
  const gridRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setCurrentPage(1);
  }, [
    filters.department,
    filters.categories,
    filters.sizes,
    filters.colours,
    filters.fits,
    filters.materials,
    filters.availability,
    filters.priceRange,
    filters.sortBy,
  ]);

  const departmentCounts = useMemo<Record<MallDepartmentFilter, number>>(
    () => ({
      All: products.length,
      Men: products.filter((p) => p.departments.includes('Men')).length,
      Women: products.filter((p) => p.departments.includes('Women')).length,
      Kids: products.filter((p) => p.departments.includes('Kids')).length,
    }),
    [products],
  );

  // Scoped items for the active department (used for Visual Category Pills & Counts)
  const departmentScopedProducts = useMemo(() => {
    const dept = filters.department;
    if (dept === 'All') return products;
    return products.filter((p) => p.departments.includes(dept));
  }, [products, filters.department]);

  const visualCategoryPills = useMemo(() => {
    return CORE_MALL_CATEGORIES.map((cat) => {
      const catItems = departmentScopedProducts.filter(
        (p) => p.category === cat,
      );
      return {
        category: cat,
        count: catItems.length,
        thumbnail:
          catItems[0]?.primaryImage ??
          products.find((p) => p.category === cat)?.primaryImage ??
          '',
      };
    });
  }, [departmentScopedProducts, products]);

  const filteredProducts = useMemo(() => {
    const result = products.filter((p) => {
      if (
        filters.department !== 'All' &&
        !p.departments.includes(filters.department)
      ) {
        return false;
      }

      if (filters.categories.length > 0) {
        const matchesCategory = filters.categories.some((cat) =>
          cat === 'Winter Essentials' ? p.winterEssential : p.category === cat,
        );
        if (!matchesCategory) return false;
      }

      if (filters.sizes.length > 0) {
        const hasSize = filters.sizes.some((sz) => p.sizes.includes(sz));
        if (!hasSize) return false;
      }

      if (filters.colours.length > 0) {
        const hasColour = filters.colours.some((c) =>
          p.colours.some((pc) => pc.name === c),
        );
        if (!hasColour) return false;
      }

      if (filters.fits.length > 0 && !filters.fits.includes(p.fit)) {
        return false;
      }

      if (filters.materials.length > 0) {
        const matchesMat =
          filters.materials.includes(p.material) ||
          (p.secondaryMaterial &&
            filters.materials.includes(p.secondaryMaterial));
        if (!matchesMat) return false;
      }

      if (filters.availability.length > 0) {
        const matchesAvail = filters.availability.some((a) =>
          a === 'in-stock' ? p.inStock : !p.inStock,
        );
        if (!matchesAvail) return false;
      }

      if (
        p.price < filters.priceRange[0] ||
        p.price > filters.priceRange[1]
      ) {
        return false;
      }

      return true;
    });

    const sorted = [...result].sort((a, b) => {
      switch (filters.sortBy) {
        case 'rating-desc':
          if (b.rating !== a.rating) return b.rating - a.rating;
          return b.reviewCount - a.reviewCount;
        case 'newest':
          return b.releaseOrder - a.releaseOrder;
        case 'price-asc':
          return a.price - b.price;
        case 'price-desc':
          return b.price - a.price;
        case 'name-asc':
          return a.name.localeCompare(b.name);
        case 'featured':
        default:
          if (a.featured !== b.featured) return a.featured ? -1 : 1;
          return b.releaseOrder - a.releaseOrder;
      }
    });

    // Strict Anti-Repeat Pass: prevent consecutive cards with the same image or identical style back-to-back
    const isStrictAlpha = filters.sortBy === 'name-asc';
    const isStrictPrice =
      filters.sortBy === 'price-asc' || filters.sortBy === 'price-desc';
    const windowSize = isStrictAlpha ? 4 : isStrictPrice ? 8 : 20;

    const diversified = [...sorted];
    for (let i = 1; i < diversified.length; i++) {
      const prev1 = diversified[i - 1];
      const prev2 = i >= 2 ? diversified[i - 2] : null;
      const prev3 = i >= 3 ? diversified[i - 3] : null;
      const cur = diversified[i];

      const imageRepeatsRecent =
        cur.primaryImage === prev1.primaryImage ||
        cur.primaryImage === prev2?.primaryImage ||
        cur.primaryImage === prev3?.primaryImage;
      const sameStyleAdjacent =
        !isStrictAlpha && cur.subcategory === prev1.subcategory;

      if (!imageRepeatsRecent && !sameStyleAdjacent) continue;

      let bestIdx = -1;
      let bestScore = -1;
      const maxJ = Math.min(diversified.length - 1, i + windowSize);

      for (let j = i + 1; j <= maxJ; j++) {
        const cand = diversified[j];
        if (isStrictPrice && Math.abs(cand.price - cur.price) > 450) {
          continue;
        }
        if (
          isStrictAlpha &&
          cand.name[0]?.toUpperCase() !== cur.name[0]?.toUpperCase()
        ) {
          continue;
        }

        const candImgInRecent3 =
          cand.primaryImage === prev1.primaryImage ||
          cand.primaryImage === prev2?.primaryImage ||
          cand.primaryImage === prev3?.primaryImage;
        if (candImgInRecent3) continue;

        let score = 10;
        if (cand.subcategory !== prev1.subcategory) score += 5;
        if (prev2 && cand.subcategory !== prev2.subcategory) score += 2;
        if (cand.category !== prev1.category) score += 2;
        if (score > bestScore) {
          bestScore = score;
          bestIdx = j;
          if (score >= 19) break;
        }
      }

      if (bestIdx !== -1) {
        const chosen = diversified[bestIdx];
        diversified.splice(bestIdx, 1);
        diversified.splice(i, 0, chosen);
      }
    }

    return diversified;
  }, [products, filters]);

  const hasSubFilters =
    filters.categories.length > 0 ||
    filters.sizes.length > 0 ||
    filters.colours.length > 0 ||
    filters.fits.length > 0 ||
    filters.materials.length > 0 ||
    filters.availability.length > 0 ||
    filters.priceRange[0] > MIN_PRICE ||
    filters.priceRange[1] < MAX_PRICE ||
    filters.sortBy !== 'featured';

  const showOrganizedShelves = layoutMode === 'shelves' && !hasSubFilters;

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const pageStartIndex = (safePage - 1) * PAGE_SIZE;
  const pageEndIndex = Math.min(pageStartIndex + PAGE_SIZE, filteredProducts.length);

  const paginatedProducts = useMemo(
    () => filteredProducts.slice(pageStartIndex, pageEndIndex),
    [filteredProducts, pageStartIndex, pageEndIndex],
  );

  // Organized shelves either by Department (when All is active) or by 8 Categories (when inside Men / Women / Kids)
  // Pick cards with strictly distinct images and distinct sub-styles/categories
  const categoryShelves = useMemo(() => {
    if (!showOrganizedShelves || filters.department === 'All') return [];
    return CORE_MALL_CATEGORIES.map((cat) => {
      const items = filteredProducts.filter((p) => p.category === cat);
      const picked: typeof items = [];
      const seenImages = new Set<string>();
      const seenSubs = new Set<string>();

      for (const item of items) {
        if (picked.length >= 3) break;
        if (!seenImages.has(item.primaryImage) && !seenSubs.has(item.subcategory)) {
          picked.push(item);
          seenImages.add(item.primaryImage);
          seenSubs.add(item.subcategory);
        }
      }
      for (const item of items) {
        if (picked.length >= 3) break;
        if (!picked.includes(item) && !seenImages.has(item.primaryImage)) {
          picked.push(item);
          seenImages.add(item.primaryImage);
        }
      }

      return {
        category: cat,
        totalCount: items.length,
        previewItems: picked.length > 0 ? picked : items.slice(0, 3),
      };
    }).filter((s) => s.totalCount > 0);
  }, [filteredProducts, filters.department, showOrganizedShelves]);

  const allMallDepartmentShelves = useMemo(() => {
    if (!showOrganizedShelves || filters.department !== 'All') return [];
    const depts: ProductDepartment[] = ['Men', 'Women', 'Kids'];
    return depts.map((dept) => {
      const deptItems = filteredProducts.filter((p) =>
        p.departments.includes(dept),
      );
      const picked: typeof deptItems = [];
      const seenCats = new Set<string>();
      const seenImages = new Set<string>();

      for (const item of deptItems) {
        if (picked.length >= 4) break;
        if (!seenCats.has(item.category) && !seenImages.has(item.primaryImage)) {
          picked.push(item);
          seenCats.add(item.category);
          seenImages.add(item.primaryImage);
        }
      }
      for (const item of deptItems) {
        if (picked.length >= 4) break;
        if (!picked.includes(item) && !seenImages.has(item.primaryImage)) {
          picked.push(item);
          seenImages.add(item.primaryImage);
        }
      }

      return {
        department: dept,
        totalCount: deptItems.length,
        previewItems: picked.length > 0 ? picked : deptItems.slice(0, 4),
      };
    });
  }, [filteredProducts, filters.department, showOrganizedShelves]);

  const filteredKey = `${filters.department}-${filteredProducts.length}-${showOrganizedShelves}-${safePage}`;
  useScrollDepth(gridRef, { selector: '[data-depth-card]', deps: [filteredKey] });

  const handlePageChange = (nextPage: number) => {
    const clamped = Math.max(1, Math.min(totalPages, nextPage));
    if (clamped === safePage) return;
    playSound('dialSelect', { step: clamped % 6 });
    triggerHaptic('selection');
    setCurrentPage(clamped);
    if (gridRef.current) {
      const top =
        gridRef.current.getBoundingClientRect().top + window.scrollY - 96;
      window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
    }
  };

  const activeChips = useMemo<ActiveChip[]>(() => {
    const chips: ActiveChip[] = [];

    if (filters.department !== 'All') {
      chips.push({
        key: `dept-${filters.department}`,
        label: `Department: ${filters.department}`,
        onRemove: () =>
          setFilters((prev) => ({
            ...prev,
            department: 'All',
          })),
      });
    }

    filters.categories.forEach((cat) =>
      chips.push({
        key: `cat-${cat}`,
        label: cat,
        onRemove: () =>
          setFilters((prev) => ({
            ...prev,
            categories: prev.categories.filter((c) => c !== cat),
          })),
      }),
    );

    filters.sizes.forEach((sz) =>
      chips.push({
        key: `size-${sz}`,
        label: `Size ${sz}`,
        onRemove: () =>
          setFilters((prev) => ({
            ...prev,
            sizes: prev.sizes.filter((s) => s !== sz),
          })),
      }),
    );

    filters.colours.forEach((col) =>
      chips.push({
        key: `col-${col}`,
        label: col,
        onRemove: () =>
          setFilters((prev) => ({
            ...prev,
            colours: prev.colours.filter((c) => c !== col),
          })),
      }),
    );

    filters.fits.forEach((fit) =>
      chips.push({
        key: `fit-${fit}`,
        label: `${fit} Fit`,
        onRemove: () =>
          setFilters((prev) => ({
            ...prev,
            fits: prev.fits.filter((f) => f !== fit),
          })),
      }),
    );

    filters.materials.forEach((mat) =>
      chips.push({
        key: `mat-${mat}`,
        label: mat,
        onRemove: () =>
          setFilters((prev) => ({
            ...prev,
            materials: prev.materials.filter((m) => m !== mat),
          })),
      }),
    );

    filters.availability.forEach((av) =>
      chips.push({
        key: `avail-${av}`,
        label: av === 'in-stock' ? 'In Stock' : 'Out of Stock',
        onRemove: () =>
          setFilters((prev) => ({
            ...prev,
            availability: prev.availability.filter((a) => a !== av),
          })),
      }),
    );

    if (
      filters.priceRange[0] > MIN_PRICE ||
      filters.priceRange[1] < MAX_PRICE
    ) {
      chips.push({
        key: 'price-range',
        label: `${formatINR(filters.priceRange[0])} – ${formatINR(
          filters.priceRange[1],
        )}`,
        onRemove: () =>
          setFilters((prev) => ({
            ...prev,
            priceRange: [MIN_PRICE, MAX_PRICE],
          })),
      });
    }

    return chips;
  }, [filters, setFilters]);

  const handleDepartmentSwitch = (dept: MallDepartmentFilter, idx: number) => {
    playSound('dialSelect', { step: idx });
    triggerHaptic('selection');
    setFilters((prev) => ({
      ...prev,
      department: dept,
      categories: [],
      sizes: [],
    }));
  };

  const handleVisualCategoryClick = (cat: ProductCategory | 'All', idx: number) => {
    playSound('dialSelect', { step: idx });
    triggerHaptic('selection');
    if (cat === 'All') {
      setFilters((prev) => ({ ...prev, categories: [] }));
      return;
    }
    setLayoutMode('grid');
    setFilters((prev) => ({
      ...prev,
      categories: prev.categories.includes(cat) ? [] : [cat],
    }));
  };

  const banner = DEPARTMENT_BANNERS[filters.department];

  return (
    <main className="pt-22 pb-20 min-h-screen bg-[#070709] text-[#F4F2ED]">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8">
        {/* Department Switcher Bar */}
        <div className="py-3 flex flex-wrap items-center justify-between gap-3 border-b border-white/10">
          <div
            className="inline-flex items-center p-1 rounded-full bg-[#0E0F14] border border-white/12 overflow-x-auto max-w-full"
            role="tablist"
            aria-label="Storefront Departments"
          >
            {ALL_DEPARTMENTS.map((dept, idx) => {
              const active = filters.department === dept;
              return (
                <button
                  key={dept}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => handleDepartmentSwitch(dept, idx)}
                  className={`anshe-tactile-ring h-9 px-4 sm:px-5 rounded-full text-xs font-semibold tracking-[0.12em] uppercase transition-colors cursor-pointer whitespace-nowrap inline-flex items-center gap-1.5 ${
                    active
                      ? 'bg-[#F4F2ED] text-[#070709]'
                      : 'text-[#F4F2ED]/70 hover:text-[#F4F2ED]'
                  }`}
                >
                  <span>{dept === 'All' ? 'All Mall' : dept}</span>
                  <span
                    className={`text-[10px] tabular-nums ${
                      active ? 'text-[#070709]/65' : 'text-[#F4F2ED]/45'
                    }`}
                  >
                    {departmentCounts[dept]}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Sort, View Mode & Mobile Filter Controls */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="hidden sm:inline-flex items-center p-0.5 rounded-full bg-[#0E0F14] border border-white/12">
              <button
                type="button"
                onClick={() => {
                  playSound('dialSelect', { step: 0 });
                  setLayoutMode('shelves');
                }}
                className={`h-8 px-3 rounded-full text-[11px] font-semibold uppercase tracking-[0.08em] inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                  showOrganizedShelves
                    ? 'bg-[#8FA86F] text-[#070709]'
                    : 'text-[#F4F2ED]/70 hover:text-[#F4F2ED]'
                }`}
              >
                <Rows3 className="w-3.5 h-3.5" />
                <span>Shelves</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  playSound('dialSelect', { step: 1 });
                  setLayoutMode('grid');
                }}
                className={`h-8 px-3 rounded-full text-[11px] font-semibold uppercase tracking-[0.08em] inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                  !showOrganizedShelves
                    ? 'bg-[#8FA86F] text-[#070709]'
                    : 'text-[#F4F2ED]/70 hover:text-[#F4F2ED]'
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                <span>Grid</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                playSound('panelOpen');
                triggerHaptic('transition');
                setMobileFiltersOpen(true);
              }}
              className="lg:hidden anshe-btn anshe-tactile-ring h-10 px-4 rounded-full bg-[#0E0F14] border border-white/14 text-xs font-semibold tracking-[0.1em] uppercase text-[#F4F2ED] inline-flex items-center gap-2 cursor-pointer"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>FILTER</span>
              {activeChips.length > 0 && (
                <span className="tabular-nums text-[#8FA86F]">
                  ({activeChips.length})
                </span>
              )}
            </button>

            <label className="relative inline-flex items-center">
              <ArrowUpDown className="w-3.5 h-3.5 text-[#F4F2ED]/60 absolute left-3.5 pointer-events-none" />
              <select
                value={filters.sortBy}
                onChange={(e) => {
                  playSound('dialSelect', { step: 3 });
                  triggerHaptic('selection');
                  setFilters((prev) => ({
                    ...prev,
                    sortBy: e.target.value as SortOption,
                  }));
                }}
                aria-label="SORT BY"
                className="h-10 pl-9 pr-8 rounded-full bg-[#0E0F14] border border-white/14 text-xs font-semibold tracking-[0.08em] uppercase text-[#F4F2ED] cursor-pointer appearance-none"
              >
                <option value="featured" className="bg-[#0E0F14] text-[#F4F2ED]">
                  SORT BY: Featured
                </option>
                <option value="rating-desc" className="bg-[#0E0F14] text-[#F4F2ED]">
                  SORT BY: Customer Rating
                </option>
                <option value="price-asc" className="bg-[#0E0F14] text-[#F4F2ED]">
                  SORT BY: Price Low to High
                </option>
                <option value="price-desc" className="bg-[#0E0F14] text-[#F4F2ED]">
                  SORT BY: Price High to Low
                </option>
                <option value="newest" className="bg-[#0E0F14] text-[#F4F2ED]">
                  SORT BY: Newest Arrivals
                </option>
                <option value="name-asc" className="bg-[#0E0F14] text-[#F4F2ED]">
                  SORT BY: Name A to Z
                </option>
              </select>
            </label>
          </div>
        </div>

        {/* Dedicated Department Header Banner */}
        <section className="mt-5 rounded-3xl overflow-hidden bg-[#0E0F14] text-[#F4F2ED] border border-white/12 grid grid-cols-1 lg:grid-cols-12 items-stretch shadow-[0_24px_60px_-24px_rgba(0,0,0,0.8)]">
          <div className="lg:col-span-8 p-6 sm:p-8 lg:p-10 flex flex-col justify-between gap-4">
            <div>
              <p className="font-tech-mono text-[11px] font-semibold tracking-[0.18em] uppercase text-[#C5AA82]">
                {banner.eyebrow}
              </p>
              <h1 className="font-editorial text-3xl sm:text-5xl font-semibold text-[#F4F2ED] mt-1.5">
                {banner.title}
              </h1>
              <p className="mt-2.5 text-sm text-[#F4F2ED]/75 max-w-2xl leading-relaxed">
                {banner.subtitle}
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-white/10 text-xs text-[#F4F2ED]/65">
              <span>{banner.highlights}</span>
              <span className="font-semibold text-[#F4F2ED] tabular-nums">
                Showing {filteredProducts.length} of {departmentScopedProducts.length}{' '}
                pieces
              </span>
            </div>
          </div>

          <div className="lg:col-span-4 relative min-h-[190px] lg:min-h-[240px] bg-[#12131A] overflow-hidden">
            <img
              src={banner.image}
              alt={banner.title}
              referrerPolicy="no-referrer"
              style={{ objectPosition: banner.imagePosition }}
              className="w-full h-full object-cover object-top"
            />
            <div
              className="absolute inset-0 bg-gradient-to-t lg:bg-gradient-to-l from-transparent via-[#0E0F14]/25 to-[#0E0F14]/80 pointer-events-none"
              aria-hidden="true"
            />
          </div>
        </section>

        {/* Horizontal Visual Category Pills with Real Thumbnails */}
        <section
          aria-label="Shop by Visual Category"
          className="mt-5 pb-4 border-b border-white/10"
        >
          <div className="flex items-center justify-between mb-2.5">
            <p className="font-tech-mono text-[11px] font-semibold tracking-[0.16em] uppercase text-[#F4F2ED]/60">
              {filters.department === 'All'
                ? 'Browse Mall Categories'
                : `${filters.department}'s Categories`}
            </p>
            {filters.categories.length > 0 && (
              <button
                type="button"
                onClick={() => handleVisualCategoryClick('All', 0)}
                className="text-xs font-semibold text-[#8FA86F] hover:text-[#C5AA82] cursor-pointer"
              >
                Show All Categories
              </button>
            )}
          </div>

          <div className="flex items-center gap-2.5 overflow-x-auto pb-2">
            {/* All Items Pill */}
            <button
              type="button"
              onClick={() => handleVisualCategoryClick('All', 0)}
              className={`anshe-tactile-ring shrink-0 h-14 px-4 rounded-2xl border flex items-center gap-2.5 transition-all cursor-pointer ${
                filters.categories.length === 0
                  ? 'bg-[#F4F2ED] border-[#F4F2ED] text-[#070709]'
                  : 'bg-[#0E0F14] border-white/12 text-[#F4F2ED] hover:border-white/35'
              }`}
            >
              <LayoutGrid className="w-4 h-4 shrink-0" />
              <div className="text-left">
                <span className="block text-xs font-semibold whitespace-nowrap">
                  All {filters.department === 'All' ? 'Mall' : filters.department}
                </span>
                <span
                  className={`block text-[10px] tabular-nums ${
                    filters.categories.length === 0
                      ? 'text-[#070709]/65'
                      : 'text-[#F4F2ED]/55'
                  }`}
                >
                  {departmentScopedProducts.length} pieces
                </span>
              </div>
            </button>

            {visualCategoryPills.map((pill, idx) => {
              const active = filters.categories.includes(pill.category);
              return (
                <button
                  key={pill.category}
                  type="button"
                  onClick={() =>
                    handleVisualCategoryClick(pill.category, idx + 1)
                  }
                  className={`anshe-tactile-ring shrink-0 h-14 pl-2 pr-4 rounded-2xl border flex items-center gap-3 transition-all cursor-pointer ${
                    active
                      ? 'bg-[#8FA86F] border-[#8FA86F] text-[#070709]'
                      : 'bg-[#0E0F14] border-white/12 text-[#F4F2ED] hover:border-white/35'
                  }`}
                >
                  <div className="w-10 h-10 rounded-xl overflow-hidden bg-[#161822] shrink-0 border border-white/10">
                    <img
                      src={pill.thumbnail}
                      alt={pill.category}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover object-top"
                    />
                  </div>
                  <div className="text-left">
                    <span className="block text-xs font-semibold whitespace-nowrap">
                      {pill.category}
                    </span>
                    <span
                      className={`block text-[10px] tabular-nums ${
                        active ? 'text-[#070709]/75' : 'text-[#F4F2ED]/55'
                      }`}
                    >
                      {pill.count} {pill.count === 1 ? 'item' : 'items'}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Active Filter Chips */}
        {activeChips.length > 0 && (
          <div className="py-4 flex items-center flex-wrap gap-2">
            {activeChips.map((chip) => (
              <button
                key={chip.key}
                type="button"
                onClick={() => {
                  playSound('dialSelect', { step: 1 });
                  triggerHaptic('selection');
                  chip.onRemove();
                }}
                className="anshe-btn anshe-tactile-ring h-8 px-3 rounded-full bg-[#0E0F14] border border-white/15 text-xs font-medium text-[#F4F2ED] inline-flex items-center gap-1.5 hover:border-[#8FA86F] cursor-pointer"
              >
                <span>{chip.label}</span>
                <X className="w-3.5 h-3.5 text-[#F4F2ED]/60" />
              </button>
            ))}

            <button
              type="button"
              onClick={clearAllFilters}
              className="text-xs font-semibold text-[#8FA86F] hover:text-[#C5AA82] px-2 py-1 cursor-pointer"
            >
              Clear All
            </button>
          </div>
        )}

        {/* Sidebar + Storefront Shelves or Paginated Grid */}
        <div className="mt-6 flex items-start gap-8">
          <FilterPanel
            allProducts={products}
            filters={filters}
            setFilters={setFilters}
            onClearAll={clearAllFilters}
            mobileOpen={mobileFiltersOpen}
            onMobileClose={() => setMobileFiltersOpen(false)}
            resultCount={filteredProducts.length}
          />

          <div ref={gridRef} className="flex-1 min-w-0">
            {filteredProducts.length === 0 ? (
              <div className="bg-[#0E0F14] border border-white/10 rounded-3xl p-10 sm:p-14 text-center">
                <p className="font-editorial text-3xl text-[#F4F2ED]">
                  No pieces match your current selection.
                </p>
                <p className="mt-2 text-sm text-[#F4F2ED]/65 max-w-md mx-auto">
                  Adjust your department, size, colour, or price filters to
                  explore the rest of the ANSHE winter mall.
                </p>
                <button
                  type="button"
                  onClick={clearAllFilters}
                  className="anshe-btn mt-6 h-11 px-7 rounded-full bg-[#F4F2ED] hover:bg-[#C5AA82] text-[#070709] text-xs font-bold tracking-[0.14em] uppercase cursor-pointer"
                >
                  Clear All Filters
                </button>
              </div>
            ) : showOrganizedShelves && filters.department === 'All' ? (
              /* Structured Men / Women / Kids Department Storefront Shelves */
              <div className="space-y-12">
                {allMallDepartmentShelves.map((shelf, deptIdx) => (
                  <section key={shelf.department} className="space-y-4">
                    <div className="flex items-end justify-between gap-4 pb-3 border-b border-white/10">
                      <div>
                        <p className="font-tech-mono text-[11px] font-semibold tracking-[0.16em] uppercase text-[#8FA86F]">
                          Dedicated Storefront
                        </p>
                        <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#F4F2ED] mt-0.5">
                          {shelf.department}&apos;s Winter Edit{' '}
                          <span className="text-sm font-sans font-normal text-[#F4F2ED]/55 tabular-nums">
                            ({shelf.totalCount} unique items)
                          </span>
                        </h2>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          handleDepartmentSwitch(shelf.department, deptIdx + 1)
                        }
                        className="anshe-btn text-xs font-semibold tracking-[0.1em] uppercase text-[#8FA86F] hover:text-[#C5AA82] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                      >
                        <span>Shop All {shelf.department}</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
                      {shelf.previewItems.map((product, idx) => (
                        <ProductCard
                          key={product.id}
                          product={product}
                          priority={deptIdx === 0 && idx < 4}
                        />
                      ))}
                    </div>
                  </section>
                ))}
              </div>
            ) : showOrganizedShelves ? (
              /* Structured Category Shelves Inside Dedicated Men / Women / Kids Storefront */
              <div className="space-y-10">
                {categoryShelves.map((shelf, shelfIdx) => (
                  <section key={shelf.category} className="space-y-4">
                    <div className="flex items-end justify-between gap-4 pb-2.5 border-b border-white/10">
                      <div className="flex items-baseline gap-2.5">
                        <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#F4F2ED]">
                          {shelf.category}
                        </h2>
                        <span className="text-xs text-[#F4F2ED]/55 tabular-nums">
                          {shelf.totalCount}{' '}
                          {shelf.totalCount === 1 ? 'piece' : 'pieces'}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          handleVisualCategoryClick(
                            shelf.category,
                            shelfIdx + 1,
                          )
                        }
                        className="text-xs font-semibold tracking-[0.1em] uppercase text-[#8FA86F] hover:text-[#C5AA82] inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
                      >
                        <span>View All {shelf.totalCount}</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
                      {shelf.previewItems.map((product, idx) => (
                        <ProductCard
                          key={product.id}
                          product={product}
                          priority={shelfIdx === 0 && idx < 3}
                        />
                      ))}
                    </div>
                  </section>
                ))}
              </div>
            ) : (
              /* 24-Item Paginated Grid */
              <div className="space-y-6">
                {/* Results Range Header */}
                <div className="bg-[#0E0F14] border border-white/10 rounded-2xl px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <p className="text-[#F4F2ED]/75 font-medium tabular-nums">
                    Showing{' '}
                    <span className="font-semibold text-[#F4F2ED]">
                      {pageStartIndex + 1}–{pageEndIndex}
                    </span>{' '}
                    of{' '}
                    <span className="font-semibold text-[#F4F2ED]">
                      {filteredProducts.length}
                    </span>{' '}
                    results
                    {filters.department !== 'All'
                      ? ` in ${filters.department}`
                      : ' across Men, Women & Kids'}
                  </p>
                  <p className="text-[#F4F2ED]/55 tabular-nums">
                    Page {safePage} of {totalPages} · {PAGE_SIZE} per page
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-3 xl:grid-cols-4">
                  {paginatedProducts.map((product, idx) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      priority={idx < 6}
                    />
                  ))}
                </div>

                {/* Numbered Pagination Controls */}
                {totalPages > 1 && (
                  <nav
                    aria-label="Catalog Pagination"
                    className="pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4"
                  >
                    <p className="text-xs text-[#F4F2ED]/60 tabular-nums">
                      Showing {pageStartIndex + 1}–{pageEndIndex} of{' '}
                      {filteredProducts.length} pieces
                    </p>

                    <div className="inline-flex items-center flex-wrap justify-center gap-1.5">
                      <button
                        type="button"
                        disabled={safePage <= 1}
                        onClick={() => handlePageChange(safePage - 1)}
                        className="anshe-tactile-ring h-10 px-3.5 rounded-full bg-[#0E0F14] border border-white/14 text-xs font-semibold text-[#F4F2ED] hover:border-[#8FA86F] disabled:opacity-40 disabled:cursor-not-allowed inline-flex items-center gap-1 cursor-pointer"
                        aria-label="Previous page"
                      >
                        <ChevronLeft className="w-4 h-4" />
                        <span>Previous</span>
                      </button>

                      {getPaginationTokens(safePage, totalPages).map(
                        (token) =>
                          typeof token === 'string' ? (
                            <span
                              key={token}
                              className="w-8 h-10 inline-flex items-center justify-center text-xs text-[#F4F2ED]/45 select-none"
                              aria-hidden="true"
                            >
                              …
                            </span>
                          ) : (
                            <button
                              key={token}
                              type="button"
                              onClick={() => handlePageChange(token)}
                              aria-current={
                                token === safePage ? 'page' : undefined
                              }
                              aria-label={`Page ${token}`}
                              className={`anshe-tactile-ring min-w-[40px] h-10 px-2.5 rounded-full text-xs font-semibold tabular-nums transition-colors cursor-pointer ${
                                token === safePage
                                  ? 'bg-[#F4F2ED] text-[#070709] border border-[#F4F2ED]'
                                  : 'bg-[#0E0F14] border border-white/14 text-[#F4F2ED] hover:border-[#8FA86F]'
                              }`}
                            >
                              {token}
                            </button>
                          ),
                      )}

                      <button
                        type="button"
                        disabled={safePage >= totalPages}
                        onClick={() => handlePageChange(safePage + 1)}
                        className="anshe-tactile-ring h-10 px-3.5 rounded-full bg-[#0E0F14] border border-white/14 text-xs font-semibold text-[#F4F2ED] hover:border-[#8FA86F] disabled:opacity-40 disabled:cursor-not-allowed inline-flex items-center gap-1 cursor-pointer"
                        aria-label="Next page"
                      >
                        <span>Next</span>
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  </nav>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
