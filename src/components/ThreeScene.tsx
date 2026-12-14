import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight } from 'lucide-react';
import { GENERATED_IMAGES } from '../data/products';
import { formatINR, useStore } from '../context/StoreContext';

gsap.registerPlugin(ScrollTrigger);

export interface EditorialKeyframe {
  label: string;
  caption: string;
  spotlightProductId: string;
  spotlightName: string;
  spotlightPrice: number;
  spotlightColour: string;
  stageRotateY: number;
  stageRotateX: number;
  stageScale: number;
  cardTransforms: {
    main: { x: number; y: number; z: number; ry: number; rx: number; scale: number; opacity: number };
    left: { x: number; y: number; z: number; ry: number; rx: number; scale: number; opacity: number };
    right: { x: number; y: number; z: number; ry: number; rx: number; scale: number; opacity: number };
    detail: { x: number; y: number; z: number; ry: number; rx: number; scale: number; opacity: number };
  };
}

export const SHOWROOM_KEYFRAMES: EditorialKeyframe[] = [
  {
    label: '01 · Winter Campaign',
    caption: 'Brutalist winter proportions anchored in matte black & charcoal.',
    spotlightProductId: 'men-01',
    spotlightName: 'Arctic Down Puffer',
    spotlightPrice: 6499,
    spotlightColour: 'Olive · Windproof Nylon',
    stageRotateY: 0,
    stageRotateX: 1.5,
    stageScale: 1,
    cardTransforms: {
      main: { x: 40, y: -10, z: 70, ry: -6, rx: 2, scale: 1.02, opacity: 1 },
      left: { x: -240, y: 24, z: -90, ry: 16, rx: 3, scale: 0.88, opacity: 0.82 },
      right: { x: 295, y: 34, z: -110, ry: -18, rx: 2, scale: 0.86, opacity: 0.82 },
      detail: { x: -120, y: 120, z: 10, ry: 10, rx: -4, scale: 0.78, opacity: 0.7 },
    },
  },
  {
    label: '02 · Outerwear Depth',
    caption: 'Oversized insulated down outerwear over charcoal wide-leg wool.',
    spotlightProductId: 'women-02',
    spotlightName: 'Cropped Matte Puffer Jacket',
    spotlightPrice: 5499,
    spotlightColour: 'Cream Ivory · Thermal Down',
    stageRotateY: -4,
    stageRotateX: 0,
    stageScale: 1.03,
    cardTransforms: {
      main: { x: 75, y: -14, z: 120, ry: -2, rx: 0, scale: 1.08, opacity: 1 },
      left: { x: -290, y: 40, z: -150, ry: 22, rx: 4, scale: 0.82, opacity: 0.65 },
      right: { x: 330, y: 20, z: -160, ry: -22, rx: 3, scale: 0.82, opacity: 0.65 },
      detail: { x: -95, y: 95, z: 45, ry: 8, rx: -2, scale: 0.88, opacity: 0.92 },
    },
  },
  {
    label: '03 · Tailored Leather',
    caption: 'Structured matte full-grain leather with pleated charcoal trousers.',
    spotlightProductId: 'men-02',
    spotlightName: 'Matte Leather Biker Jacket',
    spotlightPrice: 9499,
    spotlightColour: 'Full-Grain Black · Leather',
    stageRotateY: 5,
    stageRotateX: 1,
    stageScale: 1.02,
    cardTransforms: {
      main: { x: -160, y: 20, z: -130, ry: 18, rx: 3, scale: 0.84, opacity: 0.55 },
      left: { x: -280, y: 50, z: -180, ry: 24, rx: 4, scale: 0.78, opacity: 0.45 },
      right: { x: 85, y: -12, z: 135, ry: -5, rx: 1, scale: 1.08, opacity: 1 },
      detail: { x: 250, y: 110, z: 30, ry: -12, rx: -3, scale: 0.84, opacity: 0.88 },
    },
  },
  {
    label: '04 · Layered Warmth',
    caption: 'Matte olive insulation paired with off-white fleece & relaxed denim.',
    spotlightProductId: 'men-01',
    spotlightName: 'Arctic Down Puffer',
    spotlightPrice: 6499,
    spotlightColour: 'Olive · Nylon',
    stageRotateY: -5,
    stageRotateX: 1,
    stageScale: 1.02,
    cardTransforms: {
      main: { x: 230, y: 25, z: -130, ry: -18, rx: 3, scale: 0.84, opacity: 0.55 },
      left: { x: 55, y: -10, z: 135, ry: 5, rx: 1, scale: 1.08, opacity: 1 },
      right: { x: 340, y: 55, z: -190, ry: -24, rx: 4, scale: 0.76, opacity: 0.45 },
      detail: { x: -170, y: 105, z: 25, ry: 12, rx: -2, scale: 0.86, opacity: 0.9 },
    },
  },
  {
    label: '05 · Studio Materiality',
    caption: 'Boiled melton wool, washed indigo denim & brushed camel fleece.',
    spotlightProductId: 'men-04',
    spotlightName: 'Collegiate Varsity Jacket',
    spotlightPrice: 5699,
    spotlightColour: 'Forest Green · Melton Wool',
    stageRotateY: 2,
    stageRotateX: -2,
    stageScale: 1.04,
    cardTransforms: {
      main: { x: -190, y: -10, z: -70, ry: 14, rx: 2, scale: 0.9, opacity: 0.78 },
      left: { x: -310, y: 40, z: -140, ry: 20, rx: 4, scale: 0.8, opacity: 0.6 },
      right: { x: 260, y: -20, z: -60, ry: -15, rx: 2, scale: 0.88, opacity: 0.78 },
      detail: { x: 65, y: -6, z: 140, ry: -2, rx: 0, scale: 1.12, opacity: 1 },
    },
  },
  {
    label: '06 · Campaign Finale',
    caption: 'Quiet luxury winter silhouettes engineered beyond the season.',
    spotlightProductId: 'men-06',
    spotlightName: '480GSM Heavyweight Hoodie',
    spotlightPrice: 2699,
    spotlightColour: 'Charcoal Grey · Cotton Fleece',
    stageRotateY: 0,
    stageRotateX: 0,
    stageScale: 1,
    cardTransforms: {
      main: { x: 70, y: -18, z: 85, ry: -5, rx: 2, scale: 1.02, opacity: 1 },
      left: { x: -205, y: 18, z: -40, ry: 12, rx: 2, scale: 0.9, opacity: 0.88 },
      right: { x: 270, y: 26, z: -55, ry: -14, rx: 2, scale: 0.88, opacity: 0.86 },
      detail: { x: -75, y: 118, z: 40, ry: 6, rx: -2, scale: 0.84, opacity: 0.92 },
    },
  },
];

interface ThreeSceneProps {
  scrollContainerRef: React.RefObject<HTMLElement | null>;
  targetStageOverride: number | null;
  onStageChange: (stage: number) => void;
}

export function ThreeScene({
  scrollContainerRef,
  targetStageOverride,
  onStageChange,
}: ThreeSceneProps) {
  const { openQuickView, navigateTo, playSound, triggerHaptic } = useStore();
  const stageRef = useRef<HTMLDivElement | null>(null);
  const mainCardRef = useRef<HTMLDivElement | null>(null);
  const leftCardRef = useRef<HTMLDivElement | null>(null);
  const rightCardRef = useRef<HTMLDivElement | null>(null);
  const detailCardRef = useRef<HTMLDivElement | null>(null);

  const [internalStage, setInternalStage] = useState(0);
  const [pointerTilt, setPointerTilt] = useState({ rx: 0, ry: 0 });

  const internalStageRef = useRef(0);
  const stageOverrideRef = useRef<number | null>(targetStageOverride);
  const onStageChangeRef = useRef(onStageChange);
  const playSoundRef = useRef(playSound);
  const triggerHapticRef = useRef(triggerHaptic);

  useEffect(() => {
    stageOverrideRef.current = targetStageOverride;
  }, [targetStageOverride]);

  useEffect(() => {
    onStageChangeRef.current = onStageChange;
  }, [onStageChange]);

  useEffect(() => {
    playSoundRef.current = playSound;
    triggerHapticRef.current = triggerHaptic;
  }, [playSound, triggerHaptic]);

  const handlePlateEnter = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse') return;
    playSound('cardHover');
    triggerHaptic('light');
  };

  const buildPlateOrigin = (el: HTMLElement, imageSrc: string) => {
    const rect = el.getBoundingClientRect();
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

  // Apply keyframe 3D transforms smoothly
  const applyStageTransforms = (progress: number, instant = false) => {
    const baseIdx = Math.min(
      SHOWROOM_KEYFRAMES.length - 1,
      Math.max(0, Math.floor(progress)),
    );
    const nextIdx = Math.min(SHOWROOM_KEYFRAMES.length - 1, baseIdx + 1);
    const t = progress - baseIdx;
    const smoothT = t * t * (3 - 2 * t);

    const a = SHOWROOM_KEYFRAMES[baseIdx];
    const b = SHOWROOM_KEYFRAMES[nextIdx];
    const lerp = (v1: number, v2: number) => v1 + (v2 - v1) * smoothT;

    const duration = instant ? 0 : 0.45;
    const ease = 'power2.out';

    if (stageRef.current) {
      gsap.to(stageRef.current, {
        rotateY: lerp(a.stageRotateY, b.stageRotateY),
        rotateX: lerp(a.stageRotateX, b.stageRotateX),
        scale: lerp(a.stageScale, b.stageScale),
        duration,
        ease,
        force3D: true,
        overwrite: 'auto',
      });
    }

    const animateCard = (
      el: HTMLDivElement | null,
      ca: EditorialKeyframe['cardTransforms']['main'],
      cb: EditorialKeyframe['cardTransforms']['main'],
    ) => {
      if (!el) return;
      gsap.to(el, {
        x: lerp(ca.x, cb.x),
        y: lerp(ca.y, cb.y),
        z: lerp(ca.z, cb.z),
        rotateY: lerp(ca.ry, cb.ry),
        rotateX: lerp(ca.rx, cb.rx),
        scale: lerp(ca.scale, cb.scale),
        opacity: lerp(ca.opacity, cb.opacity),
        duration,
        ease,
        force3D: true,
        overwrite: 'auto',
      });
    };

    animateCard(mainCardRef.current, a.cardTransforms.main, b.cardTransforms.main);
    animateCard(leftCardRef.current, a.cardTransforms.left, b.cardTransforms.left);
    animateCard(rightCardRef.current, a.cardTransforms.right, b.cardTransforms.right);
    animateCard(detailCardRef.current, a.cardTransforms.detail, b.cardTransforms.detail);
  };

  useEffect(() => {
    const scrollContainer = scrollContainerRef.current;
    if (!scrollContainer) return;

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;

    applyStageTransforms(0, true);

    if (prefersReducedMotion) return;

    const scrollProxy = { progress: 0 };
    const ctx = gsap.context(() => {
      gsap.to(scrollProxy, {
        progress: SHOWROOM_KEYFRAMES.length - 1,
        ease: 'none',
        scrollTrigger: {
          trigger: scrollContainer,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.65,
          onUpdate: (self) => {
            if (stageOverrideRef.current !== null) return;
            const p = self.progress * (SHOWROOM_KEYFRAMES.length - 1);
            applyStageTransforms(p, false);
            const nextIdx = Math.min(
              SHOWROOM_KEYFRAMES.length - 1,
              Math.max(0, Math.round(p)),
            );
            if (internalStageRef.current !== nextIdx) {
              internalStageRef.current = nextIdx;
              setInternalStage(nextIdx);
              onStageChangeRef.current(nextIdx);
              if (window.scrollY > 60) {
                playSoundRef.current('scrollMilestone', { intensity: 0.75 });
                triggerHapticRef.current('light');
              }
            }
          },
        },
      });
    }, scrollContainer);

    return () => {
      ctx.revert();
    };
  }, [scrollContainerRef]);

  useEffect(() => {
    if (targetStageOverride !== null) {
      applyStageTransforms(targetStageOverride, false);
      internalStageRef.current = targetStageOverride;
      setInternalStage(targetStageOverride);
    }
  }, [targetStageOverride]);

  const activeIndex = targetStageOverride ?? internalStage;
  const activeFrame =
    SHOWROOM_KEYFRAMES[activeIndex] ?? SHOWROOM_KEYFRAMES[0];

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse') return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setPointerTilt({ rx: -ny * 4.5, ry: nx * 5.5 });
  };

  const handlePointerLeave = () => {
    setPointerTilt({ rx: 0, ry: 0 });
  };

  return (
    <div
      className="relative w-full h-full overflow-hidden bg-gradient-to-br from-[#FAF8F2] via-[#F1EBDD] to-[#E5DCC7] flex items-center justify-center"
      style={{ perspective: '1400px' }}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      aria-label="ANSHE 3D Editorial Photography Showroom"
    >
      {/* Subtle architectural backdrop grid lines pushed back in Z space */}
      <div
        className="absolute inset-0 pointer-events-none opacity-35 transition-transform duration-300 ease-out"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(37,39,33,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(37,39,33,0.06) 1px, transparent 1px)',
          backgroundSize: '96px 96px',
          transform: `translate3d(${(-pointerTilt.ry * 2.2).toFixed(1)}px, ${(pointerTilt.rx * 2.2).toFixed(1)}px, -180px) scale(1.16)`,
        }}
        aria-hidden="true"
      />

      {/* Ambient radial lighting depth */}
      <div
        className="absolute inset-0 pointer-events-none transition-transform duration-300 ease-out"
        style={{
          background:
            'radial-gradient(circle at 60% 42%, rgba(180,154,117,0.2) 0%, rgba(101,116,81,0.09) 42%, transparent 72%)',
          transform: `translate3d(${(pointerTilt.ry * 1.4).toFixed(1)}px, ${(-pointerTilt.rx * 1.4).toFixed(1)}px, -80px) scale(1.08)`,
        }}
        aria-hidden="true"
      />

      {/* 3D Perspective Stage */}
      <div
        ref={stageRef}
        className="relative w-full h-full flex items-center justify-center transition-transform duration-300 ease-out"
        style={{
          transformStyle: 'preserve-3d',
          transform: `rotateX(${pointerTilt.rx}deg) rotateY(${pointerTilt.ry}deg)`,
        }}
      >
        {/* Left Editorial Plate — Alpine Olive Puffer + Cream Hoodie */}
        <div
          ref={leftCardRef}
          onPointerEnter={handlePlateEnter}
          onClick={(e) =>
            navigateTo('product', {
              productId: 'men-01',
              origin: buildPlateOrigin(
                e.currentTarget,
                GENERATED_IMAGES.winterLookbook,
              ),
            })
          }
          className="hidden md:block absolute w-[260px] lg:w-[320px] aspect-[3/4] rounded-3xl overflow-hidden border border-[#252721]/14 shadow-[0_32px_64px_-24px_rgba(37,39,33,0.34)] cursor-pointer bg-[#EAE2D0]"
          style={{ transformStyle: 'preserve-3d' }}
        >
          <img
            src={GENERATED_IMAGES.winterLookbook}
            alt="Model wearing ANSHE Arctic Olive Puffer over Cream Hoodie and Denim"
            className="w-full h-full object-cover object-top"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-x-3 bottom-3 anshe-glass-light rounded-2xl px-3.5 py-2.5 flex items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="text-[10px] font-semibold tracking-[0.14em] uppercase text-[#657451]">
                Look 01 · Outerwear
              </p>
              <p className="text-xs font-semibold text-[#252721] truncate">
                ANSHE Arctic Puffer · {formatINR(6499)}
              </p>
            </div>
            <ArrowUpRight className="w-4 h-4 text-[#252721] shrink-0" />
          </div>
        </div>

        {/* Right Editorial Plate — Espresso Leather Jacket & Charcoal Trousers */}
        <div
          ref={rightCardRef}
          onPointerEnter={handlePlateEnter}
          onClick={(e) =>
            navigateTo('product', {
              productId: 'men-02',
              origin: buildPlateOrigin(
                e.currentTarget,
                GENERATED_IMAGES.lookbookLeather,
              ),
            })
          }
          className="hidden md:block absolute w-[250px] lg:w-[310px] aspect-[3/4] rounded-3xl overflow-hidden border border-[#252721]/14 shadow-[0_32px_64px_-24px_rgba(37,39,33,0.34)] cursor-pointer bg-[#EAE2D0]"
          style={{ transformStyle: 'preserve-3d' }}
        >
          <img
            src={GENERATED_IMAGES.lookbookLeather}
            alt="Model wearing ANSHE Matte Leather Biker Jacket and Charcoal Pleated Trousers"
            className="w-full h-full object-cover object-top"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-x-3 bottom-3 anshe-glass-light rounded-2xl px-3.5 py-2.5 flex items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="text-[10px] font-semibold tracking-[0.14em] uppercase text-[#657451]">
                Look 02 · Leather
              </p>
              <p className="text-xs font-semibold text-[#252721] truncate">
                Matte Leather Biker · {formatINR(9499)}
              </p>
            </div>
            <ArrowUpRight className="w-4 h-4 text-[#252721] shrink-0" />
          </div>
        </div>

        {/* Center Main Editorial Plate — Jet Black Puffer Coat & Wide-Leg Trousers */}
        <div
          ref={mainCardRef}
          onPointerEnter={handlePlateEnter}
          onClick={(e) =>
            openQuickView(
              activeFrame.spotlightProductId,
              buildPlateOrigin(
                e.currentTarget,
                GENERATED_IMAGES.heroBlackEditorial,
              ),
            )
          }
          className="relative w-[86vw] sm:w-[540px] lg:w-[660px] aspect-[16/10] sm:aspect-[16/9] rounded-3xl overflow-hidden border border-[#252721]/15 shadow-[0_38px_80px_-24px_rgba(37,39,33,0.38)] cursor-pointer bg-[#252721]"
          style={{ transformStyle: 'preserve-3d' }}
        >
          <img
            src={GENERATED_IMAGES.heroBlackEditorial}
            alt="Model wearing ANSHE Jet Black Winter Puffer Coat, Charcoal Wide-Leg Trousers, and Boots"
            className="w-full h-full object-cover object-[50%_24%]"
            referrerPolicy="no-referrer"
          />
          <div
            className="absolute inset-0 bg-gradient-to-t from-[#252721]/65 via-transparent to-transparent pointer-events-none"
            aria-hidden="true"
          />
          <div className="absolute bottom-3.5 right-3.5 sm:bottom-4 sm:right-4 anshe-glass-light rounded-2xl px-4 py-2.5 flex items-center gap-3 max-w-[260px]">
            <div className="min-w-0">
              <p className="text-[10px] font-semibold tracking-[0.14em] uppercase text-[#657451]">
                {activeFrame.spotlightColour}
              </p>
              <p className="text-xs sm:text-sm font-semibold text-[#252721] truncate">
                {activeFrame.spotlightName}
              </p>
              <p className="text-xs font-semibold text-[#252721]/75 tabular-nums">
                {formatINR(activeFrame.spotlightPrice)}
              </p>
            </div>
            <span className="h-8 px-3 rounded-full bg-[#657451] text-[#FAF8F2] text-[10px] font-semibold tracking-[0.12em] uppercase inline-flex items-center shrink-0">
              View
            </span>
          </div>
        </div>

        {/* Floating Foreground Studio Plate — Navy Wool & Washed Indigo */}
        <div
          ref={detailCardRef}
          onPointerEnter={handlePlateEnter}
          onClick={(e) =>
            navigateTo('product', {
              productId: 'men-04',
              origin: buildPlateOrigin(
                e.currentTarget,
                GENERATED_IMAGES.varsityOriginal,
              ),
            })
          }
          className="hidden sm:block absolute w-[220px] lg:w-[270px] aspect-[4/3] rounded-2xl overflow-hidden border border-[#FAF8F2]/60 shadow-[0_24px_50px_-16px_rgba(37,39,33,0.34)] cursor-pointer bg-[#EAE2D0]"
          style={{ transformStyle: 'preserve-3d' }}
        >
          <img
            src={GENERATED_IMAGES.varsityOriginal}
            alt="ANSHE Collegiate Varsity Jacket"
            className="w-full h-full object-cover"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-x-2.5 bottom-2.5 anshe-glass-light rounded-xl px-3 py-1.5 flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold text-[#252721] truncate">
              Collegiate Varsity Jacket
            </span>
            <span className="text-[11px] font-semibold text-[#657451] tabular-nums shrink-0">
              {formatINR(5699)}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
