import React, { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import {
  ArrowLeft,
  Heart,
  Minus,
  Plus,
  Ruler,
  ShoppingBag,
  Star,
  X,
} from 'lucide-react';
import {
  FOOTWEAR_SIZE_GUIDE_ROWS,
  KIDS_SIZE_GUIDE_ROWS,
  ProductColourName,
  ProductSize,
  SIZE_GUIDE_ROWS,
} from '../data/products';
import { formatINR, useStore } from '../context/StoreContext';
import { useScrollDepth } from '../hooks/useScrollDepth';
import { Product3DStage } from './Product3DStage';
import { ProductCard } from './ProductCard';

export function ProductDetail() {
  const {
    products,
    selectedProductId,
    navigateTo,
    closeProductDetail,
    spotlightUnfoldKey,
    reverseCloseTransition,
    addToCart,
    isWishlisted,
    toggleWishlist,
    playSound,
    triggerHaptic,
  } = useStore();

  const product = useMemo(
    () => products.find((p) => p.id === selectedProductId) ?? products[0],
    [products, selectedProductId],
  );

  const [selectedColour, setSelectedColour] = useState<ProductColourName>(
    product.colours[0]?.name ?? 'Jet Black',
  );
  const [selectedSize, setSelectedSize] = useState<ProductSize | null>(
    product.sizeRequired ? null : 'One Size',
  );
  const [quantity, setQuantity] = useState(1);
  const [sizeError, setSizeError] = useState(false);
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const stageColRef = useRef<HTMLDivElement | null>(null);
  const purchaseColRef = useRef<HTMLDivElement | null>(null);
  const pdpSplitRef = useRef<HTMLDivElement | null>(null);
  const relatedRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setSelectedColour(product.colours[0]?.name ?? 'Jet Black');
    setSelectedSize(product.sizeRequired ? null : 'One Size');
    setQuantity(1);
    setSizeError(false);
  }, [product]);

  // Step 3 (0.75s - 1.05s): 3D Z-depth Unfold Entrance
  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const splitEl = pdpSplitRef.current;
    const stageColEl = stageColRef.current;
    const purchaseColEl = purchaseColRef.current;
    if (!splitEl || !stageColEl || !purchaseColEl) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        stageColEl,
        {
          opacity: 0,
          z: -95,
          scale: 0.93,
          rotateY: -7,
          transformPerspective: 1400,
        },
        {
          opacity: 1,
          z: 0,
          scale: 1,
          rotateY: 0,
          duration: 0.4,
          ease: 'power3.out',
          force3D: true,
          clearProps: 'transform,opacity',
        },
      );

      const items = purchaseColEl.querySelectorAll('[data-pdp-unfold]');
      if (items.length > 0) {
        gsap.fromTo(
          items,
          { opacity: 0, y: 18 },
          {
            opacity: 1,
            y: 0,
            duration: 0.34,
            stagger: 0.045,
            delay: 0.06,
            ease: 'power3.out',
            force3D: true,
            clearProps: 'transform,opacity',
          },
        );
      }
    }, splitEl);

    return () => ctx.revert();
  }, [product.id, spotlightUnfoldKey]);

  // Reverse 3D Glass-Fold exit tilt while curtain closes
  useEffect(() => {
    if (!reverseCloseTransition) return;
    const splitEl = pdpSplitRef.current;
    if (!splitEl) return;
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      gsap.to(splitEl, {
        scale: 0.95,
        rotateX: 4,
        opacity: 0.35,
        transformPerspective: 1400,
        duration: 0.22,
        ease: 'power2.in',
        force3D: true,
      });
    }, splitEl);

    return () => ctx.revert();
  }, [reverseCloseTransition]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (sizeGuideOpen) {
        playSound('panelClose');
        triggerHaptic('light');
        setSizeGuideOpen(false);
        return;
      }
      closeProductDetail();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [closeProductDetail, playSound, sizeGuideOpen, triggerHaptic]);

  const relatedProducts = useMemo(() => {
    const sameDeptAndCat = products.filter(
      (p) =>
        p.id !== product.id &&
        p.category === product.category &&
        p.departments.some((d) => product.departments.includes(d)),
    );
    const sameDept = products.filter(
      (p) =>
        p.id !== product.id &&
        !sameDeptAndCat.includes(p) &&
        p.departments.some((d) => product.departments.includes(d)),
    );
    const others = products.filter(
      (p) =>
        p.id !== product.id &&
        !sameDeptAndCat.includes(p) &&
        !sameDept.includes(p),
    );
    const pool = [...sameDeptAndCat, ...sameDept, ...others];
    const picked: typeof pool = [];
    const seenImages = new Set<string>([product.primaryImage]);
    const seenSubs = new Set<string>();

    for (const cand of pool) {
      if (picked.length >= 4) break;
      if (!seenImages.has(cand.primaryImage) && !seenSubs.has(cand.subcategory)) {
        picked.push(cand);
        seenImages.add(cand.primaryImage);
        seenSubs.add(cand.subcategory);
      }
    }
    for (const cand of pool) {
      if (picked.length >= 4) break;
      if (!picked.includes(cand) && !seenImages.has(cand.primaryImage)) {
        picked.push(cand);
        seenImages.add(cand.primaryImage);
      }
    }
    return picked.length > 0 ? picked : pool.slice(0, 4);
  }, [products, product]);

  useScrollDepth(relatedRef, { selector: '[data-depth-card]', deps: [product.id] });

  const wishlisted = isWishlisted(product.id);

  const handleAdd = () => {
    if (!product.inStock) return;
    if (product.sizeRequired && !selectedSize) {
      playSound('panelOpen');
      triggerHaptic('light');
      setSizeError(true);
      return;
    }
    setSizeError(false);
    const rect = stageRef.current?.getBoundingClientRect();
    const imageSrc =
      product.colourImages?.[selectedColour]?.src ?? product.primaryImage;
    addToCart(
      product.id,
      selectedSize ?? 'One Size',
      selectedColour,
      quantity,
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
  };

  return (
    <main className="pt-22 pb-28 sm:pb-20 min-h-screen bg-[#070709] text-[#F4F2ED]">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8">
        {/* Back Breadcrumb */}
        <div className="py-4 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={closeProductDetail}
            className="anshe-btn anshe-tactile-ring inline-flex items-center gap-2 text-xs font-semibold tracking-[0.12em] uppercase text-[#F4F2ED]/80 hover:text-[#F4F2ED] cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Shop</span>
          </button>

          <span className="text-xs text-[#F4F2ED]/55">
            {product.departments.join(' / ')} · {product.category} · {product.fit} Fit
          </span>
        </div>

        {/* Main 2-Column PDP Split */}
        <div
          ref={pdpSplitRef}
          className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start anshe-3d-scene"
        >
          {/* Left: Interactive 3D Inspection Stage */}
          <div ref={stageColRef} className="lg:col-span-7 lg:sticky lg:top-22">
            <Product3DStage
              product={product}
              selectedColour={selectedColour}
              aspectClassName="aspect-[4/5] sm:aspect-[4/3]"
              stageRef={stageRef}
            />
          </div>

          {/* Right: Contiguous Purchase Module */}
          <div
            ref={purchaseColRef}
            className="lg:col-span-5 bg-[#0E0F14] border border-white/10 rounded-3xl p-6 sm:p-8 space-y-6"
          >
            <div data-pdp-unfold>
              <p className="font-tech-mono text-[11px] font-semibold tracking-[0.16em] uppercase text-[#8FA86F]">
                {product.departments.join(' / ')} · {product.subcategory}
                {product.newArrival ? ' · New Arrival' : ''}
                {!product.inStock ? ' · Out of Stock' : ''}
              </p>
              <h1 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#F4F2ED] mt-1">
                {product.name}
              </h1>

              <div className="mt-2 flex items-center flex-wrap gap-2 text-xs">
                <div className="inline-flex items-center gap-0.5 text-[#D8B467]">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className="w-3.5 h-3.5"
                      fill={i < Math.round(product.rating) ? '#D8B467' : 'none'}
                      strokeWidth={1.6}
                    />
                  ))}
                </div>
                <span className="font-semibold text-[#F4F2ED] tabular-nums">
                  {product.rating.toFixed(1)}
                </span>
                <span className="text-[#F4F2ED]/55 tabular-nums">
                  ({product.reviewCount} reviews)
                </span>
                <span aria-hidden="true" className="text-[#F4F2ED]/25">
                  ·
                </span>
                <span className="text-[#8FA86F] font-medium">
                  {product.specTag}
                </span>
              </div>

              <div className="mt-3 flex items-baseline gap-3">
                <span className="text-2xl font-semibold text-[#F4F2ED] tabular-nums">
                  {formatINR(product.price)}
                </span>
                {product.originalPrice && (
                  <span className="text-sm text-[#F4F2ED]/45 line-through tabular-nums">
                    {formatINR(product.originalPrice)}
                  </span>
                )}
                <span className="text-xs text-[#F4F2ED]/55">
                  Inclusive of taxes
                </span>
              </div>
            </div>

            <p
              data-pdp-unfold
              className="text-sm leading-relaxed text-[#F4F2ED]/75"
            >
              {product.description}
            </p>

            {/* Colour Selector */}
            <div data-pdp-unfold className="pt-4 border-t border-white/10">
              <div className="flex items-center justify-between mb-2.5">
                <span className="text-xs font-semibold tracking-[0.12em] uppercase text-[#F4F2ED]/65">
                  Colour
                </span>
                <span className="text-xs font-medium text-[#F4F2ED]">
                  {selectedColour}
                </span>
              </div>
              <div className="flex items-center gap-2.5 flex-wrap">
                {product.colours.map((col, idx) => {
                  const active = selectedColour === col.name;
                  return (
                    <button
                      key={col.name}
                      type="button"
                      onClick={() => {
                        playSound('dialSelect', { step: idx });
                        triggerHaptic('selection');
                        setSelectedColour(col.name);
                      }}
                      className={`anshe-tactile-ring h-10 px-3 rounded-full border flex items-center gap-2 text-xs font-medium transition-all cursor-pointer ${
                        active
                          ? 'border-[#8FA86F] bg-[#8FA86F]/15 text-[#F4F2ED]'
                          : 'border-white/14 bg-white/[0.05] text-[#F4F2ED]/80 hover:border-white/35'
                      }`}
                    >
                      <span
                        className="w-4 h-4 rounded-full border border-white/25"
                        style={{ backgroundColor: col.hex }}
                      />
                      <span>{col.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Size Selector */}
            <div data-pdp-unfold className="pt-4 border-t border-white/10">
              <div className="flex items-center justify-between mb-2.5">
                <span className="text-xs font-semibold tracking-[0.12em] uppercase text-[#F4F2ED]/65">
                  Size {product.sizeRequired ? '(Required)' : ''}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    playSound('panelOpen');
                    triggerHaptic('transition');
                    setSizeGuideOpen(true);
                  }}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#8FA86F] hover:text-[#C5AA82] cursor-pointer"
                >
                  <Ruler className="w-3.5 h-3.5" />
                  <span>Size Guide</span>
                </button>
              </div>

              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                {product.sizes.map((sz, idx) => {
                  const active = selectedSize === sz;
                  return (
                    <button
                      key={sz}
                      type="button"
                      disabled={!product.inStock}
                      onClick={() => {
                        playSound('dialSelect', { step: idx });
                        triggerHaptic('selection');
                        setSelectedSize(sz);
                        setSizeError(false);
                      }}
                      className={`anshe-tactile-ring h-11 rounded-xl text-xs font-semibold transition-colors cursor-pointer disabled:opacity-40 ${
                        active
                          ? 'bg-[#F4F2ED] text-[#070709]'
                          : 'bg-white/[0.06] text-[#F4F2ED] hover:bg-white/[0.14]'
                      }`}
                    >
                      {sz}
                    </button>
                  );
                })}
              </div>

              {sizeError && (
                <p
                  role="alert"
                  className="mt-2 text-xs font-medium text-[#F87171]"
                >
                  Please select a size before adding this piece to your bag.
                </p>
              )}
            </div>

            {/* Quantity & Primary Actions */}
            <div
              data-pdp-unfold
              className="pt-4 border-t border-white/10 space-y-3"
            >
              <div className="flex items-center gap-3">
                <div className="h-12 px-2 rounded-full bg-white/[0.06] border border-white/12 flex items-center gap-2">
                  <button
                    type="button"
                    disabled={!product.inStock || quantity <= 1}
                    onClick={() => {
                      playSound('quantityStep', { direction: 'down' });
                      triggerHaptic('selection');
                      setQuantity((q) => Math.max(1, q - 1));
                    }}
                    className="anshe-tactile-ring w-8 h-8 rounded-full flex items-center justify-center text-[#F4F2ED] hover:bg-white/10 cursor-pointer disabled:opacity-40"
                    aria-label="Decrease quantity"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="w-6 text-center text-sm font-semibold tabular-nums text-[#F4F2ED]">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    disabled={!product.inStock || quantity >= 10}
                    onClick={() => {
                      playSound('quantityStep', { direction: 'up' });
                      triggerHaptic('selection');
                      setQuantity((q) => Math.min(10, q + 1));
                    }}
                    className="anshe-tactile-ring w-8 h-8 rounded-full flex items-center justify-center text-[#F4F2ED] hover:bg-white/10 cursor-pointer disabled:opacity-40"
                    aria-label="Increase quantity"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>

                <button
                  type="button"
                  disabled={!product.inStock}
                  onClick={handleAdd}
                  className="anshe-btn anshe-tactile-ring flex-1 h-12 px-6 rounded-full bg-[#F4F2ED] hover:bg-[#C5AA82] text-[#070709] text-xs font-bold tracking-[0.14em] uppercase inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>{product.inStock ? 'ADD TO BAG' : 'OUT OF STOCK'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => toggleWishlist(product.id)}
                  className="anshe-btn anshe-tactile-ring w-12 h-12 rounded-full bg-white/[0.06] border border-white/14 flex items-center justify-center text-[#F4F2ED] cursor-pointer shrink-0 hover:bg-white/12"
                  aria-label={
                    wishlisted ? 'Remove from wishlist' : 'Save to wishlist'
                  }
                >
                  <Heart
                    className="w-5 h-5"
                    fill={wishlisted ? '#8FA86F' : 'none'}
                    color={wishlisted ? '#8FA86F' : '#F4F2ED'}
                  />
                </button>
              </div>
            </div>

            {/* Specifications & Care */}
            <div
              data-pdp-unfold
              className="pt-5 border-t border-white/10 space-y-4 text-sm"
            >
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-[11px] font-semibold tracking-[0.14em] uppercase text-[#F4F2ED]/50">
                    Material
                  </p>
                  <p className="mt-0.5 font-medium text-[#F4F2ED]">
                    {product.material}
                    {product.secondaryMaterial
                      ? ` / ${product.secondaryMaterial}`
                      : ''}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] font-semibold tracking-[0.14em] uppercase text-[#F4F2ED]/50">
                    Fit Profile
                  </p>
                  <p className="mt-0.5 font-medium text-[#F4F2ED]">
                    {product.fit}
                  </p>
                </div>
              </div>

              <div>
                <p className="text-[11px] font-semibold tracking-[0.14em] uppercase text-[#F4F2ED]/50 mb-1.5">
                  Care Instructions
                </p>
                <ul className="space-y-1 text-xs text-[#F4F2ED]/75 list-disc pl-4">
                  {product.careDetails.map((detail) => (
                    <li key={detail}>{detail}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>

        {/* Related Products */}
        <section className="mt-16 pt-12 border-t border-white/10">
          <div className="flex items-end justify-between mb-6">
            <div>
              <p className="font-tech-mono text-[11px] font-semibold tracking-[0.18em] uppercase text-[#8FA86F]">
                Complete The Layer
              </p>
              <h2 className="font-editorial text-3xl font-semibold text-[#F4F2ED] mt-1">
                Related Pieces
              </h2>
            </div>
            <button
              type="button"
              onClick={() => navigateTo('shop', { resetFilters: true })}
              className="text-xs font-semibold tracking-[0.12em] uppercase text-[#8FA86F] hover:text-[#C5AA82] cursor-pointer"
            >
              View All
            </button>
          </div>

          <div
            ref={relatedRef}
            className="grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-4"
          >
            {relatedProducts.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      </div>

      {/* Mobile Sticky Add-to-Bag Bar */}
      <div className="fixed bottom-0 inset-x-0 z-30 lg:hidden anshe-glass-dark border-t border-white/12 px-4 py-2 pb-safe flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-semibold text-[#F4F2ED] truncate">
            {product.name}
          </p>
          <p className="text-[11px] text-[#F4F2ED]/65 tabular-nums">
            {formatINR(product.price)} · {selectedSize ?? 'Choose size'}
          </p>
        </div>
        <button
          type="button"
          disabled={!product.inStock}
          onClick={handleAdd}
          className="anshe-btn anshe-tactile-ring h-9 px-4 rounded-full bg-[#F4F2ED] text-[#070709] text-[11px] font-bold tracking-[0.12em] uppercase whitespace-nowrap shrink-0 cursor-pointer"
        >
          {product.inStock ? 'ADD TO BAG' : 'OUT OF STOCK'}
        </button>
      </div>

      {/* Size Guide Modal */}
      {sizeGuideOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="ANSHE Size Guide"
        >
          <div
            className="fixed inset-0 bg-[#070709]/80"
            onClick={() => {
              playSound('panelClose');
              triggerHaptic('light');
              setSizeGuideOpen(false);
            }}
          />
          <div className="relative w-full max-w-lg anshe-glass-dark text-[#F4F2ED] rounded-3xl p-6 sm:p-7">
            <div className="flex items-center justify-between pb-4 border-b border-white/10">
              <div>
                <p className="font-tech-mono text-[11px] font-semibold tracking-[0.16em] uppercase text-[#8FA86F]">
                  Garment Measurements
                </p>
                <h2 className="font-editorial text-2xl font-semibold text-[#F4F2ED]">
                  ANSHE Size Guide
                </h2>
              </div>
              <button
                type="button"
                onClick={() => {
                  playSound('panelClose');
                  triggerHaptic('light');
                  setSizeGuideOpen(false);
                }}
                className="anshe-tactile-ring w-9 h-9 rounded-full flex items-center justify-center text-[#F4F2ED] hover:bg-white/10 cursor-pointer"
                aria-label="Close size guide"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="mt-4 space-y-6 max-h-[62vh] overflow-y-auto pr-1">
              <div>
                <p className="text-[11px] font-semibold tracking-[0.14em] uppercase text-[#C5AA82] mb-2">
                  Men & Women Apparel
                </p>
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-white/12 text-[11px] uppercase tracking-[0.12em] text-[#F4F2ED]/55">
                      <th className="py-2 pr-4">Size</th>
                      <th className="py-2 pr-4">Chest</th>
                      <th className="py-2 pr-4">Waist</th>
                      <th className="py-2">Length</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/8 tabular-nums">
                    {SIZE_GUIDE_ROWS.map((row) => (
                      <tr key={row.size}>
                        <td className="py-2 pr-4 font-semibold text-[#F4F2ED]">
                          {row.size}
                        </td>
                        <td className="py-2 pr-4 text-[#F4F2ED]/80">
                          {row.chest}
                        </td>
                        <td className="py-2 pr-4 text-[#F4F2ED]/80">
                          {row.waist}
                        </td>
                        <td className="py-2 text-[#F4F2ED]/80">
                          {row.length}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div>
                <p className="text-[11px] font-semibold tracking-[0.14em] uppercase text-[#C5AA82] mb-2">
                  Kids Apparel
                </p>
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-white/12 text-[11px] uppercase tracking-[0.12em] text-[#F4F2ED]/55">
                      <th className="py-2 pr-4">Size</th>
                      <th className="py-2 pr-4">Age</th>
                      <th className="py-2 pr-4">Height</th>
                      <th className="py-2">Chest</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/8 tabular-nums">
                    {KIDS_SIZE_GUIDE_ROWS.map((row) => (
                      <tr key={row.size}>
                        <td className="py-2 pr-4 font-semibold text-[#F4F2ED]">
                          {row.size}
                        </td>
                        <td className="py-2 pr-4 text-[#F4F2ED]/80">
                          {row.age}
                        </td>
                        <td className="py-2 pr-4 text-[#F4F2ED]/80">
                          {row.height}
                        </td>
                        <td className="py-2 text-[#F4F2ED]/80">
                          {row.chest}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div>
                <p className="text-[11px] font-semibold tracking-[0.14em] uppercase text-[#C5AA82] mb-2">
                  Footwear
                </p>
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-white/12 text-[11px] uppercase tracking-[0.12em] text-[#F4F2ED]/55">
                      <th className="py-2 pr-4">UK Size</th>
                      <th className="py-2 pr-4">EU Equivalent</th>
                      <th className="py-2">Foot Length</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/8 tabular-nums">
                    {FOOTWEAR_SIZE_GUIDE_ROWS.map((row) => (
                      <tr key={row.uk}>
                        <td className="py-2 pr-4 font-semibold text-[#F4F2ED]">
                          {row.uk}
                        </td>
                        <td className="py-2 pr-4 text-[#F4F2ED]/80">
                          {row.eu}
                        </td>
                        <td className="py-2 text-[#F4F2ED]/80">
                          {row.footCm}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
