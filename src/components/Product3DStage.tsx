import React, { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import {
  ChevronLeft,
  ChevronRight,
  Layers,
  Ruler,
  ShieldCheck,
  Sparkles,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  COLOUR_HEX_MAP,
  Product,
  ProductColourName,
} from '../data/products';
import { buildProductFiveSlides } from '../data/productSlides';
import { useStore } from '../context/StoreContext';
import { useInteractiveTilt } from '../hooks/useInteractiveTilt';
import { COLOUR_GRADE_MAP } from './ProductImage';

interface Product3DStageProps {
  product: Product;
  selectedColour: ProductColourName;
  aspectClassName?: string;
  compact?: boolean;
  stageRef?: React.RefObject<HTMLDivElement | null>;
}

export function Product3DStage({
  product,
  selectedColour,
  aspectClassName = 'aspect-[4/3]',
  compact = false,
  stageRef,
}: Product3DStageProps) {
  const { playSound, triggerHaptic } = useStore();
  const [activeIndex, setActiveIndex] = useState(0);
  const [hoverZooming, setHoverZooming] = useState(false);
  const [lockedZoom, setLockedZoom] = useState(false);
  const [zoomOrigin, setZoomOrigin] = useState({ x: 50, y: 50 });
  const [imgStatus, setImgStatus] = useState<'loading' | 'loaded' | 'error'>(
    'loading',
  );

  const cardSurfaceRef = useRef<HTMLDivElement | null>(null);
  const touchStartX = useRef<number | null>(null);
  const prevViewKeyRef = useRef<string>('');

  const bundle = useMemo(
    () => buildProductFiveSlides(product, selectedColour),
    [product, selectedColour],
  );
  const { slides } = bundle;

  const safeIndex = Math.min(activeIndex, Math.max(0, slides.length - 1));
  const currentSlide = slides[safeIndex] ?? slides[0];
  const isZoomActive =
    currentSlide.allowHoverZoom && (lockedZoom || hoverZooming);

  const { tiltProps } = useInteractiveTilt<HTMLDivElement>({
    maxTilt: compact ? 4.5 : 7,
    scale: 1.008,
    perspective: 1400,
    disabled: isZoomActive || !currentSlide.allowHoverZoom,
  });

  useEffect(() => {
    setActiveIndex(0);
    setHoverZooming(false);
    setLockedZoom(false);
  }, [product.id]);

  useEffect(() => {
    setImgStatus('loading');
  }, [currentSlide.src, currentSlide.id]);

  // Smooth 3D rotation flip when switching slides or colour swatches
  useEffect(() => {
    const viewKey = `${product.id}-${selectedColour}-${currentSlide.id}`;
    if (!prevViewKeyRef.current) {
      prevViewKeyRef.current = viewKey;
      return;
    }
    if (prevViewKeyRef.current === viewKey) return;
    prevViewKeyRef.current = viewKey;

    const el = cardSurfaceRef.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        el,
        {
          rotateY: -10,
          scale: 0.985,
          opacity: 0.72,
          transformPerspective: 1400,
        },
        {
          rotateY: 0,
          scale: 1,
          opacity: 1,
          duration: 0.42,
          ease: 'power2.out',
          force3D: true,
          clearProps: 'transform,opacity',
        },
      );
    }, el);

    return () => ctx.revert();
  }, [product.id, selectedColour, currentSlide.id]);

  const selectSlide = (idx: number, source: 'click' | 'hover' = 'click') => {
    if (idx === safeIndex) return;
    playSound('glassClick', { intensity: source === 'hover' ? 0.75 : 0.95 });
    triggerHaptic('galleryTap');
    setHoverZooming(false);
    setLockedZoom(false);
    setActiveIndex(idx);
  };

  const handleStagePointerEnter = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'mouse' && currentSlide.allowHoverZoom) {
      const rect = e.currentTarget.getBoundingClientRect();
      const x = Math.min(
        100,
        Math.max(0, ((e.clientX - rect.left) / rect.width) * 100),
      );
      const y = Math.min(
        100,
        Math.max(0, ((e.clientY - rect.top) / rect.height) * 100),
      );
      setZoomOrigin({ x, y });
      setHoverZooming(true);
    }
  };

  const handleStagePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    tiltProps.onPointerMove(e);
    if (!currentSlide.allowHoverZoom) return;
    if (e.pointerType === 'mouse' || lockedZoom) {
      const rect = e.currentTarget.getBoundingClientRect();
      const x = Math.min(
        100,
        Math.max(0, ((e.clientX - rect.left) / rect.width) * 100),
      );
      const y = Math.min(
        100,
        Math.max(0, ((e.clientY - rect.top) / rect.height) * 100),
      );
      setZoomOrigin({ x, y });
      if (e.pointerType === 'mouse' && !hoverZooming) {
        setHoverZooming(true);
      }
    }
  };

  const handleStagePointerLeave = () => {
    tiltProps.onPointerLeave();
    setHoverZooming(false);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    if (lockedZoom || slides.length <= 1) return;
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    tiltProps.onTouchEnd();
    if (lockedZoom || touchStartX.current === null || slides.length <= 1) return;
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(dx) > 40) {
      const nextIdx =
        dx < 0
          ? (safeIndex + 1) % slides.length
          : (safeIndex - 1 + slides.length) % slides.length;
      selectSlide(nextIdx, 'click');
    }
  };

  const toggleManualZoom = () => {
    if (!currentSlide.allowHoverZoom) return;
    const next = !lockedZoom;
    setLockedZoom(next);
    if (!next) setHoverZooming(false);
    playSound(next ? 'panelOpen' : 'panelClose', { intensity: 0.85 });
    triggerHaptic('galleryTap');
  };

  const colourGrade = currentSlide.allowColorTint
    ? COLOUR_GRADE_MAP[selectedColour]
    : undefined;
  const activeHex = COLOUR_HEX_MAP[selectedColour] ?? '#252721';

  const photoTransform = isZoomActive
    ? `scale(${Math.max(1.75, (currentSlide.zoom ?? 1) * 1.38)})`
    : (currentSlide.zoom ?? 1) > 1
      ? `scale(${currentSlide.zoom})`
      : 'scale(1)';

  return (
    <div
      className={`flex flex-col-reverse sm:flex-row gap-3 ${
        compact ? 'h-full' : 'items-stretch'
      }`}
    >
      {/* Left Vertical 5-Slide Thumbnail Rail (Horizontal Swipe Strip on Mobile) */}
      <div
        className={`flex sm:flex-col gap-2 overflow-x-auto sm:overflow-visible pb-1 sm:pb-0 shrink-0 ${
          compact ? 'sm:w-[60px]' : 'sm:w-[76px] lg:w-[82px]'
        }`}
        role="tablist"
        aria-label="Product gallery views"
      >
        {slides.map((slide, idx) => {
          const active = idx === safeIndex;
          const thumbTint = slide.allowColorTint
            ? COLOUR_GRADE_MAP[selectedColour]?.filter
            : undefined;
          return (
            <button
              key={slide.id}
              type="button"
              role="tab"
              aria-selected={active}
              aria-label={`View slide ${idx + 1}: ${slide.title}`}
              onPointerEnter={(e) => {
                if (e.pointerType === 'mouse') {
                  selectSlide(idx, 'hover');
                }
              }}
              onClick={() => selectSlide(idx, 'click')}
              className={`group relative shrink-0 w-16 sm:w-full aspect-square rounded-2xl overflow-hidden border transition-all cursor-pointer bg-[#FAF8F2] ${
                active
                  ? 'border-[#657451] ring-2 ring-[#657451]/45 shadow-md opacity-100'
                  : 'border-[#252721]/14 opacity-78 hover:opacity-100 hover:border-[#252721]/45'
              }`}
            >
              {slide.id === 'sizechart' ? (
                <div className="w-full h-full bg-[#252721] text-[#FAF8F2] flex flex-col items-center justify-center p-1.5 text-center">
                  <Ruler className="w-4 h-4 text-[#B49A75] mb-1" />
                  <span className="text-[8px] font-semibold tracking-[0.1em] uppercase leading-tight">
                    Size Fit
                  </span>
                </div>
              ) : (
                <>
                  <img
                    src={slide.src}
                    alt={`${product.name} — ${slide.shortLabel}`}
                    referrerPolicy="no-referrer"
                    style={{
                      objectPosition: slide.position,
                      filter: thumbTint,
                      transform:
                        slide.id === 'tech' ? 'scale(1.45)' : undefined,
                    }}
                    className="w-full h-full object-cover"
                  />
                  {slide.id === 'tech' && (
                    <div className="absolute inset-0 bg-[#252721]/42 flex flex-col items-center justify-center p-1 text-[#FAF8F2]">
                      <Layers className="w-3.5 h-3.5 text-[#B49A75] mb-0.5" />
                      <span className="text-[8px] font-semibold tracking-[0.12em] uppercase">
                        Spec
                      </span>
                    </div>
                  )}
                  {slide.id === 'lifestyle' && (
                    <div className="absolute inset-x-0 bottom-0 bg-[#252721]/65 py-0.5 text-center text-[7px] font-semibold tracking-[0.1em] uppercase text-[#FAF8F2]">
                      Field
                    </div>
                  )}
                  {slide.id === 'lookbook' && (
                    <div className="absolute inset-0 bg-gradient-to-t from-[#252721]/78 via-[#252721]/20 to-transparent flex items-end justify-center pb-1">
                      <span className="text-[7px] font-semibold tracking-[0.1em] uppercase text-[#FAF8F2] inline-flex items-center gap-0.5">
                        <Sparkles className="w-2.5 h-2.5 text-[#B49A75]" />
                        Edit
                      </span>
                    </div>
                  )}
                </>
              )}
            </button>
          );
        })}
      </div>

      {/* Main 3D Inspection Stage */}
      <div ref={stageRef} className="anshe-3d-scene flex-1 min-w-0">
        <div
          {...tiltProps}
          onPointerEnter={handleStagePointerEnter}
          onPointerMove={handleStagePointerMove}
          onPointerLeave={handleStagePointerLeave}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          className={`relative w-full ${
            compact ? 'h-full min-h-[290px] sm:min-h-[380px]' : aspectClassName
          } anshe-tilt-surface rounded-3xl overflow-hidden border border-[#252721]/12 bg-[#EAE3D2] shadow-[0_24px_54px_-24px_rgba(37,39,33,0.28)]`}
        >
          <div className="anshe-specular-overlay z-20" aria-hidden="true" />

          <div
            ref={cardSurfaceRef}
            onClick={toggleManualZoom}
            className={`w-full h-full relative ${
              currentSlide.allowHoverZoom
                ? isZoomActive
                  ? 'cursor-zoom-out'
                  : 'cursor-zoom-in'
                : 'cursor-default'
            }`}
          >
            {/* SLIDES 1, 2, 3, 5 Photo Base Layer */}
            {currentSlide.id !== 'sizechart' && (
              <>
                {imgStatus === 'loading' && (
                  <div
                    className="absolute inset-0 bg-gradient-to-br from-[#F1EBDD] via-[#E8E0CE] to-[#DDD3BE]"
                    aria-hidden="true"
                  />
                )}
                {imgStatus !== 'error' ? (
                  <>
                    <img
                      src={currentSlide.src}
                      alt={`${product.name} in ${selectedColour} — ${currentSlide.title}`}
                      referrerPolicy="no-referrer"
                      onLoad={() => setImgStatus('loaded')}
                      onError={() => setImgStatus('error')}
                      style={{
                        objectPosition: currentSlide.position,
                        transformOrigin: isZoomActive
                          ? `${zoomOrigin.x}% ${zoomOrigin.y}%`
                          : currentSlide.position,
                        transform: photoTransform,
                        filter: colourGrade?.filter,
                      }}
                      className={`w-full h-full object-cover transition-transform duration-200 ease-out ${
                        imgStatus === 'loaded' ? 'opacity-100' : 'opacity-0'
                      }`}
                    />
                    {colourGrade && (
                      <div
                        className="absolute inset-0 pointer-events-none transition-colors duration-300 mix-blend-multiply"
                        style={{ backgroundColor: colourGrade.glaze }}
                        aria-hidden="true"
                      />
                    )}
                  </>
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-[#FAF8F2] to-[#E6DEC9]">
                    <p className="text-[10px] font-semibold tracking-[0.2em] uppercase text-[#657451]">
                      {product.category}
                    </p>
                    <p className="font-editorial text-2xl font-semibold text-[#252721] mt-1">
                      {product.name}
                    </p>
                  </div>
                )}
              </>
            )}

            {/* SLIDE 1 OVERLAY: Subtle Studio Swatch Badge */}
            {currentSlide.id === 'hero' && (
              <div className="pointer-events-none absolute top-3.5 right-3.5 z-20 anshe-glass-light rounded-full px-3 py-1 flex items-center gap-2">
                <span
                  className="w-2.5 h-2.5 rounded-full border border-[#252721]/25 shrink-0"
                  style={{ backgroundColor: activeHex }}
                />
                <span className="text-[10px] font-semibold tracking-[0.08em] uppercase text-[#252721] whitespace-nowrap">
                  {selectedColour}
                </span>
              </div>
            )}

            {/* SLIDE 2 OVERLAY: Fabric & Warmth Technology Infographic */}
            {currentSlide.id === 'tech' && (
              <div className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-t from-[#252721]/88 via-[#252721]/42 to-[#252721]/30 p-4 sm:p-6 flex flex-col justify-between text-[#FAF8F2]">
                <div className="flex items-start justify-end">
                  <span className="anshe-glass-dark rounded-full px-3 py-1 text-[10px] font-semibold tracking-[0.14em] uppercase text-[#B49A75] inline-flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    Atelier Material Spec
                  </span>
                </div>

                <div className="space-y-3 pb-8 sm:pb-10">
                  <div>
                    <p className="text-[10px] sm:text-[11px] font-semibold tracking-[0.16em] uppercase text-[#B49A75]">
                      {bundle.techSpec.subline}
                    </p>
                    <h3 className="font-editorial text-lg sm:text-2xl font-semibold leading-tight text-[#FAF8F2] mt-1">
                      {bundle.techSpec.headline}
                    </h3>
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    {bundle.techSpec.metrics.map((m) => (
                      <div
                        key={m.label}
                        className="anshe-glass-dark rounded-xl px-2.5 py-2 border border-[#FAF8F2]/14"
                      >
                        <p className="text-[9px] uppercase tracking-[0.12em] text-[#F1EBDD]/65">
                          {m.label}
                        </p>
                        <p className="text-[11px] sm:text-xs font-semibold text-[#FAF8F2] mt-0.5 truncate">
                          {m.value}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* SLIDE 3 OVERLAY: Outdoor Winter Field Tested Tag */}
            {currentSlide.id === 'lifestyle' && (
              <div className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-t from-[#252721]/78 via-transparent to-transparent p-4 sm:p-6 flex flex-col justify-between">
                <div className="flex justify-end">
                  <span className="rounded-full bg-[#252721]/85 border border-[#B49A75]/45 px-3 py-1 text-[10px] font-semibold tracking-[0.16em] uppercase text-[#FAF8F2]">
                    {bundle.lifestyleBadge}
                  </span>
                </div>

                <div className="pb-8 sm:pb-10 max-w-md">
                  <p className="text-[10px] font-semibold tracking-[0.16em] uppercase text-[#B49A75]">
                    {product.departments[0]} Outdoor Styling · {selectedColour}
                  </p>
                  <p className="text-xs sm:text-sm font-medium text-[#FAF8F2] mt-0.5">
                    {bundle.lifestyleCaption}
                  </p>
                </div>
              </div>
            )}

            {/* SLIDE 4 CONTENT: Visual Size Chart & Fit Guide Card */}
            {currentSlide.id === 'sizechart' && (
              <div className="w-full h-full relative bg-[#252721] text-[#FAF8F2] p-4 sm:p-6 flex flex-col justify-between overflow-y-auto">
                {/* Subtle background garment silhouette */}
                <img
                  src={currentSlide.src}
                  alt=""
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 w-full h-full object-cover opacity-12 mix-blend-luminosity"
                />

                <div className="relative z-10 space-y-3 pb-10">
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[#FAF8F2]/14">
                    <div>
                      <p className="text-[10px] font-semibold tracking-[0.18em] uppercase text-[#B49A75]">
                        Visual Size &amp; Dimension Guide
                      </p>
                      <h3 className="font-editorial text-xl sm:text-2xl font-semibold text-[#FAF8F2]">
                        {product.name}
                      </h3>
                    </div>

                    <span className="rounded-full bg-[#657451] text-[#FAF8F2] px-3 py-1 text-[10px] font-semibold tracking-[0.12em] uppercase whitespace-nowrap">
                      {product.fit} Fit
                    </span>
                  </div>

                  <div className="rounded-2xl overflow-hidden border border-[#FAF8F2]/15 bg-[#1B1D18]/85 backdrop-blur-md">
                    <table className="w-full text-left border-collapse text-[11px] sm:text-xs">
                      <thead>
                        <tr className="bg-[#FAF8F2]/10 text-[#B49A75]">
                          {bundle.sizeChart.headers.map((h) => (
                            <th
                              key={h}
                              className="py-2 px-2.5 font-semibold tracking-[0.06em] uppercase text-[10px]"
                            >
                              {h}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#FAF8F2]/10">
                        {bundle.sizeChart.rows.map((row, rIdx) => (
                          <tr
                            key={row[0] + rIdx}
                            className="hover:bg-[#FAF8F2]/5 transition-colors"
                          >
                            {row.map((cell, cIdx) => (
                              <td
                                key={cIdx}
                                className={`py-2 px-2.5 tabular-nums ${
                                  cIdx === 0
                                    ? 'font-semibold text-[#FAF8F2]'
                                    : 'text-[#F1EBDD]/85'
                                }`}
                              >
                                {cell}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <p className="text-[11px] text-[#F1EBDD]/70 flex items-center justify-between gap-2">
                    <span>{bundle.sizeChart.unitNote}</span>
                    <span className="text-[#B49A75] font-semibold uppercase tracking-[0.1em] text-[10px]">
                      {product.styleCode}
                    </span>
                  </p>
                </div>
              </div>
            )}

            {/* SLIDE 5 OVERLAY: Editorial Lookbook Poster ("MAKE THE BOLD MOVE") */}
            {currentSlide.id === 'lookbook' && (
              <div className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-t from-[#252721]/90 via-[#252721]/30 to-[#252721]/25 p-5 sm:p-7 flex flex-col justify-between text-[#FAF8F2]">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-semibold tracking-[0.2em] uppercase text-[#B49A75]">
                    {bundle.lookbookSubline}
                  </span>
                </div>

                <div className="pb-8 sm:pb-10 space-y-2 max-w-md">
                  <h3 className="font-editorial text-3xl sm:text-4xl lg:text-[42px] leading-[0.98] font-semibold tracking-[-0.01em] text-[#FAF8F2]">
                    {bundle.lookbookHeadline}
                  </h3>
                  <p className="text-xs font-semibold tracking-[0.1em] uppercase text-[#B49A75]">
                    {product.name} · {product.styleCode}
                  </p>
                  <p className="text-xs sm:text-sm text-[#F1EBDD]/85 leading-relaxed">
                    {bundle.lookbookNote}
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Cursor-Tracking Zoom Indicator / Toggle (Only on Photo Slides) */}
          {currentSlide.allowHoverZoom && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                toggleManualZoom();
              }}
              aria-label={isZoomActive ? 'Reset zoom' : 'Inspect fabric zoom'}
              className="anshe-btn anshe-tactile-ring anshe-glass-light absolute top-3.5 left-3.5 z-30 h-8 px-3 rounded-full inline-flex items-center gap-1.5 text-[10px] font-semibold tracking-[0.08em] uppercase text-[#252721] cursor-pointer"
            >
              {isZoomActive ? (
                <>
                  <ZoomOut className="w-3.5 h-3.5" />
                  <span>Magnified</span>
                </>
              ) : (
                <>
                  <ZoomIn className="w-3.5 h-3.5" />
                  <span>Hover to Zoom</span>
                </>
              )}
            </button>
          )}

          {/* Prev / Next Controls */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              selectSlide((safeIndex - 1 + slides.length) % slides.length);
            }}
            aria-label="Previous gallery slide"
            className="anshe-btn anshe-tactile-ring anshe-glass-light absolute left-3 top-1/2 -translate-y-1/2 z-30 w-8 h-8 rounded-full flex items-center justify-center text-[#252721] cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              selectSlide((safeIndex + 1) % slides.length);
            }}
            aria-label="Next gallery slide"
            className="anshe-btn anshe-tactile-ring anshe-glass-light absolute right-3 top-1/2 -translate-y-1/2 z-30 w-8 h-8 rounded-full flex items-center justify-center text-[#252721] cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>

          {/* Bottom Slide Label & Counter */}
          <div className="pointer-events-none absolute inset-x-3.5 bottom-3 z-30 flex items-center justify-between gap-2">
            <span className="anshe-glass-light px-3 py-1 rounded-full text-[10px] font-semibold tracking-[0.1em] uppercase text-[#252721] truncate">
              {currentSlide.title}
            </span>
            <span className="anshe-glass-light px-2.5 py-1 rounded-full text-[10px] font-semibold text-[#252721] tabular-nums shrink-0">
              {safeIndex + 1} / {slides.length}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
