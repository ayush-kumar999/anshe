import React, { useRef, useState } from 'react';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Eye,
  X,
} from 'lucide-react';
import { LOOKBOOK_ENTRIES, LookbookEntry } from '../data/products';
import { formatINR, useStore } from '../context/StoreContext';
import { ProductImage } from './ProductImage';

export function CampaignShowcaseStage() {
  const { products, openQuickView, navigateTo, playSound, triggerHaptic } =
    useStore();
  const [activeIndex, setActiveIndex] = useState(0);
  const [activeLookModal, setActiveLookModal] = useState<LookbookEntry | null>(
    null,
  );

  const stageRef = useRef<HTMLDivElement | null>(null);
  const pointerStartX = useRef<number | null>(null);

  const total = LOOKBOOK_ENTRIES.length;
  const activeLook = LOOKBOOK_ENTRIES[activeIndex] ?? LOOKBOOK_ENTRIES[0];
  const linkedProducts = products.filter((p) =>
    activeLook.productIds.includes(p.id),
  );
  const primaryProduct = linkedProducts[0] ?? products[0];

  const goTo = (nextIdx: number) => {
    const wrapped = ((nextIdx % total) + total) % total;
    if (wrapped === activeIndex) return;
    playSound('dialSelect', { step: wrapped });
    triggerHaptic('selection');
    setActiveIndex(wrapped);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLElement>) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      goTo(activeIndex + 1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      goTo(activeIndex - 1);
    }
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    pointerStartX.current = e.clientX;
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (pointerStartX.current === null) return;
    const dx = e.clientX - pointerStartX.current;
    pointerStartX.current = null;
    if (Math.abs(dx) > 42) {
      if (dx < 0) goTo(activeIndex + 1);
      else goTo(activeIndex - 1);
    }
  };

  const getStageOrigin = (imageSrc: string) => {
    const rect = stageRef.current?.getBoundingClientRect();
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

  return (
    <section
      id="lookbook-section"
      tabIndex={0}
      onKeyDown={handleKeyDown}
      aria-roledescription="carousel"
      aria-label="Architectural Winter Campaign Showcase"
      className="relative py-20 sm:py-28 bg-[#070B10] text-[#FAF8F2] overflow-hidden border-t border-white/10 focus:outline-none"
    >
      {/* Cool Blue / Glacial Teal Lighting Shift */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 74% 30%, rgba(14, 165, 233, 0.2) 0%, rgba(20, 184, 166, 0.1) 36%, rgba(7, 11, 16, 0.96) 74%)',
        }}
        aria-hidden="true"
      />

      <div className="relative z-10 max-w-[1440px] mx-auto px-4 sm:px-8 space-y-8">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-white/12">
          <div>
            <p className="font-tech-mono text-[11px] tracking-[0.22em] uppercase text-[#38BDF8]">
              Stage 03 · Architectural Campaign
            </p>
            <h2
              className="font-brutalist font-bold uppercase tracking-[-0.025em] text-[#FAF8F2] mt-1"
              style={{ fontSize: 'clamp(2rem, 4.2vw, 3.4rem)' }}
            >
              THE GLACIAL EDIT
            </h2>
          </div>

          <div className="flex items-center gap-4">
            <span className="font-tech-mono text-sm tracking-[0.16em] text-[#94A3B8] tabular-nums">
              {String(activeIndex + 1).padStart(2, '0')} /{' '}
              {String(total).padStart(2, '0')}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => goTo(activeIndex - 1)}
                aria-label="Previous campaign slide"
                className="anshe-btn anshe-tactile-ring w-11 h-11 rounded-full border border-white/20 bg-white/5 hover:bg-white/15 flex items-center justify-center text-[#FAF8F2] cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={() => goTo(activeIndex + 1)}
                aria-label="Next campaign slide"
                className="anshe-btn anshe-tactile-ring w-11 h-11 rounded-full border border-white/20 bg-white/5 hover:bg-white/15 flex items-center justify-center text-[#FAF8F2] cursor-pointer"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>

        {/* Full-Bleed Architectural Slide Stage */}
        <div
          ref={stageRef}
          onPointerDown={handlePointerDown}
          onPointerUp={handlePointerUp}
          className="relative w-full aspect-[4/5] sm:aspect-[16/9] min-h-[440px] max-h-[680px] rounded-3xl overflow-hidden border border-white/15 bg-[#0D131A] shadow-[0_36px_90px_-24px_rgba(14,165,233,0.28)] select-none"
        >
          {LOOKBOOK_ENTRIES.map((entry, idx) => {
            const isCurrent = idx === activeIndex;
            return (
              <div
                key={entry.id}
                aria-hidden={!isCurrent}
                className={`absolute inset-0 transition-all duration-700 ease-out ${
                  isCurrent
                    ? 'opacity-100 scale-100 z-10'
                    : 'opacity-0 scale-[1.03] z-0 pointer-events-none'
                }`}
              >
                <img
                  src={entry.image}
                  alt={`${entry.number} — ${entry.title}`}
                  loading={idx === 0 ? 'eager' : 'lazy'}
                  referrerPolicy="no-referrer"
                  style={{ objectPosition: entry.imagePosition ?? '50% 25%' }}
                  className="w-full h-full object-cover"
                  draggable={false}
                />
                <div
                  className="absolute inset-0 bg-gradient-to-t from-[#070B10]/92 via-[#070B10]/25 to-transparent"
                  aria-hidden="true"
                />
              </div>
            );
          })}

          {/* Foreground Editorial Caption & Direct Shop CTA */}
          <div className="absolute inset-x-0 bottom-0 z-20 p-5 sm:p-8 lg:p-10 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="space-y-2.5 max-w-xl">
              <div className="flex items-center gap-3">
                <span className="font-tech-mono text-[11px] tracking-[0.2em] uppercase text-[#38BDF8]">
                  {activeLook.number} · {activeLook.department}
                </span>
                <div className="flex items-center gap-1.5">
                  {activeLook.palette.map((hex) => (
                    <span
                      key={hex}
                      className="w-3 h-3 rounded-full border border-white/30"
                      style={{ backgroundColor: hex }}
                    />
                  ))}
                </div>
              </div>

              <h3 className="font-editorial text-3xl sm:text-4xl lg:text-5xl font-semibold text-[#FAF8F2] leading-[1.05]">
                {activeLook.title}
              </h3>

              <p className="text-xs sm:text-sm text-[#E2E8F0]/85 leading-relaxed">
                {activeLook.caption}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              {primaryProduct && (
                <button
                  type="button"
                  onClick={() =>
                    openQuickView(
                      primaryProduct.id,
                      getStageOrigin(activeLook.image),
                    )
                  }
                  className="anshe-btn anshe-tactile-ring min-h-[44px] px-5 rounded-full bg-[#FAF8F2] hover:bg-[#38BDF8] text-[#070B10] text-xs font-bold tracking-[0.12em] uppercase inline-flex items-center gap-2 cursor-pointer"
                >
                  <Eye className="w-4 h-4" />
                  <span>Shop This Look · {formatINR(primaryProduct.price)}</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  playSound('panelOpen');
                  triggerHaptic('transition');
                  setActiveLookModal(activeLook);
                }}
                className="anshe-btn anshe-tactile-ring min-h-[44px] px-5 rounded-full border border-white/25 bg-[#070B10]/70 hover:border-[#38BDF8] text-[#FAF8F2] text-xs font-semibold tracking-[0.12em] uppercase inline-flex items-center gap-2 cursor-pointer"
              >
                <span>Breakdown ({linkedProducts.length})</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Interactive Slide Selector Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
          {LOOKBOOK_ENTRIES.map((entry, idx) => {
            const active = idx === activeIndex;
            return (
              <button
                key={entry.id}
                type="button"
                onClick={() => goTo(idx)}
                className={`group rounded-2xl p-3 text-left border transition-all cursor-pointer min-h-[56px] ${
                  active
                    ? 'border-[#38BDF8] bg-[#0EA5E9]/15 text-[#FAF8F2]'
                    : 'border-white/10 bg-white/[0.03] text-[#FAF8F2]/65 hover:border-white/25 hover:text-[#FAF8F2]'
                }`}
              >
                <span className="font-tech-mono text-[10px] tracking-[0.16em] uppercase text-[#38BDF8] block">
                  0{idx + 1} · {entry.department}
                </span>
                <span className="text-xs font-semibold truncate block mt-0.5">
                  {entry.title}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Look Breakdown Modal */}
      {activeLookModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={`Explore ${activeLookModal.number}`}
        >
          <div
            className="fixed inset-0 bg-[#070B10]/75"
            onClick={() => {
              playSound('panelClose');
              setActiveLookModal(null);
            }}
          />
          <div className="relative w-full max-w-3xl anshe-glass-dark text-[#F4F2ED] rounded-3xl overflow-hidden grid grid-cols-1 md:grid-cols-12 max-h-[88dvh]">
            <button
              type="button"
              onClick={() => {
                playSound('panelClose');
                setActiveLookModal(null);
              }}
              className="anshe-btn anshe-tactile-ring anshe-glass-dark absolute top-3.5 right-3.5 z-20 w-11 h-11 rounded-full flex items-center justify-center text-[#F4F2ED] cursor-pointer"
              aria-label="Close lookbook preview"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="md:col-span-5 bg-[#12131A]">
              <img
                src={activeLookModal.image}
                alt={activeLookModal.title}
                style={{
                  objectPosition: activeLookModal.imagePosition ?? '50% 25%',
                }}
                className="w-full h-56 md:h-full object-cover"
              />
            </div>

            <div className="md:col-span-7 p-6 sm:p-7 overflow-y-auto space-y-5">
              <div>
                <p className="font-tech-mono text-[11px] font-semibold tracking-[0.18em] uppercase text-[#38BDF8]">
                  {activeLookModal.number} · {activeLookModal.department} ·
                  Curated Pairing
                </p>
                <h3 className="font-editorial text-3xl font-semibold text-[#F4F2ED] mt-1">
                  {activeLookModal.title}
                </h3>
                <p className="mt-2 text-sm text-[#F4F2ED]/75">
                  {activeLookModal.stylingNote}
                </p>
              </div>

              <div className="space-y-3 pt-3 border-t border-white/10">
                <p className="text-[11px] font-semibold tracking-[0.14em] uppercase text-[#F4F2ED]/55">
                  Featured Pieces in This Look
                </p>
                {products
                  .filter((p) => activeLookModal.productIds.includes(p.id))
                  .map((product) => (
                    <div
                      key={product.id}
                      className="p-3 rounded-2xl bg-white/[0.04] border border-white/10 flex items-center gap-3.5"
                    >
                      <ProductImage
                        product={product}
                        className="w-16 h-16 rounded-xl shrink-0"
                        aspectClassName="aspect-square"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="text-[11px] text-[#F4F2ED]/55 uppercase tracking-[0.08em]">
                          {product.category}
                        </p>
                        <p className="text-sm font-semibold text-[#F4F2ED] truncate">
                          {product.name}
                        </p>
                        <p className="text-xs font-semibold text-[#38BDF8] tabular-nums">
                          {formatINR(product.price)}
                        </p>
                      </div>
                      <div className="flex flex-col sm:flex-row gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            setActiveLookModal(null);
                            openQuickView(product.id);
                          }}
                          className="anshe-btn h-9 px-3 rounded-full bg-[#F4F2ED] text-[#070709] text-[10px] font-bold tracking-[0.1em] uppercase cursor-pointer whitespace-nowrap"
                        >
                          QUICK VIEW
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setActiveLookModal(null);
                            navigateTo('product', { productId: product.id });
                          }}
                          className="anshe-btn h-9 px-3 rounded-full bg-white/[0.06] border border-white/15 text-[#F4F2ED] text-[10px] font-semibold tracking-[0.1em] uppercase cursor-pointer whitespace-nowrap"
                        >
                          Details
                        </button>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
