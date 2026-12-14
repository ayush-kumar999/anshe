import React, { useRef, useState } from 'react';
import { ArrowDown } from 'lucide-react';
import { ErrorBoundary } from './ErrorBoundary';
import { SHOWROOM_KEYFRAMES, ThreeScene } from './ThreeScene';
import { useStore } from '../context/StoreContext';

export function Hero() {
  const { navigateTo, playSound, triggerHaptic } = useStore();
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const [activeStage, setActiveStage] = useState(0);
  const [stageOverride, setStageOverride] = useState<number | null>(null);

  const currentStageIndex = stageOverride ?? activeStage;
  const currentFrame =
    SHOWROOM_KEYFRAMES[currentStageIndex] ?? SHOWROOM_KEYFRAMES[0];

  const handleStageSelect = (idx: number) => {
    playSound('dialSelect', { step: idx });
    triggerHaptic('selection');
    setStageOverride(idx);
    window.setTimeout(() => {
      const onNextScroll = () => {
        setStageOverride(null);
      };
      window.addEventListener('scroll', onNextScroll, {
        passive: true,
        once: true,
      });
    }, 50);
  };

  return (
    <section
      ref={scrollContainerRef}
      className="relative w-full h-[200vh] sm:h-[235vh] bg-[#F1EBDD]"
      aria-label="ANSHE Winter Editorial Showcase"
    >
      {/* Sticky full-viewport 3D-perspective photography showcase */}
      <div className="sticky top-0 h-screen w-full overflow-hidden">
        <ErrorBoundary
          fallback={
            <div className="w-full h-full bg-[#F1EBDD] flex items-center justify-center p-8 text-center">
              <div>
                <p className="font-editorial text-4xl text-[#252721]">
                  BEYOND THE SEASON.
                </p>
                <p className="mt-2 text-sm text-[#252721]/70">
                  Elevated essentials. Timeless silhouettes. Made for colder days.
                </p>
              </div>
            </div>
          }
        >
          <ThreeScene
            scrollContainerRef={scrollContainerRef}
            targetStageOverride={stageOverride}
            onStageChange={(idx) => setActiveStage(idx)}
          />
        </ErrorBoundary>

        {/* Bottom Editorial Stage Controls Overlay */}
        <div className="pointer-events-none absolute inset-0 max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10 pt-18 sm:pt-22 pb-5 flex flex-col justify-end anshe-3d-scene">
          {/* Bottom Editorial Stage Controls */}
          <div className="pointer-events-auto flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-safe">
            <div className="anshe-glass-light rounded-2xl px-4 py-3 max-w-md">
              <p className="text-[11px] font-semibold tracking-[0.15em] uppercase text-[#657451]">
                {currentFrame.label}
              </p>
              <p className="text-xs sm:text-[13px] text-[#252721]/80 mt-0.5">
                {currentFrame.caption}
              </p>
              <div className="mt-2.5 flex items-center gap-1.5 flex-wrap">
                {SHOWROOM_KEYFRAMES.map((kf, idx) => (
                  <button
                    key={kf.label}
                    type="button"
                    onClick={() => handleStageSelect(idx)}
                    className={`anshe-tactile-ring h-7 px-2.5 rounded-full text-[11px] font-medium transition-colors cursor-pointer tabular-nums ${
                      currentStageIndex === idx
                        ? 'bg-[#657451] text-[#FAF8F2]'
                        : 'bg-[#252721]/8 text-[#252721]/75 hover:bg-[#252721]/14'
                    }`}
                    aria-label={`View editorial stage ${idx + 1}: ${kf.label}`}
                  >
                    0{idx + 1}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={() =>
                navigateTo('home', { scrollToId: 'featured-showcase-section' })
              }
              className="hidden sm:inline-flex anshe-btn anshe-tactile-ring anshe-glass-light h-10 px-4 rounded-full items-center gap-2 text-xs font-medium text-[#252721]/80 hover:text-[#252721] cursor-pointer whitespace-nowrap shrink-0"
            >
              <span>Scroll to explore</span>
              <ArrowDown className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
