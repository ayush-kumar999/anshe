import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Eye,
  Heart,
  ShoppingBag,
  Sparkles,
  Star,
} from 'lucide-react';
import {
  Product,
  ProductColourName,
  ProductSize,
} from '../data/products';
import { getProductThemeSpec, OraThemeSpec } from '../data/editions';
import { formatINR, useStore } from '../context/StoreContext';
import { ProductImage } from './ProductImage';

interface HeroApparelStageProps {
  products: Product[];
  activeSlotIndex: number;
  onSelectSlot: (idx: number) => void;
  scrollProgress: number;
}

export function HeroApparelStage({
  products,
  activeSlotIndex,
  onSelectSlot,
  scrollProgress,
}: HeroApparelStageProps) {
  const { addToCart, navigateTo, openQuickView, playSound, triggerHaptic } =
    useStore();
  const stageRef = useRef<HTMLDivElement | null>(null);
  const [pointerTilt, setPointerTilt] = useState({ rx: 0, ry: 0 });
  const [selectedColours, setSelectedColours] = useState<
    Record<string, ProductColourName>
  >({});
  const [selectedSizes, setSelectedSizes] = useState<
    Record<string, ProductSize>
  >({});

  const safeSlot = Math.max(0, Math.min(products.length - 1, activeSlotIndex));
  const activeProduct = products[safeSlot];

  const activeColour: ProductColourName =
    (activeProduct && selectedColours[activeProduct.id]) ||
    activeProduct?.colours[0]?.name ||
    'Jet Black';
  const activeSize: ProductSize =
    (activeProduct && selectedSizes[activeProduct.id]) ||
    activeProduct?.sizes[1] ||
    activeProduct?.sizes[0] ||
    'M';

  const activeTheme = useMemo(
    () =>
      activeProduct
        ? getProductThemeSpec(activeProduct, activeColour)
        : undefined,
    [activeColour, activeProduct],
  );

  if (!activeProduct || !activeTheme) return null;

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse') return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / Math.max(1, rect.width) - 0.5;
    const ny = (e.clientY - rect.top) / Math.max(1, rect.height) - 0.5;
    setPointerTilt({ rx: -ny * 8, ry: nx * 10 });
  };

  const getOrigin = () => {
    const rect = stageRef.current?.getBoundingClientRect();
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
    <div
      ref={stageRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={() => setPointerTilt({ rx: 0, ry: 0 })}
      className="relative w-full h-[460px] sm:h-[540px] lg:h-[600px] flex items-center justify-center select-none"
      style={{ perspective: '1400px' }}
    >
      {/* Dynamic Garment Colour Ambient Spotlight */}
      <div
        className="pointer-events-none absolute inset-4 rounded-full transition-all duration-700"
        style={{
          background: `radial-gradient(circle at 50% 45%, ${activeTheme.glowRgba} 0%, ${activeTheme.secondaryGlowRgba} 40%, transparent 72%)`,
        }}
        aria-hidden="true"
      />

      {/* Scroll-Driven Stacked Apparel Cards (Previous / Active / Next real garments) */}
      <div className="relative w-[275px] sm:w-[340px] lg:w-[380px] h-[390px] sm:h-[465px] lg:h-[520px]">
        {products.map((item, idx) => {
          const offset = idx - safeSlot;
          const isCurrent = idx === safeSlot;
          const itemColour =
            selectedColours[item.id] ?? item.colours[0]?.name ?? 'Jet Black';

          // Scroll-coupled vertical parallax travel
          const scrollShiftY = scrollProgress * -110 * (1 + Math.abs(offset) * 0.25);
          const translateY = offset * 42 + scrollShiftY;
          const translateX = offset * 44;
          const scale = isCurrent ? 1 : Math.max(0.78, 0.9 - Math.abs(offset) * 0.08);
          const rotZ = offset * 4.5 + (isCurrent ? scrollProgress * -3 : 0);
          const zIndex = 30 - Math.abs(offset) * 5;
          const opacity = isCurrent ? 1 : Math.max(0.22, 0.56 - Math.abs(offset) * 0.18);

          return (
            <div
              key={item.id}
              onClick={() => {
                if (!isCurrent) {
                  playSound('dialSelect', { step: idx });
                  triggerHaptic('selection');
                  onSelectSlot(idx);
                }
              }}
              style={{
                zIndex,
                opacity,
                transform: `translate3d(${translateX}px, ${translateY}px, ${
                  isCurrent ? 0 : -Math.abs(offset) * 70
                }px) scale(${scale}) rotateZ(${rotZ}deg) ${
                  isCurrent
                    ? `rotateX(${pointerTilt.rx}deg) rotateY(${pointerTilt.ry}deg)`
                    : ''
                }`,
                borderColor: isCurrent ? `${activeTheme.accentHex}70` : undefined,
              }}
              className={`absolute inset-0 rounded-[28px] overflow-hidden border bg-[#0E0F15] shadow-[0_32px_90px_-20px_rgba(0,0,0,0.95)] transition-all duration-500 ease-out ${
                isCurrent ? 'cursor-default' : 'cursor-pointer hover:opacity-85'
              }`}
            >
              <ProductImage
                product={item}
                selectedColour={itemColour}
                aspectClassName="w-full h-full"
                priority={idx < 2}
                className="w-full h-full"
              />

              {/* Dark Vignette Blending */}
              <div
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#070709] via-[#070709]/25 to-transparent"
                aria-hidden="true"
              />
            </div>
          );
        })}

        {/* Floating Top-Left Garment Thermal/Fabric Spec Tag ("Hawa Mein Detail") */}
        <div
          className="hidden sm:flex flex-col gap-1 anshe-glass-dark rounded-2xl px-3.5 py-2.5 border border-white/15 shadow-2xl absolute -left-14 top-9 z-40 max-w-[205px] transition-all duration-500"
          style={{
            borderColor: `${activeTheme.accentHex}55`,
            transform: `translate3d(0, ${scrollProgress * -28}px, 30px)`,
          }}
        >
          <span
            className="font-tech-mono text-[10px] tracking-[0.16em] uppercase"
            style={{ color: activeTheme.accentHex }}
          >
            {activeProduct.departments[0]} · {activeProduct.material}
          </span>
          <span className="text-xs font-semibold text-[#F4F2ED] leading-snug">
            {activeProduct.specTag}
          </span>
        </div>

        {/* Floating Top-Right Interactive Colour Swatches */}
        <div
          className="anshe-glass-dark rounded-full px-3 py-2 border border-white/15 shadow-xl absolute -right-2 sm:-right-8 top-4 z-40 flex items-center gap-1.5 transition-all duration-500"
          style={{
            transform: `translate3d(0, ${scrollProgress * -18}px, 30px)`,
          }}
        >
          {activeProduct.colours.map((col, idx) => {
            const active = activeColour === col.name;
            return (
              <button
                key={col.name}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  playSound('dialSelect', { step: idx });
                  triggerHaptic('selection');
                  setSelectedColours((prev) => ({
                    ...prev,
                    [activeProduct.id]: col.name,
                  }));
                }}
                title={col.name}
                aria-label={`Preview ${activeProduct.name} in ${col.name}`}
                aria-pressed={active}
                className={`w-4 h-4 rounded-full border cursor-pointer transition-transform ${
                  active
                    ? 'ring-2 ring-[#F4F2ED] ring-offset-1 ring-offset-[#0B0B10] scale-115 border-white/50'
                    : 'border-white/25 hover:scale-110'
                }`}
                style={{ backgroundColor: col.hex }}
              />
            );
          })}
        </div>

        {/* Floating Bottom Direct-Purchase Dock Right Over the Active Garment */}
        <div
          className="anshe-glass-dark rounded-2xl p-3.5 sm:p-4 border border-white/15 shadow-2xl absolute inset-x-3 bottom-3 z-40 space-y-2.5 transition-all duration-500"
          style={{
            borderColor: `${activeTheme.accentHex}45`,
          }}
        >
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <p
                className="font-tech-mono text-[10px] tracking-[0.14em] uppercase truncate"
                style={{ color: activeTheme.accentHex }}
              >
                {activeProduct.styleCode} · {activeColour}
              </p>
              <h3 className="font-editorial text-lg sm:text-xl font-semibold text-[#F4F2ED] truncate leading-tight">
                {activeProduct.name}
              </h3>
            </div>
            <span className="text-sm sm:text-base font-bold text-[#F4F2ED] tabular-nums shrink-0">
              {formatINR(activeProduct.price)}
            </span>
          </div>

          {activeProduct.sizeRequired && (
            <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
              {activeProduct.sizes.slice(0, 5).map((sz) => {
                const chosen = activeSize === sz;
                return (
                  <button
                    key={sz}
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      playSound('dialSelect', { step: 2 });
                      triggerHaptic('selection');
                      setSelectedSizes((prev) => ({
                        ...prev,
                        [activeProduct.id]: sz,
                      }));
                    }}
                    className={`h-6 px-2 rounded text-[10px] font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                      chosen
                        ? 'bg-[#F4F2ED] text-[#070709]'
                        : 'bg-white/[0.08] text-[#F4F2ED]/75 hover:bg-white/18'
                    }`}
                  >
                    {sz}
                  </button>
                );
              })}
            </div>
          )}

          <div className="flex items-center gap-2 pt-0.5">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                addToCart(
                  activeProduct.id,
                  activeSize,
                  activeColour,
                  1,
                  true,
                  getOrigin(),
                );
              }}
              style={{ backgroundColor: activeTheme.accentHex }}
              className="anshe-btn anshe-tactile-ring flex-1 h-9 px-3 rounded-full text-[#070709] text-[10px] font-bold tracking-[0.1em] uppercase inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>Add to Bag</span>
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                openQuickView(activeProduct.id, getOrigin());
              }}
              aria-label={`Quick view ${activeProduct.name}`}
              className="anshe-btn w-9 h-9 rounded-full bg-white/[0.08] hover:bg-white/18 border border-white/15 flex items-center justify-center text-[#F4F2ED] cursor-pointer shrink-0"
            >
              <Eye className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                navigateTo('product', {
                  productId: activeProduct.id,
                  origin: getOrigin(),
                });
              }}
              aria-label={`View details for ${activeProduct.name}`}
              className="anshe-btn h-9 px-3 rounded-full bg-white/[0.08] hover:bg-white/18 border border-white/15 text-[#F4F2ED] text-[10px] font-semibold tracking-[0.08em] uppercase inline-flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0"
            >
              <span>Details</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

interface ShowcaseGarmentConveyorProps {
  items: Product[];
  activeIndex: number;
  continuousIndex: number;
  selectedColour: ProductColourName;
  selectedSize: ProductSize;
  wishlisted: boolean;
  theme: OraThemeSpec;
  onSelectColour: (productId: string, colour: ProductColourName, idx?: number) => void;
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

export function ShowcaseGarmentConveyor({
  items,
  activeIndex,
  continuousIndex,
  selectedColour,
  selectedSize,
  wishlisted,
  theme,
  onSelectColour,
  onSelectSize,
  onToggleWishlist,
  onQuickView,
  onOpenDetail,
  onAddToBag,
}: ShowcaseGarmentConveyorProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const [pointerTilt, setPointerTilt] = useState({ rx: 0, ry: 0 });

  const activeProduct = items[activeIndex];
  if (!activeProduct) return null;

  const activeImageSrc =
    activeProduct.colourImages?.[selectedColour]?.src ??
    activeProduct.primaryImage;

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse') return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / Math.max(1, rect.width) - 0.5;
    const ny = (e.clientY - rect.top) / Math.max(1, rect.height) - 0.5;
    setPointerTilt({ rx: -ny * 5, ry: nx * 7 });
  };

  // Render [prev, current, next] so scroll motion smoothly glides actual garments vertically in & out
  const windowIndices = [activeIndex - 1, activeIndex, activeIndex + 1].filter(
    (idx) => idx >= 0 && idx < items.length,
  );

  return (
    <div
      ref={stageRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={() => setPointerTilt({ rx: 0, ry: 0 })}
      className="relative rounded-3xl border bg-[#0B0B10] overflow-hidden shadow-[0_32px_90px_-24px_rgba(0,0,0,0.92)] transition-colors duration-500"
      style={{
        borderColor: `${theme.accentHex}45`,
        perspective: '1400px',
      }}
    >
      {/* Dynamic Garment Ambient Radial Spotlight */}
      <div
        className="pointer-events-none absolute inset-0 transition-all duration-500"
        style={{
          background: `radial-gradient(circle at 50% 42%, ${theme.glowRgba} 0%, ${theme.secondaryGlowRgba} 38%, rgba(7, 7, 9, 0.96) 76%)`,
        }}
        aria-hidden="true"
      />

      {/* ORA-Style Vertical Garment Scroll Conveyor Viewport */}
      <div className="relative h-[470px] sm:h-[540px] lg:h-[590px] w-full overflow-hidden flex items-center justify-center px-4 sm:px-8 pt-12 pb-40 sm:pb-44">
        {windowIndices.map((idx) => {
          const item = items[idx];
          const isCurrent = idx === activeIndex;
          const delta = idx - continuousIndex;
          const clampedDelta = Math.max(-1.35, Math.min(1.35, delta));
          const dist = Math.abs(clampedDelta);

          const translateYPercent = clampedDelta * 96;
          const scale = Math.max(0.76, 1 - dist * 0.18);
          const rotZ = clampedDelta * -3.5;
          const opacity = Math.max(0, 1 - dist * 0.95);
          const itemColour = isCurrent
            ? selectedColour
            : item.colours[0]?.name ?? 'Jet Black';

          return (
            <div
              key={item.id}
              onClick={() => {
                if (isCurrent) {
                  onOpenDetail(
                    item.id,
                    stageRef.current?.getBoundingClientRect(),
                    activeImageSrc,
                  );
                }
              }}
              style={{
                zIndex: isCurrent ? 20 : 10,
                opacity,
                transform: `translate3d(0, ${translateYPercent}%, ${
                  isCurrent ? 0 : -dist * 90
                }px) scale(${scale}) rotateZ(${rotZ}deg) ${
                  isCurrent
                    ? `rotateX(${pointerTilt.rx}deg) rotateY(${pointerTilt.ry}deg)`
                    : ''
                }`,
                transition: 'opacity 180ms ease-out',
              }}
              className={`absolute w-[235px] sm:w-[295px] lg:w-[325px] aspect-[4/5] rounded-[26px] overflow-hidden border bg-[#12131A] shadow-[0_28px_80px_-18px_rgba(0,0,0,0.9)] ${
                isCurrent ? 'cursor-pointer' : 'pointer-events-none'
              }`}
            >
              <ProductImage
                product={item}
                selectedColour={itemColour}
                aspectClassName="w-full h-full"
                priority={isCurrent}
                className="w-full h-full"
              />
              <div
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#070709]/80 via-transparent to-[#070709]/25"
                aria-hidden="true"
              />
            </div>
          );
        })}

        {/* Top-Left Floating Garment Counter & Spec Callout ("Hawa Mein Detail") */}
        <div className="absolute top-3.5 left-3.5 sm:top-5 sm:left-5 z-30 flex flex-col gap-2 max-w-[62%] pointer-events-none">
          <div className="anshe-canvas-hud-dark inline-flex items-center gap-2 px-3 py-1.5 rounded-full w-fit">
            <Sparkles
              className="w-3 h-3 shrink-0"
              style={{ color: theme.accentHex }}
            />
            <span className="font-tech-mono text-[10px] tracking-[0.16em] uppercase text-[#F4F2ED] tabular-nums">
              Look {String(activeIndex + 1).padStart(2, '0')} /{' '}
              {String(items.length).padStart(2, '0')} ·{' '}
              {activeProduct.departments.join('/')}
            </span>
          </div>

          <div
            className="hidden sm:block anshe-glass-dark rounded-2xl px-3.5 py-2.5 border border-white/12 shadow-xl"
            style={{ borderColor: `${theme.accentHex}45` }}
          >
            <p
              className="font-tech-mono text-[10px] tracking-[0.14em] uppercase"
              style={{ color: theme.accentHex }}
            >
              {activeProduct.material} · {activeProduct.fit} Fit
            </p>
            <p className="text-xs font-medium text-[#F4F2ED]/90 mt-0.5">
              {activeProduct.specTag}
            </p>
          </div>
        </div>

        {/* Top-Right Floating Colour Swatches & Wishlist Heart */}
        <div className="absolute top-3.5 right-3.5 sm:top-5 sm:right-5 z-30 flex items-center gap-2">
          <div className="anshe-glass-dark rounded-full px-2.5 py-1.5 border border-white/15 flex items-center gap-1.5">
            {activeProduct.colours.map((col, idx) => {
              const chosen = selectedColour === col.name;
              return (
                <button
                  key={col.name}
                  type="button"
                  onClick={() => onSelectColour(activeProduct.id, col.name, idx)}
                  title={col.name}
                  aria-label={`Select colour ${col.name}`}
                  aria-pressed={chosen}
                  className={`w-4 h-4 sm:w-4.5 sm:h-4.5 rounded-full border cursor-pointer transition-transform ${
                    chosen
                      ? 'ring-2 ring-[#F4F2ED] ring-offset-1 ring-offset-[#0B0B10] scale-115 border-white/50'
                      : 'border-white/25 hover:scale-110'
                  }`}
                  style={{ backgroundColor: col.hex }}
                />
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => onToggleWishlist(activeProduct.id)}
            className="anshe-glass-dark w-9 h-9 sm:w-10 sm:h-10 rounded-full border border-white/15 hover:border-white/40 flex items-center justify-center cursor-pointer transition-transform hover:scale-105"
            aria-label={
              wishlisted
                ? `Remove ${activeProduct.name} from wishlist`
                : `Save ${activeProduct.name} to wishlist`
            }
          >
            <Heart
              className="w-4 h-4"
              strokeWidth={1.7}
              fill={wishlisted ? '#8FA86F' : 'none'}
              color={wishlisted ? '#8FA86F' : '#F4F2ED'}
            />
          </button>
        </div>

        {/* Bottom Floating Garment Details & Direct Shopping Module */}
        <div
          className="absolute inset-x-3 bottom-3 sm:inset-x-5 sm:bottom-5 z-30 anshe-glass-dark rounded-2xl p-3.5 sm:p-4 border border-white/15 shadow-2xl space-y-2.5"
          style={{ borderColor: `${theme.accentHex}45` }}
        >
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-[10px] font-tech-mono uppercase tracking-[0.14em]">
                <span style={{ color: theme.accentHex }}>
                  {activeProduct.styleCode}
                </span>
                <span className="text-[#F4F2ED]/40">·</span>
                <span className="text-[#F4F2ED]/75 truncate">
                  {selectedColour}
                </span>
                <span className="hidden sm:inline text-[#F4F2ED]/40">·</span>
                <span className="hidden sm:inline-flex items-center gap-1 text-[#F4F2ED]/85 tabular-nums">
                  <Star className="w-3 h-3 text-[#F59E0B]" fill="#F59E0B" />
                  {activeProduct.rating.toFixed(1)}
                </span>
              </div>

              <h3 className="font-editorial text-xl sm:text-2xl font-semibold text-[#F4F2ED] truncate leading-tight mt-0.5">
                {activeProduct.name}
              </h3>
            </div>

            <div className="text-right shrink-0">
              <p className="text-base sm:text-lg font-bold text-[#F4F2ED] tabular-nums">
                {formatINR(activeProduct.price)}
              </p>
              {activeProduct.originalPrice && (
                <p className="text-[11px] text-[#F4F2ED]/40 line-through tabular-nums">
                  {formatINR(activeProduct.originalPrice)}
                </p>
              )}
            </div>
          </div>

          {/* Interactive Size Selector Pills */}
          {activeProduct.sizeRequired && activeProduct.inStock && (
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pt-1 border-t border-white/10">
              <span className="font-tech-mono text-[10px] uppercase tracking-[0.14em] text-[#F4F2ED]/50 shrink-0 mr-1">
                Size
              </span>
              {activeProduct.sizes.map((sz) => {
                const chosen = selectedSize === sz;
                return (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => onSelectSize(activeProduct.id, sz)}
                    className={`h-7 min-w-[28px] px-2 rounded-lg text-[10px] font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                      chosen
                        ? 'bg-[#F4F2ED] text-[#070709]'
                        : 'bg-white/[0.08] text-[#F4F2ED]/75 hover:bg-white/[0.16]'
                    }`}
                  >
                    {sz}
                  </button>
                );
              })}
            </div>
          )}

          {/* Direct Shopping CTAs */}
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <button
              type="button"
              disabled={!activeProduct.inStock}
              onClick={() =>
                onAddToBag(
                  activeProduct,
                  selectedColour,
                  selectedSize,
                  stageRef.current?.getBoundingClientRect(),
                )
              }
              style={{ backgroundColor: theme.accentHex }}
              className="anshe-btn anshe-tactile-ring flex-1 min-h-[40px] px-4 rounded-full text-[#070709] text-xs font-bold tracking-[0.12em] uppercase inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap disabled:opacity-45"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>
                {activeProduct.inStock ? 'Add to Bag' : 'Out of Stock'}
              </span>
            </button>

            <button
              type="button"
              onClick={() =>
                onQuickView(
                  activeProduct.id,
                  stageRef.current?.getBoundingClientRect(),
                  activeImageSrc,
                )
              }
              className="anshe-btn anshe-tactile-ring min-h-[40px] px-3.5 rounded-full bg-white/[0.08] hover:bg-white/[0.16] border border-white/15 text-[#F4F2ED] text-[11px] font-semibold tracking-[0.08em] uppercase inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Quick View</span>
            </button>

            <button
              type="button"
              onClick={() =>
                onOpenDetail(
                  activeProduct.id,
                  stageRef.current?.getBoundingClientRect(),
                  activeImageSrc,
                )
              }
              className="anshe-btn anshe-tactile-ring min-h-[40px] px-3.5 rounded-full bg-white/[0.05] hover:bg-white/[0.14] border border-white/12 text-[#F4F2ED]/90 text-[11px] font-semibold tracking-[0.08em] uppercase inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <span>View Details</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
