import React, { useMemo, useRef } from 'react';
import { X } from 'lucide-react';
import {
  ALL_COLOURS,
  ALL_DEPARTMENTS,
  ALL_FILTER_CATEGORIES,
  ALL_FITS,
  ALL_MATERIALS,
  ALL_SIZES,
  APPAREL_SIZES,
  COLOUR_HEX_MAP,
  FilterCategory,
  FOOTWEAR_SIZES,
  KIDS_SIZES,
  MallDepartmentFilter,
  MAX_PRICE,
  MIN_PRICE,
  Product,
  ProductColourName,
  ProductFit,
  ProductMaterial,
  ProductSize,
} from '../data/products';
import {
  formatINR,
  ShopFilterState,
  useStore,
} from '../context/StoreContext';

interface FilterPanelProps {
  allProducts: Product[];
  filters: ShopFilterState;
  setFilters: React.Dispatch<React.SetStateAction<ShopFilterState>>;
  onClearAll: () => void;
  mobileOpen: boolean;
  onMobileClose: () => void;
  resultCount: number;
}

function toggleArrayValue<T>(arr: T[], value: T): T[] {
  return arr.includes(value)
    ? arr.filter((item) => item !== value)
    : [...arr, value];
}

export function FilterPanel({
  allProducts,
  filters,
  setFilters,
  onClearAll,
  mobileOpen,
  onMobileClose,
  resultCount,
}: FilterPanelProps) {
  const { playSound, triggerHaptic } = useStore();
  const lastSliderTickRef = useRef(0);

  const counts = useMemo(() => {
    const departmentCounts: Record<MallDepartmentFilter, number> = {
      All: allProducts.length,
      Men: 0,
      Women: 0,
      Kids: 0,
    };

    const categoryCounts = Object.fromEntries(
      ALL_FILTER_CATEGORIES.map((c) => [c, 0]),
    ) as Record<FilterCategory, number>;

    const sizeCounts = Object.fromEntries(
      ALL_SIZES.map((s) => [s, 0]),
    ) as Record<Exclude<ProductSize, 'One Size'>, number>;

    const colourCounts = Object.fromEntries(
      ALL_COLOURS.map((c) => [c, 0]),
    ) as Record<ProductColourName, number>;

    const fitCounts = Object.fromEntries(
      ALL_FITS.map((f) => [f, 0]),
    ) as Record<ProductFit, number>;

    const materialCounts = Object.fromEntries(
      ALL_MATERIALS.map((m) => [m, 0]),
    ) as Record<ProductMaterial, number>;

    let inStockCount = 0;
    let outOfStockCount = 0;

    allProducts.forEach((p) => {
      if (p.departments.includes('Men')) departmentCounts.Men += 1;
      if (p.departments.includes('Women')) departmentCounts.Women += 1;
      if (p.departments.includes('Kids')) departmentCounts.Kids += 1;

      const deptMatches =
        filters.department === 'All' ||
        p.departments.includes(filters.department);
      if (!deptMatches) return;

      categoryCounts[p.category] += 1;
      if (p.winterEssential) categoryCounts['Winter Essentials'] += 1;

      ALL_SIZES.forEach((sz) => {
        if (p.sizes.includes(sz)) sizeCounts[sz] += 1;
      });
      p.colours.forEach((c) => {
        colourCounts[c.name] += 1;
      });
      fitCounts[p.fit] += 1;
      materialCounts[p.material] += 1;
      if (p.secondaryMaterial) materialCounts[p.secondaryMaterial] += 1;

      if (p.inStock) inStockCount += 1;
      else outOfStockCount += 1;
    });

    return {
      departmentCounts,
      categoryCounts,
      sizeCounts,
      colourCounts,
      fitCounts,
      materialCounts,
      inStockCount,
      outOfStockCount,
    };
  }, [allProducts, filters.department]);

  const handleToggle = (
    updater: (prev: ShopFilterState) => ShopFilterState,
    step?: number,
  ) => {
    playSound('dialSelect', { step });
    triggerHaptic('selection');
    setFilters(updater);
  };

  const handleSliderTick = () => {
    const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
    if (now - lastSliderTickRef.current < 110) return;
    lastSliderTickRef.current = now;
    playSound('dialSelect', { step: 2, intensity: 0.7 });
    triggerHaptic('light');
  };

  const minPercent =
    ((filters.priceRange[0] - MIN_PRICE) / (MAX_PRICE - MIN_PRICE)) * 100;
  const maxPercent =
    ((filters.priceRange[1] - MIN_PRICE) / (MAX_PRICE - MIN_PRICE)) * 100;

  const activeSizeGroups = [
    {
      label: 'Apparel',
      items: APPAREL_SIZES.filter((sz) => counts.sizeCounts[sz] > 0),
    },
    {
      label: 'Kids',
      items: KIDS_SIZES.filter((sz) => counts.sizeCounts[sz] > 0),
    },
    {
      label: 'Footwear',
      items: FOOTWEAR_SIZES.filter((sz) => counts.sizeCounts[sz] > 0),
    },
  ].filter((g) => g.items.length > 0);

  const availableColours = ALL_COLOURS.filter(
    (c) => counts.colourCounts[c] > 0 || filters.colours.includes(c),
  );

  const availableFits = ALL_FITS.filter(
    (f) => counts.fitCounts[f] > 0 || filters.fits.includes(f),
  );

  const availableMaterials = ALL_MATERIALS.filter(
    (m) => counts.materialCounts[m] > 0 || filters.materials.includes(m),
  );

  const filterBody = (
    <div className="space-y-6">
      {/* Department */}
      <section>
        <h3 className="text-[11px] font-semibold tracking-[0.16em] uppercase text-[#F4F2ED]/55 mb-2.5">
          Department
        </h3>
        <div className="grid grid-cols-2 gap-1.5">
          {ALL_DEPARTMENTS.map((dept, idx) => {
            const active = filters.department === dept;
            return (
              <button
                key={dept}
                type="button"
                onClick={() =>
                  handleToggle(
                    (prev) => ({
                      ...prev,
                      department: dept,
                    }),
                    idx,
                  )
                }
                className={`h-9 px-2.5 rounded-lg text-xs font-medium flex items-center justify-between transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#F4F2ED] text-[#070709]'
                    : 'bg-white/[0.06] text-[#F4F2ED]/85 hover:bg-white/[0.12]'
                }`}
              >
                <span>{dept}</span>
                <span className="text-[10px] opacity-65 tabular-nums">
                  {counts.departmentCounts[dept]}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Category */}
      <section className="pt-4 border-t border-white/10">
        <h3 className="text-[11px] font-semibold tracking-[0.16em] uppercase text-[#F4F2ED]/55 mb-2.5">
          Category
        </h3>
        <div className="space-y-1">
          {ALL_FILTER_CATEGORIES.map((cat, idx) => {
            const active = filters.categories.includes(cat);
            return (
              <button
                key={cat}
                type="button"
                onClick={() =>
                  handleToggle(
                    (prev) => ({
                      ...prev,
                      categories: toggleArrayValue(prev.categories, cat),
                    }),
                    idx,
                  )
                }
                className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#8FA86F] text-[#070709] font-semibold'
                    : 'text-[#F4F2ED]/80 hover:bg-white/[0.06]'
                }`}
              >
                <span className="truncate">{cat}</span>
                <span
                  className={`tabular-nums text-[11px] ${
                    active ? 'text-[#070709]/80' : 'text-[#F4F2ED]/45'
                  }`}
                >
                  {counts.categoryCounts[cat]}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Price Dual-Range Slider */}
      <section className="pt-4 border-t border-white/10">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-[11px] font-semibold tracking-[0.16em] uppercase text-[#F4F2ED]/55">
            Price Range
          </h3>
          <span className="text-xs font-medium text-[#F4F2ED] tabular-nums">
            {formatINR(filters.priceRange[0])} – {formatINR(filters.priceRange[1])}
          </span>
        </div>

        <div className="relative h-7 flex items-center">
          <div className="w-full h-1.5 bg-white/15 rounded-full relative">
            <div
              className="absolute h-full bg-[#8FA86F] rounded-full"
              style={{
                left: `${minPercent}%`,
                right: `${100 - maxPercent}%`,
              }}
            />
          </div>

          <input
            type="range"
            min={MIN_PRICE}
            max={MAX_PRICE}
            step={100}
            value={filters.priceRange[0]}
            onChange={(e) => {
              const nextMin = Math.min(
                Number(e.target.value),
                filters.priceRange[1] - 500,
              );
              handleSliderTick();
              setFilters((prev) => ({
                ...prev,
                priceRange: [nextMin, prev.priceRange[1]],
              }));
            }}
            aria-label="Minimum price in INR"
            className="anshe-range-input absolute inset-x-0 w-full h-7"
          />

          <input
            type="range"
            min={MIN_PRICE}
            max={MAX_PRICE}
            step={100}
            value={filters.priceRange[1]}
            onChange={(e) => {
              const nextMax = Math.max(
                Number(e.target.value),
                filters.priceRange[0] + 500,
              );
              handleSliderTick();
              setFilters((prev) => ({
                ...prev,
                priceRange: [prev.priceRange[0], nextMax],
              }));
            }}
            aria-label="Maximum price in INR"
            className="anshe-range-input absolute inset-x-0 w-full h-7"
          />
        </div>
      </section>

      {/* Size */}
      {activeSizeGroups.length > 0 && (
        <section className="pt-4 border-t border-white/10 space-y-3">
          <h3 className="text-[11px] font-semibold tracking-[0.16em] uppercase text-[#F4F2ED]/55">
            Size
          </h3>
          {activeSizeGroups.map((group) => (
            <div key={group.label} className="space-y-1.5">
              <p className="text-[10px] font-semibold tracking-[0.12em] uppercase text-[#F4F2ED]/40">
                {group.label}
              </p>
              <div className="grid grid-cols-3 gap-1.5">
                {group.items.map((sz, idx) => {
                  const active = filters.sizes.includes(sz);
                  return (
                    <button
                      key={sz}
                      type="button"
                      onClick={() =>
                        handleToggle(
                          (prev) => ({
                            ...prev,
                            sizes: toggleArrayValue(prev.sizes, sz),
                          }),
                          idx,
                        )
                      }
                      className={`h-8 px-2 rounded-lg text-[11px] font-medium flex items-center justify-between transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#F4F2ED] text-[#070709]'
                          : 'bg-white/[0.06] text-[#F4F2ED]/85 hover:bg-white/[0.12]'
                      }`}
                    >
                      <span className="truncate">{sz}</span>
                      <span className="text-[10px] opacity-65 tabular-nums">
                        {counts.sizeCounts[sz]}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </section>
      )}

      {/* Colour */}
      <section className="pt-4 border-t border-white/10">
        <h3 className="text-[11px] font-semibold tracking-[0.16em] uppercase text-[#F4F2ED]/55 mb-2.5">
          Colour
        </h3>
        <div className="grid grid-cols-2 gap-1.5 max-h-56 overflow-y-auto pr-1">
          {availableColours.map((col, idx) => {
            const active = filters.colours.includes(col);
            return (
              <button
                key={col}
                type="button"
                onClick={() =>
                  handleToggle(
                    (prev) => ({
                      ...prev,
                      colours: toggleArrayValue(prev.colours, col),
                    }),
                    idx,
                  )
                }
                title={col}
                className={`h-9 px-2 rounded-lg text-[11px] flex items-center justify-between transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#8FA86F] text-[#070709] font-medium'
                    : 'bg-white/[0.06] text-[#F4F2ED]/85 hover:bg-white/[0.12]'
                }`}
              >
                <span className="flex items-center gap-1.5 truncate">
                  <span
                    className="w-3 h-3 rounded-full border border-white/25 shrink-0"
                    style={{ backgroundColor: COLOUR_HEX_MAP[col] }}
                  />
                  <span className="truncate">{col}</span>
                </span>
                <span className="text-[10px] opacity-70 tabular-nums shrink-0 ml-1">
                  {counts.colourCounts[col]}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Fit */}
      <section className="pt-4 border-t border-white/10">
        <h3 className="text-[11px] font-semibold tracking-[0.16em] uppercase text-[#F4F2ED]/55 mb-2.5">
          Fit
        </h3>
        <div className="flex flex-wrap gap-1.5">
          {availableFits.map((fit, idx) => {
            const active = filters.fits.includes(fit);
            return (
              <button
                key={fit}
                type="button"
                onClick={() =>
                  handleToggle(
                    (prev) => ({
                      ...prev,
                      fits: toggleArrayValue(prev.fits, fit),
                    }),
                    idx,
                  )
                }
                className={`px-3 py-1.5 rounded-full text-xs transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#8FA86F] text-[#070709] font-medium'
                    : 'bg-white/[0.06] text-[#F4F2ED]/85 hover:bg-white/[0.12]'
                }`}
              >
                {fit} ({counts.fitCounts[fit]})
              </button>
            );
          })}
        </div>
      </section>

      {/* Material */}
      <section className="pt-4 border-t border-white/10">
        <h3 className="text-[11px] font-semibold tracking-[0.16em] uppercase text-[#F4F2ED]/55 mb-2.5">
          Material
        </h3>
        <div className="space-y-1 max-h-48 overflow-y-auto pr-1">
          {availableMaterials.map((mat, idx) => {
            const active = filters.materials.includes(mat);
            return (
              <button
                key={mat}
                type="button"
                onClick={() =>
                  handleToggle(
                    (prev) => ({
                      ...prev,
                      materials: toggleArrayValue(prev.materials, mat),
                    }),
                    idx,
                  )
                }
                className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#8FA86F] text-[#070709] font-semibold'
                    : 'text-[#F4F2ED]/80 hover:bg-white/[0.06]'
                }`}
              >
                <span>{mat}</span>
                <span className="text-[11px] opacity-70 tabular-nums">
                  {counts.materialCounts[mat]}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Availability */}
      <section className="pt-4 border-t border-white/10">
        <h3 className="text-[11px] font-semibold tracking-[0.16em] uppercase text-[#F4F2ED]/55 mb-2.5">
          Availability
        </h3>
        <div className="space-y-1">
          <button
            type="button"
            onClick={() =>
              handleToggle(
                (prev) => ({
                  ...prev,
                  availability: toggleArrayValue(prev.availability, 'in-stock'),
                }),
                0,
              )
            }
            className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs transition-colors cursor-pointer ${
              filters.availability.includes('in-stock')
                ? 'bg-[#8FA86F] text-[#070709] font-semibold'
                : 'text-[#F4F2ED]/80 hover:bg-white/[0.06]'
            }`}
          >
            <span>In Stock</span>
            <span className="text-[11px] opacity-70 tabular-nums">
              {counts.inStockCount}
            </span>
          </button>
          <button
            type="button"
            onClick={() =>
              handleToggle(
                (prev) => ({
                  ...prev,
                  availability: toggleArrayValue(
                    prev.availability,
                    'out-of-stock',
                  ),
                }),
                1,
              )
            }
            className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs transition-colors cursor-pointer ${
              filters.availability.includes('out-of-stock')
                ? 'bg-[#8FA86F] text-[#070709] font-semibold'
                : 'text-[#F4F2ED]/80 hover:bg-white/[0.06]'
            }`}
          >
            <span>Out of Stock</span>
            <span className="text-[11px] opacity-70 tabular-nums">
              {counts.outOfStockCount}
            </span>
          </button>
        </div>
      </section>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 xl:w-72 shrink-0">
        <div className="sticky top-22 bg-[#0E0F14] border border-white/10 rounded-2xl p-5 max-h-[calc(100vh-7rem)] overflow-y-auto text-[#F4F2ED]">
          <div className="flex items-center justify-between pb-3 mb-4 border-b border-white/10">
            <h2 className="text-xs font-semibold tracking-[0.16em] uppercase text-[#F4F2ED]">
              FILTER
            </h2>
            <button
              type="button"
              onClick={onClearAll}
              className="text-xs font-medium text-[#8FA86F] hover:text-[#C5AA82] cursor-pointer"
            >
              Clear All
            </button>
          </div>
          {filterBody}
        </div>
      </aside>

      {/* Mobile Bottom Sheet Filter Drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden flex flex-col justify-end"
          role="dialog"
          aria-modal="true"
          aria-label="Product Filters"
        >
          <div
            className="fixed inset-0 bg-[#070709]/80"
            onClick={() => {
              playSound('panelClose');
              triggerHaptic('light');
              onMobileClose();
            }}
          />
          <div className="relative anshe-glass-dark text-[#F4F2ED] rounded-t-3xl max-h-[88dvh] flex flex-col">
            <div className="flex items-center justify-between px-5 py-4 border-b border-white/10">
              <div className="flex items-center gap-3">
                <h2 className="text-xs font-semibold tracking-[0.16em] uppercase text-[#F4F2ED]">
                  FILTER
                </h2>
                <button
                  type="button"
                  onClick={onClearAll}
                  className="text-xs font-medium text-[#8FA86F] cursor-pointer"
                >
                  Clear All
                </button>
              </div>
              <button
                type="button"
                onClick={() => {
                  playSound('panelClose');
                  triggerHaptic('light');
                  onMobileClose();
                }}
                className="w-10 h-10 rounded-full flex items-center justify-center text-[#F4F2ED] hover:bg-white/10 cursor-pointer"
                aria-label="Close filters"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 overflow-y-auto flex-1">{filterBody}</div>

            <div className="p-4 border-t border-white/10 bg-[#0B0B0F]/95 pb-safe">
              <button
                type="button"
                onClick={() => {
                  playSound('panelClose');
                  triggerHaptic('transition');
                  onMobileClose();
                }}
                className="anshe-btn anshe-tactile-ring w-full h-12 rounded-full bg-[#F4F2ED] hover:bg-[#C5AA82] text-[#070709] text-xs font-bold tracking-[0.14em] uppercase cursor-pointer"
              >
                Apply Filters ({resultCount}{' '}
                {resultCount === 1 ? 'Piece' : 'Pieces'})
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
