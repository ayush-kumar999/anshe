import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { useStore } from '../context/StoreContext';

export function ProductSpotlightTransition() {
  const {
    spotlightTransition,
    revealSpotlightTarget,
    completeSpotlightTransition,
    reverseCloseTransition,
    swapReverseClosePage,
    completeReverseClose,
  } = useStore();

  const overlayRef = useRef<HTMLDivElement | null>(null);
  const backdropRef = useRef<HTMLDivElement | null>(null);
  const topShutterRef = useRef<HTMLDivElement | null>(null);
  const bottomShutterRef = useRef<HTMLDivElement | null>(null);
  const sharedCardRef = useRef<HTMLDivElement | null>(null);
  const titleCardRef = useRef<HTMLDivElement | null>(null);
  const ruleRef = useRef<HTMLDivElement | null>(null);

  const reverseOverlayRef = useRef<HTMLDivElement | null>(null);
  const reverseTopRef = useRef<HTMLDivElement | null>(null);
  const reverseBottomRef = useRef<HTMLDivElement | null>(null);
  const reverseTintRef = useRef<HTMLDivElement | null>(null);

  const revealTargetRef = useRef(revealSpotlightTarget);
  const completeSpotlightRef = useRef(completeSpotlightTransition);
  const swapReverseRef = useRef(swapReverseClosePage);
  const completeReverseRef = useRef(completeReverseClose);

  useEffect(() => {
    revealTargetRef.current = revealSpotlightTarget;
    completeSpotlightRef.current = completeSpotlightTransition;
    swapReverseRef.current = swapReverseClosePage;
    completeReverseRef.current = completeReverseClose;
  }, [
    completeReverseClose,
    completeSpotlightTransition,
    revealSpotlightTarget,
    swapReverseClosePage,
  ]);

  // Entry Spotlight Transition (~1.05s)
  useEffect(() => {
    if (!spotlightTransition) return;
    const root = overlayRef.current;
    if (!root) return;

    const vw = typeof window !== 'undefined' ? window.innerWidth : 1280;
    const vh = typeof window !== 'undefined' ? window.innerHeight : 800;

    const fallbackW = Math.min(260, vw * 0.64);
    const fallbackH = fallbackW * 1.2;
    const originRect = spotlightTransition.origin?.rect ?? {
      left: vw / 2 - fallbackW / 2,
      top: vh / 2 - fallbackH / 2 + 24,
      width: fallbackW,
      height: fallbackH,
    };

    const targetW = Math.min(340, vw * 0.72);
    const targetH = Math.min(420, vh * 0.56);
    const dx = vw / 2 - (originRect.left + originRect.width / 2);
    const dy = vh / 2 - (originRect.top + originRect.height / 2);
    const scaleX = targetW / Math.max(80, originRect.width);
    const scaleY = targetH / Math.max(80, originRect.height);
    const liftScale = Math.min(1.45, Math.max(1.06, Math.min(scaleX, scaleY)));

    let targetRevealed = false;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        onComplete: () => {
          if (!targetRevealed) {
            targetRevealed = true;
            revealTargetRef.current();
          }
          completeSpotlightRef.current();
        },
      });

      // STEP 1 (0.00s – 0.35s): Shared-Element 3D Lift & Editorial Curtain Wipe
      tl.fromTo(
        backdropRef.current,
        { opacity: 0 },
        { opacity: 1, duration: 0.32, ease: 'power2.out' },
        0,
      )
        .fromTo(
          sharedCardRef.current,
          {
            x: 0,
            y: 0,
            scale: 1,
            rotateY: 0,
            rotateX: 0,
            opacity: 1,
            transformPerspective: 1400,
          },
          {
            x: dx,
            y: dy,
            scale: liftScale,
            rotateY: -14,
            rotateX: 4,
            duration: 0.35,
            ease: 'power3.out',
            force3D: true,
          },
          0,
        )
        .fromTo(
          topShutterRef.current,
          { yPercent: -102, opacity: 0.92 },
          { yPercent: 0, opacity: 1, duration: 0.33, ease: 'power3.inOut', force3D: true },
          0.04,
        )
        .fromTo(
          bottomShutterRef.current,
          { yPercent: 102, opacity: 0.92 },
          { yPercent: 0, opacity: 1, duration: 0.33, ease: 'power3.inOut', force3D: true },
          0.04,
        );

      // STEP 2 (0.35s – 0.75s): Mini Atelier Spotlight Title Card & Sand Progress Rule
      tl.to(
        sharedCardRef.current,
        {
          scale: liftScale * 1.07,
          rotateY: 6,
          opacity: 0.24,
          duration: 0.36,
          ease: 'power2.inOut',
          force3D: true,
        },
        0.34,
      )
        .fromTo(
          titleCardRef.current,
          {
            opacity: 0,
            y: 16,
            scale: 0.96,
            rotateX: 10,
            transformPerspective: 1200,
          },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            rotateX: 0,
            duration: 0.26,
            ease: 'power3.out',
            force3D: true,
          },
          0.35,
        )
        .fromTo(
          ruleRef.current,
          { scaleX: 0 },
          { scaleX: 1, duration: 0.36, ease: 'power2.inOut', force3D: true },
          0.37,
        );

      // Reveal target product modal/page seamlessly behind the closed shutter at 0.72s
      tl.add(() => {
        if (!targetRevealed) {
          targetRevealed = true;
          revealTargetRef.current();
        }
      }, 0.72);

      // STEP 3 (0.75s – 1.05s): Seamless 3D Unfold — Shutter Parts into Product View
      tl.to(
        [titleCardRef.current, sharedCardRef.current],
        {
          opacity: 0,
          scale: 1.04,
          duration: 0.18,
          ease: 'power2.in',
          force3D: true,
        },
        0.74,
      )
        .to(
          topShutterRef.current,
          {
            yPercent: -102,
            duration: 0.3,
            ease: 'power3.inOut',
            force3D: true,
          },
          0.75,
        )
        .to(
          bottomShutterRef.current,
          {
            yPercent: 102,
            duration: 0.3,
            ease: 'power3.inOut',
            force3D: true,
          },
          0.75,
        )
        .to(
          backdropRef.current,
          {
            opacity: 0,
            duration: 0.28,
            ease: 'power2.out',
          },
          0.77,
        );
    }, root);

    return () => {
      ctx.revert();
    };
  }, [spotlightTransition]);

  // Reverse Close Transition (~0.45s) for ProductDetail -> Grid
  useEffect(() => {
    if (!reverseCloseTransition) return;
    const root = reverseOverlayRef.current;
    if (!root) return;

    let swapped = false;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        onComplete: () => {
          if (!swapped) {
            swapped = true;
            swapReverseRef.current();
          }
          completeReverseRef.current();
        },
      });

      tl.fromTo(
        reverseTintRef.current,
        { opacity: 0 },
        { opacity: 1, duration: 0.18, ease: 'power2.out' },
        0,
      )
        .fromTo(
          reverseTopRef.current,
          { yPercent: -102, opacity: 0.95 },
          { yPercent: 0, opacity: 1, duration: 0.21, ease: 'power3.inOut', force3D: true },
          0,
        )
        .fromTo(
          reverseBottomRef.current,
          { yPercent: 102, opacity: 0.95 },
          { yPercent: 0, opacity: 1, duration: 0.21, ease: 'power3.inOut', force3D: true },
          0,
        )
        .add(() => {
          if (!swapped) {
            swapped = true;
            swapReverseRef.current();
          }
        }, 0.22)
        .to(
          reverseTopRef.current,
          { yPercent: -102, duration: 0.22, ease: 'power3.out', force3D: true },
          0.23,
        )
        .to(
          reverseBottomRef.current,
          { yPercent: 102, duration: 0.22, ease: 'power3.out', force3D: true },
          0.23,
        )
        .to(
          reverseTintRef.current,
          { opacity: 0, duration: 0.2, ease: 'power2.out' },
          0.24,
        );
    }, root);

    return () => {
      ctx.revert();
    };
  }, [reverseCloseTransition]);

  const fallbackW =
    typeof window !== 'undefined' ? Math.min(260, window.innerWidth * 0.64) : 260;
  const fallbackH = fallbackW * 1.2;
  const originRect = spotlightTransition?.origin?.rect ?? {
    left:
      (typeof window !== 'undefined' ? window.innerWidth : 1280) / 2 -
      fallbackW / 2,
    top:
      (typeof window !== 'undefined' ? window.innerHeight : 800) / 2 -
      fallbackH / 2 +
      24,
    width: fallbackW,
    height: fallbackH,
  };

  return (
    <>
      {spotlightTransition && (
        <div
          ref={overlayRef}
          className="fixed inset-0 z-[65] overflow-hidden select-none"
          aria-live="polite"
          aria-label={`Opening ${spotlightTransition.productName}`}
        >
          {/* Blurred Deep Obsidian Backdrop */}
          <div
            ref={backdropRef}
            className="absolute inset-0 bg-[#070709]/85 backdrop-blur-md opacity-0"
            aria-hidden="true"
          />

          {/* Top Editorial Shutter (Obsidian Slate Frosted Glass) */}
          <div
            ref={topShutterRef}
            className="absolute inset-x-0 top-0 h-1/2 overflow-hidden border-b border-[#C5AA82]/35 shadow-[0_14px_40px_rgba(0,0,0,0.45)]"
            style={{
              background:
                'linear-gradient(180deg, rgba(7,7,9,0.97) 0%, rgba(14,16,22,0.94) 100%)',
              backdropFilter: 'blur(18px)',
            }}
            aria-hidden="true"
          >
            <div className="absolute inset-x-6 bottom-3 h-px bg-gradient-to-r from-transparent via-[#8FA86F]/60 to-transparent" />
          </div>

          {/* Bottom Editorial Shutter (Deep Obsidian & Charcoal) */}
          <div
            ref={bottomShutterRef}
            className="absolute inset-x-0 bottom-0 h-1/2 overflow-hidden border-t border-[#C5AA82]/35 shadow-[0_-14px_40px_rgba(0,0,0,0.48)]"
            style={{
              background:
                'linear-gradient(0deg, rgba(7,7,9,0.98) 0%, rgba(16,18,24,0.94) 100%)',
              backdropFilter: 'blur(18px)',
            }}
            aria-hidden="true"
          >
            <div className="absolute inset-x-6 top-3 h-px bg-gradient-to-r from-transparent via-[#C5AA82]/55 to-transparent" />
          </div>

          {/* Shared-Element Lifted Product Card */}
          <div
            ref={sharedCardRef}
            className="fixed rounded-2xl overflow-hidden border border-white/20 shadow-[0_32px_72px_-16px_rgba(0,0,0,0.7)] bg-[#0B0B0F] pointer-events-none"
            style={{
              left: originRect.left,
              top: originRect.top,
              width: originRect.width,
              height: originRect.height,
              transformStyle: 'preserve-3d',
            }}
            aria-hidden="true"
          >
            <img
              src={spotlightTransition.imageSrc}
              alt=""
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#070709]/70 via-transparent to-black/20" />
          </div>

          {/* Step 2: Centered Mini Atelier Spotlight Title Card */}
          <div className="relative z-10 w-full h-full flex items-center justify-center px-6 pointer-events-none">
            <div
              ref={titleCardRef}
              className="max-w-lg w-full text-center px-6 py-7 rounded-3xl border border-white/15 bg-[#0B0B0F]/82 backdrop-blur-xl shadow-[0_24px_60px_rgba(0,0,0,0.65)] opacity-0"
            >
              <p className="text-[11px] font-semibold tracking-[0.24em] uppercase text-[#C5AA82]">
                ANSHE ARCHIVE · {spotlightTransition.category.toUpperCase()}
              </p>
              <h2 className="mt-2.5 font-editorial text-3xl sm:text-4xl lg:text-[42px] leading-[1.08] font-semibold text-[#FAF8F2] text-balance">
                {spotlightTransition.productName}
              </h2>
              <div className="mt-5 mx-auto w-44 sm:w-56 h-[1.5px] bg-[#FAF8F2]/16 rounded-full overflow-hidden">
                <div
                  ref={ruleRef}
                  className="w-full h-full bg-[#B49A75] origin-left"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 0.45s Reverse Glass-Fold Curtain on ProductDetail Close */}
      {reverseCloseTransition && (
        <div
          ref={reverseOverlayRef}
          className="fixed inset-0 z-[65] overflow-hidden pointer-events-auto select-none"
          aria-hidden="true"
        >
          <div
            ref={reverseTintRef}
            className="absolute inset-0 bg-[#252721]/55 backdrop-blur-md opacity-0"
          />
          <div
            ref={reverseTopRef}
            className="absolute inset-x-0 top-0 h-1/2 border-b border-[#C5AA82]/35"
            style={{
              background:
                'linear-gradient(180deg, rgba(7,7,9,0.97) 0%, rgba(15,17,24,0.92) 100%)',
              backdropFilter: 'blur(16px)',
            }}
          />
          <div
            ref={reverseBottomRef}
            className="absolute inset-x-0 bottom-0 h-1/2 border-t border-[#C5AA82]/35"
            style={{
              background:
                'linear-gradient(0deg, rgba(7,7,9,0.97) 0%, rgba(15,17,24,0.92) 100%)',
              backdropFilter: 'blur(16px)',
            }}
          />
        </div>
      )}
    </>
  );
}
