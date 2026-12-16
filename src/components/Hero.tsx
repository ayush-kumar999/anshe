import React from 'react';
import { ArrowDown, ArrowRight } from 'lucide-react';
import { MallDepartmentFilter } from '../data/products';
import { WINTER_EDITIONS, WinterEdition } from '../data/editions';
import { useStore } from '../context/StoreContext';
import { ErrorBoundary } from './ErrorBoundary';
import { OraScrollCanvas } from './OraScrollCanvas';

interface HeroProps {
  activeEdition: WinterEdition;
  onSelectEdition: (edition: WinterEdition) => void;
  onExploreCatalog?: (dept: MallDepartmentFilter) => void;
  scrollProgress: number;
}

export function Hero({
  activeEdition,
  onSelectEdition,
  onExploreCatalog,
  scrollProgress,
}: HeroProps) {
  const { navigateTo, products, playSound, triggerHaptic } = useStore();

  return (
    <section
      className="relative w-full min-h-[100dvh] bg-[#070709] text-[#F4F2ED] overflow-hidden flex items-center"
      aria-label="ANSHE Winter Atelier Hero Showcase"
    >
      {/* Dynamic Edition Ambient Radial Lighting */}
      <div
        className="pointer-events-none absolute inset-0 transition-all duration-700"
        style={{
          background: `radial-gradient(circle at 72% 44%, ${activeEdition.glowRgba} 0%, ${activeEdition.secondaryGlowRgba} 36%, rgba(7, 7, 9, 0.98) 74%)`,
        }}
        aria-hidden="true"
      />

      {/* Fine Architectural Grid */}
      <div
        className="pointer-events-none absolute inset-0 opacity-20"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(244,242,237,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(244,242,237,0.06) 1px, transparent 1px)',
          backgroundSize: '84px 84px',
        }}
        aria-hidden="true"
      />

      {/* Scroll-Coupled 3D Interactive Monolith */}
      <div className="pointer-events-none absolute inset-0 lg:left-[36%] z-0">
        <ErrorBoundary
          fallback={
            <div className="w-full h-full flex items-center justify-center opacity-40">
              <div
                className="w-64 h-64 rounded-full border"
                style={{ borderColor: activeEdition.accentHex }}
              />
            </div>
          }
        >
          <OraScrollCanvas
            edition={activeEdition}
            scrollProgress={scrollProgress}
            variant="hero"
          />
        </ErrorBoundary>
      </div>

      {/* Foreground Editorial Typography + Controls */}
      <div className="relative z-10 w-full max-w-[1440px] mx-auto px-4 sm:px-8 pt-24 pb-16 sm:pt-28 sm:pb-20 grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
        <div className="lg:col-span-8 space-y-6">
          <p
            className="font-tech-mono text-[11px] sm:text-xs tracking-[0.22em] uppercase transition-colors duration-500"
            style={{ color: activeEdition.accentHex }}
          >
            Winter 2026 · {activeEdition.name} · Men · Women · Kids
          </p>

          <h1
            className="font-brutalist font-extrabold uppercase tracking-[-0.035em] leading-[0.9] text-[#F4F2ED]"
            style={{ fontSize: 'clamp(2.55rem, 6.6vw, 5.9rem)' }}
          >
            ARCHITECTURAL
            <br />
            WINTER. IN MOTION.
          </h1>

          <p className="text-sm sm:text-base text-[#F4F2ED]/75 max-w-xl leading-relaxed">
            Scroll-driven outerwear, 480GSM brushed fleece, fine merino knitwear,
            and steel horology across {products.length} tailored winter designs—calibrated
            to move effortlessly with light and temperature.
          </p>

          {/* Interactive Edition Theme Pills (Switch Active 3D Lighting & Accent Live) */}
          <div className="space-y-2 pt-1">
            <p className="font-tech-mono text-[10px] tracking-[0.18em] uppercase text-[#F4F2ED]/50">
              Active Edition Light &amp; Material Study
            </p>
            <div
              className="flex flex-wrap items-center gap-2"
              role="radiogroup"
              aria-label="Select hero lighting edition"
            >
              {WINTER_EDITIONS.map((ed, idx) => {
                const active = ed.id === activeEdition.id;
                return (
                  <button
                    key={ed.id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => {
                      playSound('dialSelect', { step: idx });
                      triggerHaptic('selection');
                      onSelectEdition(ed);
                    }}
                    className={`anshe-btn anshe-tactile-ring min-h-[42px] px-4 rounded-full border text-xs font-semibold tracking-[0.08em] uppercase inline-flex items-center gap-2 cursor-pointer transition-all whitespace-nowrap ${
                      active
                        ? 'bg-[#F4F2ED] text-[#070709] border-[#F4F2ED]'
                        : 'bg-[#0B0B0F]/85 text-[#F4F2ED]/80 border-white/15 hover:border-white/40'
                    }`}
                  >
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: ed.accentHex }}
                    />
                    <span>
                      {ed.index} · {ed.shortName}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Primary Actions & Department Quick-Entry */}
          <div className="pt-2 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => {
                if (onExploreCatalog) {
                  onExploreCatalog('All');
                } else {
                  navigateTo('shop', { resetFilters: true });
                }
              }}
              className="anshe-btn anshe-tactile-ring min-h-[46px] px-7 rounded-full text-[#070709] text-xs font-bold tracking-[0.14em] uppercase inline-flex items-center gap-2 cursor-pointer transition-colors"
              style={{ backgroundColor: activeEdition.accentHex }}
            >
              <span>Explore All {products.length} Pieces</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-2">
              {(['Men', 'Women', 'Kids'] as const).map((dept) => (
                <button
                  key={dept}
                  type="button"
                  onClick={() => {
                    if (onExploreCatalog) {
                      onExploreCatalog(dept);
                    } else {
                      navigateTo('shop', { presetDepartment: dept });
                    }
                  }}
                  className="anshe-btn anshe-tactile-ring min-h-[44px] px-4 sm:px-5 rounded-full border border-white/20 bg-white/[0.04] hover:bg-white/14 text-[#F4F2ED] text-xs font-semibold tracking-[0.12em] uppercase cursor-pointer"
                >
                  {dept}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right Bottom Optical HUD Readout & Scroll Narrative Trigger (No backdrop-filter over WebGL) */}
        <div className="lg:col-span-4 flex flex-col items-start lg:items-end justify-end gap-4">
          <div
            className="anshe-canvas-hud-dark rounded-2xl px-4 py-3.5 max-w-xs transition-colors duration-500"
            style={{ borderColor: `${activeEdition.accentHex}40` }}
          >
            <p
              className="font-tech-mono text-[10px] tracking-[0.18em] uppercase"
              style={{ color: activeEdition.accentHex }}
            >
              {activeEdition.index} · {activeEdition.name}
            </p>
            <p className="text-xs text-[#F4F2ED]/85 mt-1">
              {activeEdition.subtitle}
            </p>
          </div>

          <button
            type="button"
            onClick={() =>
              navigateTo('home', { scrollToId: 'scroll-showcase-section' })
            }
            className="anshe-btn anshe-tactile-ring min-h-[44px] px-5 rounded-full border border-white/20 bg-[#0B0B0F]/85 hover:border-white/45 text-[#F4F2ED] text-xs font-medium tracking-[0.12em] uppercase inline-flex items-center gap-2 cursor-pointer"
          >
            <span>Scroll to Explore</span>
            <ArrowDown className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </section>
  );
}
