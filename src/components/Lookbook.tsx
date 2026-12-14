import React, { useRef, useState } from 'react';
import { X } from 'lucide-react';
import { ArrowRight } from 'lucide-react';
import { LOOKBOOK_ENTRIES, LookbookEntry } from '../data/products';
import { formatINR, useStore } from '../context/StoreContext';
import { useScrollDepth } from '../hooks/useScrollDepth';
import { useInteractiveTilt } from '../hooks/useInteractiveTilt';
import { ProductImage } from './ProductImage';
import { Lookbook3DCarousel } from './Lookbook3DCarousel';

export function Lookbook() {
  const { products, navigateTo, openQuickView, playSound, triggerHaptic } =
    useStore();
  const [activeLook, setActiveLook] = useState<LookbookEntry | null>(null);
  const sectionRef = useRef<HTMLDivElement | null>(null);

  useScrollDepth(sectionRef, {
    selector: '[data-depth-card]',
    deps: [],
    onMilestone: () => {
      playSound('scrollMilestone');
      triggerHaptic('light');
    },
  });

  const { tiltProps: spectrumTiltProps } = useInteractiveTilt<HTMLDivElement>({
    maxTilt: 6,
    scale: 1.02,
    perspective: 1400,
  });

  const handleOpenLook = (look: LookbookEntry) => {
    playSound('panelOpen');
    triggerHaptic('transition');
    setActiveLook(look);
  };

  const handleCloseLook = () => {
    playSound('panelClose');
    triggerHaptic('light');
    setActiveLook(null);
  };

  const getLookRowOrigin = (buttonEl: HTMLElement, imageSrc: string) => {
    const row = buttonEl.closest('[data-look-row]');
    const target = row?.querySelector('img') ?? row ?? buttonEl;
    const rect = target.getBoundingClientRect();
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
    <div ref={sectionRef}>
      {/* Winter Lookbook Section — 3D Layered Carousel */}
      <section
        id="lookbook-section"
        className="py-16 sm:py-24 bg-[#FAF8F2] border-t border-[#252721]/10 overflow-x-hidden"
      >
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10">
          <div
            className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-8 border-b border-[#252721]/10"
            data-depth-card
            data-depth-milestone
          >
            <div>
              <p className="text-[11px] font-semibold tracking-[0.18em] uppercase text-[#657451]">
                Editorial Study · Winter Styling
              </p>
              <h2 className="font-editorial text-4xl sm:text-5xl font-semibold text-[#252721] mt-1">
                Winter Lookbook
              </h2>
            </div>
            <p className="text-sm text-[#252721]/70 max-w-md">
              Four architectural winter pairings across Men, Women, and Kids—constructed
              around muted olive, warm cream, espresso leather, and charcoal wool.
            </p>
          </div>

          <Lookbook3DCarousel
            entries={LOOKBOOK_ENTRIES}
            products={products}
            onExploreLook={handleOpenLook}
          />
        </div>
      </section>

      {/* Brand Story Section — Layered 3D Scroll Depth */}
      <section
        id="brand-story-section"
        className="py-16 sm:py-24 bg-[#252721] text-[#F1EBDD] overflow-hidden"
      >
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center anshe-3d-scene">
          <div
            className="lg:col-span-6 space-y-6"
            data-depth-card
            data-depth-milestone
          >
            <p className="text-[11px] font-semibold tracking-[0.2em] uppercase text-[#B49A75]">
              Brand Philosophy
            </p>
            <h2 className="font-editorial text-4xl sm:text-5xl lg:text-[54px] leading-[1.05] font-semibold text-[#FAF8F2]">
              MORE THAN WHAT YOU WEAR.
            </h2>
            <p className="text-base sm:text-lg leading-relaxed text-[#F1EBDD]/82 max-w-xl">
              ANSHE represents modern individuality through thoughtful design,
              elevated essentials and timeless winter streetwear silhouettes.
            </p>
            <p className="text-sm leading-relaxed text-[#F1EBDD]/68 max-w-xl">
              Every garment is proportioned for quiet confidence in colder
              months—combining insulated volume, brushed fleece weight, and
              disciplined neutral tailoring without visual noise.
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => navigateTo('shop', { resetFilters: true })}
                className="anshe-btn anshe-tactile-ring h-11 px-6 rounded-full bg-[#657451] hover:bg-[#414C35] text-[#FAF8F2] text-xs font-semibold tracking-[0.14em] uppercase inline-flex items-center gap-2 cursor-pointer"
              >
                <span>SHOP COLLECTION</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() =>
                  navigateTo('shop', { presetCategory: 'Winter Essentials' })
                }
                className="anshe-btn anshe-tactile-ring h-11 px-6 rounded-full border border-[#F1EBDD]/25 hover:border-[#F1EBDD]/55 text-[#FAF8F2] text-xs font-semibold tracking-[0.14em] uppercase cursor-pointer"
              >
                WINTER ESSENTIALS
              </button>
            </div>
          </div>

          <div className="lg:col-span-6 grid grid-cols-2 gap-4 items-stretch anshe-3d-preserve">
            <div
              data-depth-card
              data-depth-parallax="18"
              className="rounded-3xl overflow-hidden border border-[#F1EBDD]/12 bg-[#414C35] shadow-[0_28px_60px_-24px_rgba(0,0,0,0.6)]"
            >
              <img
                src="/src/assets/images/lookbook_leather_streetwear_1797266969239.jpg"
                alt="ANSHE espresso leather jacket and charcoal pleated trousers editorial portrait"
                loading="lazy"
                referrerPolicy="no-referrer"
                className="w-full h-full min-h-[300px] object-cover object-top"
              />
            </div>
            <div className="flex flex-col gap-4">
              <div
                data-depth-card
                data-depth-parallax="-14"
                className="rounded-3xl overflow-hidden border border-[#F1EBDD]/12 bg-[#414C35] flex-1 shadow-[0_24px_50px_-20px_rgba(0,0,0,0.5)]"
              >
                <img
                  src="/src/assets/images/hero_black_editorial_1797266966291.jpg"
                  alt="ANSHE jet black winter puffer and charcoal trousers editorial"
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  className="w-full h-full min-h-[180px] object-cover object-[50%_24%]"
                />
              </div>
              <div data-depth-card className="anshe-3d-scene">
                <div
                  {...spectrumTiltProps}
                  className="relative overflow-hidden anshe-tilt-surface rounded-3xl p-5 bg-[#414C35] border border-[#F1EBDD]/12 space-y-2"
                >
                  <div className="anshe-specular-overlay" aria-hidden="true" />
                  <p className="relative text-[11px] font-semibold tracking-[0.16em] uppercase text-[#B49A75]">
                    Garment Spectrum
                  </p>
                  <p className="relative font-editorial text-xl text-[#FAF8F2]">
                    Jet Black · Charcoal · Espresso · Camel · Navy · Indigo
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Explore Look Modal */}
      {activeLook && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={`Explore ${activeLook.number}`}
        >
          <div
            className="fixed inset-0 bg-[#252721]/60"
            onClick={handleCloseLook}
          />
          <div className="relative w-full max-w-3xl anshe-glass-light rounded-3xl overflow-hidden grid grid-cols-1 md:grid-cols-12 max-h-[88vh]">
            <button
              type="button"
              onClick={handleCloseLook}
              className="anshe-btn anshe-tactile-ring anshe-glass-light absolute top-3.5 right-3.5 z-20 w-10 h-10 rounded-full flex items-center justify-center text-[#252721] cursor-pointer"
              aria-label="Close lookbook preview"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="md:col-span-5 bg-[#E5DEC9]">
              <img
                src={activeLook.image}
                alt={activeLook.title}
                style={{ objectPosition: activeLook.imagePosition ?? '50% 25%' }}
                className="w-full h-60 md:h-full object-cover"
              />
            </div>

            <div className="md:col-span-7 p-6 sm:p-7 overflow-y-auto space-y-5">
              <div>
                <p className="text-[11px] font-semibold tracking-[0.18em] uppercase text-[#657451]">
                  {activeLook.number} · {activeLook.department} · Curated Pairing
                </p>
                <h3 className="font-editorial text-3xl font-semibold text-[#252721] mt-1">
                  {activeLook.title}
                </h3>
                <p className="mt-2 text-sm text-[#252721]/75">
                  {activeLook.stylingNote}
                </p>
              </div>

              <div className="space-y-3 pt-3 border-t border-[#252721]/10">
                <p className="text-[11px] font-semibold tracking-[0.14em] uppercase text-[#252721]/60">
                  Featured Pieces in This Look
                </p>
                {products
                  .filter((p) => activeLook.productIds.includes(p.id))
                  .map((product) => (
                    <div
                      key={product.id}
                      data-look-row
                      className="p-3 rounded-2xl bg-[#F1EBDD] border border-[#252721]/10 flex items-center gap-3.5"
                    >
                      <ProductImage
                        product={product}
                        className="w-16 h-16 rounded-xl shrink-0"
                        aspectClassName="aspect-square"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="text-[11px] text-[#252721]/60 uppercase tracking-[0.08em]">
                          {product.category}
                        </p>
                        <p className="text-sm font-semibold text-[#252721] truncate">
                          {product.name}
                        </p>
                        <p className="text-xs font-semibold text-[#657451] tabular-nums">
                          {formatINR(product.price)}
                        </p>
                      </div>
                      <div className="flex flex-col sm:flex-row gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={(e) => {
                            const origin = getLookRowOrigin(
                              e.currentTarget,
                              product.primaryImage,
                            );
                            setActiveLook(null);
                            openQuickView(product.id, origin);
                          }}
                          className="anshe-btn h-8 px-3 rounded-full bg-[#657451] text-[#FAF8F2] text-[10px] font-semibold tracking-[0.1em] uppercase cursor-pointer whitespace-nowrap"
                        >
                          QUICK VIEW
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            const origin = getLookRowOrigin(
                              e.currentTarget,
                              product.primaryImage,
                            );
                            setActiveLook(null);
                            navigateTo('product', {
                              productId: product.id,
                              origin,
                            });
                          }}
                          className="anshe-btn h-8 px-3 rounded-full bg-[#FAF8F2] border border-[#252721]/14 text-[#252721] text-[10px] font-semibold tracking-[0.1em] uppercase cursor-pointer whitespace-nowrap"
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
    </div>
  );
}
