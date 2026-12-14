import React, { useRef, useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { LookbookEntry, Product } from '../data/products';
import { formatINR, useStore } from '../context/StoreContext';

interface Lookbook3DCarouselProps {
  entries: LookbookEntry[];
  products: Product[];
  onExploreLook: (look: LookbookEntry) => void;
}

export function Lookbook3DCarousel({
  entries,
  products,
  onExploreLook,
}: Lookbook3DCarouselProps) {
  const { navigateTo, playSound, triggerHaptic } = useStore();
  const [activeIndex, setActiveIndex] = useState(0);
  const pointerStartX = useRef<number | null>(null);
  const total = entries.length;

  const prefersReducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const goTo = (nextIdx: number) => {
    const wrapped = ((nextIdx % total) + total) % total;
    if (wrapped === activeIndex) return;
    playSound('cardHover', { intensity: 1.1 });
    triggerHaptic('light');
    setActiveIndex(wrapped);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    pointerStartX.current = e.clientX;
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (pointerStartX.current === null) return;
    const dx = e.clientX - pointerStartX.current;
    pointerStartX.current = null;
    if (Math.abs(dx) > 48) {
      if (dx < 0) goTo(activeIndex + 1);
      else goTo(activeIndex - 1);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      goTo(activeIndex + 1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      goTo(activeIndex - 1);
    }
  };

  const getRelativeOffset = (index: number): number => {
    let diff = index - activeIndex;
    if (diff > total / 2) diff -= total;
    if (diff < -total / 2) diff += total;
    return diff;
  };

  return (
    <div
      className="mt-10 select-none focus:outline-none"
      tabIndex={0}
      onKeyDown={handleKeyDown}
      role="region"
      aria-roledescription="carousel"
      aria-label="Winter Lookbook 3D Editorial Carousel"
    >
      {/* 3D Layered Stage */}
      <div
        className="relative w-full h-[540px] sm:h-[490px] lg:h-[500px] overflow-hidden flex items-center justify-center anshe-3d-scene"
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
      >
        <div className="relative w-full h-full flex items-center justify-center anshe-3d-preserve">
          {entries.map((look, idx) => {
            const offset = getRelativeOffset(idx);
            const isActive = offset === 0;
            const isLeft = offset === -1;
            const isRight = offset === 1;
            const isHiddenBack = !isActive && !isLeft && !isRight;

            const linkedProducts = products.filter((p) =>
              look.productIds.includes(p.id),
            );

            let transform = 'translate3d(0px, 0px, 60px) scale(1) rotateY(0deg)';
            let opacity = 1;
            let zIndex = 30;
            let filter = 'none';

            if (isLeft) {
              transform = prefersReducedMotion
                ? 'translate3d(-38%, 0px, 0px) scale(0.9)'
                : 'translate3d(-56%, 12px, -130px) scale(0.84) rotateY(16deg)';
              opacity = 0.54;
              zIndex = 20;
              filter = 'blur(1.2px)';
            } else if (isRight) {
              transform = prefersReducedMotion
                ? 'translate3d(38%, 0px, 0px) scale(0.9)'
                : 'translate3d(56%, 12px, -130px) scale(0.84) rotateY(-16deg)';
              opacity = 0.54;
              zIndex = 20;
              filter = 'blur(1.2px)';
            } else if (isHiddenBack) {
              transform = prefersReducedMotion
                ? 'translate3d(0px, 0px, 0px) scale(0.84)'
                : 'translate3d(0px, 24px, -240px) scale(0.72) rotateY(0deg)';
              opacity = 0;
              zIndex = 10;
              filter = 'blur(2px)';
            }

            return (
              <article
                key={look.id}
                aria-hidden={!isActive}
                onClick={() => {
                  if (!isActive && !isHiddenBack) {
                    goTo(idx);
                  }
                }}
                style={{
                  transform,
                  opacity,
                  zIndex,
                  filter,
                  transition: prefersReducedMotion
                    ? 'opacity 200ms ease'
                    : 'transform 620ms cubic-bezier(0.22, 1, 0.36, 1), opacity 480ms ease, filter 480ms ease',
                }}
                className={`absolute w-[92%] max-w-[780px] rounded-3xl overflow-hidden bg-[#F1EBDD] border shadow-[0_32px_68px_-24px_rgba(37,39,33,0.3)] flex flex-col sm:flex-row items-stretch ${
                  isActive
                    ? 'border-[#657451]/35 pointer-events-auto'
                    : isHiddenBack
                      ? 'border-[#252721]/10 pointer-events-none'
                      : 'border-[#252721]/15 cursor-pointer hover:opacity-80'
                }`}
              >
                {/* Editorial Media */}
                <div className="sm:w-[46%] relative overflow-hidden bg-[#E5DEC9] shrink-0">
                  <img
                    src={look.image}
                    alt={`${look.number}: ${look.title}`}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    style={{ objectPosition: look.imagePosition ?? '50% 30%' }}
                    className="w-full h-56 sm:h-[420px] object-cover"
                    draggable={false}
                  />
                  <div
                    className="absolute inset-0 bg-gradient-to-t from-[#252721]/65 via-transparent to-transparent pointer-events-none"
                    aria-hidden="true"
                  />
                  <span className="absolute bottom-3.5 left-4 text-[11px] font-semibold tracking-[0.18em] uppercase text-[#FAF8F2]">
                    {look.number} · {look.department}
                  </span>
                </div>

                {/* Outfit Breakdown */}
                <div className="sm:w-[54%] p-5 sm:p-7 flex flex-col justify-between gap-4">
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2.5">
                      <div className="flex items-center gap-1.5">
                        {look.palette.map((hex) => (
                          <span
                            key={hex}
                            className="w-3.5 h-3.5 rounded-full border border-[#252721]/20"
                            style={{ backgroundColor: hex }}
                          />
                        ))}
                      </div>
                      <span className="text-[11px] font-semibold tracking-[0.14em] uppercase text-[#657451] tabular-nums">
                        0{idx + 1} / 0{total}
                      </span>
                    </div>

                    <h3 className="font-editorial text-2xl sm:text-[28px] font-semibold leading-snug text-[#252721]">
                      {look.title}
                    </h3>

                    <p className="mt-2 text-xs sm:text-sm leading-relaxed text-[#252721]/75 line-clamp-3">
                      {look.caption}
                    </p>

                    {/* Linked Products List */}
                    <div className="mt-3.5 pt-3 border-t border-[#252721]/10 space-y-1">
                      {linkedProducts.map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          tabIndex={isActive ? 0 : -1}
                          onClick={(e) => {
                            e.stopPropagation();
                            const article = e.currentTarget.closest('article');
                            const imgEl = article?.querySelector('img');
                            const rect = (
                              imgEl ?? e.currentTarget
                            ).getBoundingClientRect();
                            navigateTo('product', {
                              productId: item.id,
                              origin: {
                                rect: {
                                  left: rect.left,
                                  top: rect.top,
                                  width: rect.width,
                                  height: rect.height,
                                },
                                imageSrc: item.primaryImage,
                              },
                            });
                          }}
                          className="w-full flex items-center justify-between text-left py-1 text-xs hover:text-[#657451] transition-colors cursor-pointer"
                        >
                          <span className="font-medium truncate pr-2">
                            {item.name}
                          </span>
                          <span className="tabular-nums text-[#252721]/65 shrink-0">
                            {formatINR(item.price)}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <button
                    type="button"
                    tabIndex={isActive ? 0 : -1}
                    onClick={(e) => {
                      e.stopPropagation();
                      onExploreLook(look);
                    }}
                    className="anshe-btn anshe-tactile-ring h-10 px-5 rounded-full bg-[#252721] hover:bg-[#414C35] text-[#FAF8F2] text-[11px] font-semibold tracking-[0.14em] uppercase inline-flex items-center justify-center gap-2 self-start cursor-pointer"
                  >
                    <span>EXPLORE NOW</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>

        {/* Left / Right Floating Frosted Navigation Arrows */}
        <button
          type="button"
          onClick={() => goTo(activeIndex - 1)}
          aria-label="Previous lookbook entry"
          className="anshe-btn anshe-tactile-ring anshe-glass-light absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 z-40 w-10 h-10 sm:w-11 sm:h-11 rounded-full flex items-center justify-center text-[#252721] cursor-pointer"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        <button
          type="button"
          onClick={() => goTo(activeIndex + 1)}
          aria-label="Next lookbook entry"
          className="anshe-btn anshe-tactile-ring anshe-glass-light absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 z-40 w-10 h-10 sm:w-11 sm:h-11 rounded-full flex items-center justify-center text-[#252721] cursor-pointer"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>

      {/* Chapter Selector Strip */}
      <div className="mt-5 flex items-center justify-center flex-wrap gap-2">
        {entries.map((look, idx) => {
          const active = idx === activeIndex;
          return (
            <button
              key={look.id}
              type="button"
              onClick={() => goTo(idx)}
              className={`anshe-btn anshe-tactile-ring h-9 px-4 rounded-full text-xs font-semibold tracking-[0.1em] uppercase transition-colors cursor-pointer ${
                active
                  ? 'bg-[#657451] text-[#FAF8F2]'
                  : 'bg-[#F1EBDD] border border-[#252721]/12 text-[#252721]/75 hover:border-[#657451]/50'
              }`}
            >
              {look.number}
            </button>
          );
        })}
      </div>
    </div>
  );
}
