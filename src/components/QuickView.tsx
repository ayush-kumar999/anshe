import React, { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ArrowRight, ShoppingBag, Star, X } from 'lucide-react';
import { ProductColourName, ProductSize } from '../data/products';
import { formatINR, useStore } from '../context/StoreContext';
import { Product3DStage } from './Product3DStage';

export function QuickView() {
  const {
    products,
    quickViewProductId,
    closeQuickView,
    spotlightUnfoldKey,
    addToCart,
    navigateTo,
    playSound,
    triggerHaptic,
  } = useStore();

  const product = products.find((p) => p.id === quickViewProductId) ?? null;

  const [selectedColour, setSelectedColour] =
    useState<ProductColourName>('Jet Black');
  const [selectedSize, setSelectedSize] = useState<ProductSize | null>(null);
  const [sizeError, setSizeError] = useState(false);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const backdropRef = useRef<HTMLDivElement | null>(null);
  const modalCardRef = useRef<HTMLDivElement | null>(null);
  const stagePanelRef = useRef<HTMLDivElement | null>(null);
  const detailsPanelRef = useRef<HTMLDivElement | null>(null);
  const isClosingRef = useRef(false);

  useEffect(() => {
    if (!product) return;
    isClosingRef.current = false;
    setSelectedColour(product.colours[0]?.name ?? 'Jet Black');
    setSelectedSize(product.sizeRequired ? null : 'One Size');
    setSizeError(false);
  }, [product]);

  // Step 3 (0.75s - 1.05s): 3D Unfold into Quick View
  useEffect(() => {
    if (!product) return;
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const cardEl = modalCardRef.current;
    const stageEl = stagePanelRef.current;
    const detailsEl = detailsPanelRef.current;
    if (!cardEl || !stageEl || !detailsEl) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        cardEl,
        {
          opacity: 0.35,
          scale: 0.94,
          rotateX: 5,
          transformPerspective: 1400,
        },
        {
          opacity: 1,
          scale: 1,
          rotateX: 0,
          duration: 0.32,
          ease: 'power3.out',
          force3D: true,
          clearProps: 'transform,opacity',
        },
      );

      gsap.fromTo(
        stageEl,
        {
          opacity: 0,
          z: -90,
          scale: 0.92,
          rotateY: -8,
          transformPerspective: 1400,
        },
        {
          opacity: 1,
          z: 0,
          scale: 1,
          rotateY: 0,
          duration: 0.38,
          ease: 'power3.out',
          force3D: true,
          clearProps: 'transform,opacity',
        },
      );

      const staggerTargets = detailsEl.querySelectorAll('[data-unfold-item]');
      if (staggerTargets.length > 0) {
        gsap.fromTo(
          staggerTargets,
          { opacity: 0, y: 16 },
          {
            opacity: 1,
            y: 0,
            duration: 0.3,
            stagger: 0.045,
            delay: 0.05,
            ease: 'power3.out',
            force3D: true,
            clearProps: 'transform,opacity',
          },
        );
      }
    }, cardEl);

    return () => ctx.revert();
  }, [product, spotlightUnfoldKey]);

  const handleAnimatedClose = useCallback(() => {
    if (isClosingRef.current) return;
    isClosingRef.current = true;

    playSound('spotlightClose');
    triggerHaptic('light');

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const cardEl = modalCardRef.current;
    const backdropEl = backdropRef.current;

    if (prefersReducedMotion || !cardEl) {
      closeQuickView(true);
      return;
    }

    const tl = gsap.timeline({
      onComplete: () => {
        closeQuickView(true);
      },
    });

    tl.to(
      cardEl,
      {
        opacity: 0,
        scale: 0.91,
        y: 22,
        rotateX: 8,
        rotateY: -6,
        transformPerspective: 1400,
        duration: 0.42,
        ease: 'power3.inOut',
        force3D: true,
      },
      0,
    );

    if (backdropEl) {
      tl.to(
        backdropEl,
        {
          opacity: 0,
          duration: 0.42,
          ease: 'power2.inOut',
        },
        0,
      );
    }
  }, [closeQuickView, playSound, triggerHaptic]);

  useEffect(() => {
    if (!product) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') handleAnimatedClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [product, handleAnimatedClose]);

  if (!product) return null;

  const getStageOrigin = () => {
    const rect = stageRef.current?.getBoundingClientRect();
    const imageSrc =
      product.colourImages?.[selectedColour]?.src ?? product.primaryImage;
    if (!rect) return undefined;
    return {
      rect: {
        left: rect.left,
        top: rect.top,
        width: rect.width,
        height: rect.height,
      },
      imageSrc,
    };
  };

  const handleAdd = () => {
    if (!product.inStock) return;
    if (product.sizeRequired && !selectedSize) {
      playSound('panelOpen');
      triggerHaptic('light');
      setSizeError(true);
      return;
    }
    setSizeError(false);
    addToCart(
      product.id,
      selectedSize ?? 'One Size',
      selectedColour,
      1,
      true,
      getStageOrigin(),
    );
    closeQuickView(true);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 anshe-3d-scene"
      role="dialog"
      aria-modal="true"
      aria-label={`Quick view ${product.name}`}
    >
      <div
        ref={backdropRef}
        className="fixed inset-0 bg-[#070709]/80"
        onClick={handleAnimatedClose}
      />

      <div
        ref={modalCardRef}
        className="relative w-full max-w-5xl anshe-glass-dark text-[#F4F2ED] rounded-3xl overflow-hidden grid grid-cols-1 md:grid-cols-12 max-h-[90dvh]"
        style={{ transformStyle: 'preserve-3d' }}
      >
        <button
          type="button"
          onClick={handleAnimatedClose}
          className="anshe-btn anshe-tactile-ring anshe-glass-dark absolute top-3.5 right-3.5 z-30 w-10 h-10 rounded-full flex items-center justify-center text-[#F4F2ED] cursor-pointer"
          aria-label="Close quick view"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Interactive 3D 5-Slide Stage */}
        <div ref={stagePanelRef} className="md:col-span-7 bg-[#12131A] p-3 sm:p-4 flex flex-col">
          <Product3DStage
            product={product}
            selectedColour={selectedColour}
            compact
            stageRef={stageRef}
          />
        </div>

        {/* Purchase Controls */}
        <div
          ref={detailsPanelRef}
          className="md:col-span-5 p-6 sm:p-7 flex flex-col justify-between overflow-y-auto gap-5"
        >
          <div className="space-y-4">
            <div data-unfold-item>
              <p className="font-tech-mono text-[11px] font-semibold tracking-[0.16em] uppercase text-[#8FA86F]">
                {product.styleCode} · {product.category} · {product.fit} Fit
              </p>
              <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#F4F2ED] mt-1">
                {product.name}
              </h2>
              <div className="mt-1.5 flex items-center flex-wrap gap-2 text-xs">
                <div className="inline-flex items-center gap-0.5 text-[#D8B467]">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className="w-3 h-3"
                      fill={i < Math.round(product.rating) ? '#D8B467' : 'none'}
                      strokeWidth={1.6}
                    />
                  ))}
                </div>
                <span className="font-semibold text-[#F4F2ED] tabular-nums">
                  {product.rating.toFixed(1)} ({product.reviewCount})
                </span>
                <span aria-hidden="true" className="text-[#F4F2ED]/25">
                  ·
                </span>
                <span className="text-[#8FA86F] font-medium">
                  {product.specTag}
                </span>
              </div>
              <div className="mt-1.5 flex items-baseline gap-2.5">
                <span className="text-xl font-semibold text-[#F4F2ED] tabular-nums">
                  {formatINR(product.price)}
                </span>
                {product.originalPrice && (
                  <span className="text-xs text-[#F4F2ED]/45 line-through tabular-nums">
                    {formatINR(product.originalPrice)}
                  </span>
                )}
              </div>
            </div>

            <p
              data-unfold-item
              className="text-xs sm:text-sm text-[#F4F2ED]/75 leading-relaxed"
            >
              {product.description}
            </p>

            {/* Colour Selector */}
            <div data-unfold-item>
              <p className="text-[11px] font-semibold tracking-[0.12em] uppercase text-[#F4F2ED]/60 mb-2">
                Colour: <span className="text-[#F4F2ED]">{selectedColour}</span>
              </p>
              <div className="flex items-center gap-2 flex-wrap">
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
                      className={`w-7 h-7 rounded-full border transition-transform cursor-pointer ${
                        active
                          ? 'ring-2 ring-[#8FA86F] ring-offset-2 ring-offset-[#0E0F14] scale-105'
                          : 'border-white/25 hover:scale-105'
                      }`}
                      style={{ backgroundColor: col.hex }}
                      aria-label={`Select colour ${col.name}`}
                    />
                  );
                })}
              </div>
            </div>

            {/* Size Selector */}
            <div data-unfold-item>
              <p className="text-[11px] font-semibold tracking-[0.12em] uppercase text-[#F4F2ED]/60 mb-2">
                Size {product.sizeRequired ? '(Required)' : ''}
              </p>
              <div className="flex flex-wrap gap-1.5">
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
                      className={`anshe-tactile-ring h-9 min-w-[42px] px-3 rounded-xl text-xs font-semibold transition-colors cursor-pointer disabled:opacity-40 ${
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
                  Please choose a size first.
                </p>
              )}
            </div>
          </div>

          <div
            data-unfold-item
            className="space-y-2.5 pt-3 border-t border-white/10"
          >
            <button
              type="button"
              disabled={!product.inStock}
              onClick={handleAdd}
              className="anshe-btn anshe-tactile-ring w-full h-11 rounded-full bg-[#F4F2ED] hover:bg-[#C5AA82] text-[#070709] text-xs font-bold tracking-[0.14em] uppercase inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>{product.inStock ? 'ADD TO BAG' : 'OUT OF STOCK'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                const origin = getStageOrigin();
                navigateTo('product', { productId: product.id, origin });
              }}
              className="w-full h-9 text-xs font-semibold tracking-[0.1em] uppercase text-[#F4F2ED]/75 hover:text-[#F4F2ED] inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <span>View Full Product Details</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

