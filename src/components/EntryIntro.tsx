import React, { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { GENERATED_IMAGES } from '../data/products';
import { useStore } from '../context/StoreContext';

const BRAND_LETTERS = ['A', 'N', 'S', 'H', 'E'];

export function EntryIntro() {
  const { playSound, triggerHaptic } = useStore();
  const [visible, setVisible] = useState(true);
  const [percentText, setPercentText] = useState('00%');

  const rootRef = useRef<HTMLDivElement | null>(null);
  const leftCurtainRef = useRef<HTMLDivElement | null>(null);
  const rightCurtainRef = useRef<HTMLDivElement | null>(null);
  const backdropMediaRef = useRef<HTMLDivElement | null>(null);
  const frameRef = useRef<HTMLDivElement | null>(null);
  const centerStageRef = useRef<HTMLDivElement | null>(null);
  const emblemRef = useRef<HTMLDivElement | null>(null);
  const counterWrapRef = useRef<HTMLDivElement | null>(null);
  const progressFillRef = useRef<HTMLDivElement | null>(null);
  const letterRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const wordmarkWrapRef = useRef<HTMLDivElement | null>(null);
  const subtitleRef = useRef<HTMLParagraphElement | null>(null);
  const taglineRef = useRef<HTMLParagraphElement | null>(null);
  const skipBtnRef = useRef<HTMLButtonElement | null>(null);

  const timelineRef = useRef<gsap.core.Timeline | null>(null);
  const dismissingRef = useRef(false);
  const playSoundRef = useRef(playSound);
  const triggerHapticRef = useRef(triggerHaptic);

  useEffect(() => {
    playSoundRef.current = playSound;
    triggerHapticRef.current = triggerHaptic;
  }, [playSound, triggerHaptic]);

  const unlockBodyScroll = useCallback(() => {
    if (typeof document !== 'undefined') {
      document.body.style.overflow = '';
    }
  }, []);

  const skipImmediately = useCallback(() => {
    if (dismissingRef.current) return;
    dismissingRef.current = true;
    unlockBodyScroll();
    playSoundRef.current('entryCurtain');
    triggerHapticRef.current('transition');

    if (timelineRef.current) {
      timelineRef.current.kill();
      timelineRef.current = null;
    }

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion || !rootRef.current) {
      setVisible(false);
      return;
    }

    const exitTl = gsap.timeline({
      onComplete: () => setVisible(false),
    });

    exitTl
      .to(
        [
          centerStageRef.current,
          frameRef.current,
          skipBtnRef.current,
          backdropMediaRef.current,
        ],
        {
          opacity: 0,
          scale: 1.03,
          duration: 0.25,
          ease: 'power2.out',
        },
        0,
      )
      .to(
        leftCurtainRef.current,
        {
          xPercent: -102,
          duration: 0.45,
          ease: 'power4.inOut',
        },
        0.04,
      )
      .to(
        rightCurtainRef.current,
        {
          xPercent: 102,
          duration: 0.45,
          ease: 'power4.inOut',
        },
        0.04,
      );
  }, [unlockBodyScroll]);

  useEffect(() => {
    if (!visible) return;

    document.body.style.overflow = 'hidden';

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      setPercentText('100%');
      const timer = window.setTimeout(() => {
        unlockBodyScroll();
        setVisible(false);
      }, 350);
      return () => {
        window.clearTimeout(timer);
        unlockBodyScroll();
      };
    }

    const counterProxy = { value: 0 };

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        onComplete: () => {
          unlockBodyScroll();
          setVisible(false);
        },
      });
      timelineRef.current = tl;

      // STAGE 1 (0.0s – 1.0s): Architectural Curtain, Atelier Frame, Emblem "A", 00%–100% Counter & Sand Progress Line
      tl.fromTo(
        backdropMediaRef.current,
        { opacity: 0, scale: 1.08 },
        { opacity: 0.24, scale: 1.02, duration: 0.9, ease: 'power2.out' },
        0,
      )
        .fromTo(
          frameRef.current,
          { opacity: 0, scale: 0.97 },
          { opacity: 1, scale: 1, duration: 0.7, ease: 'power3.out' },
          0.05,
        )
        .fromTo(
          emblemRef.current,
          { opacity: 0, scale: 0.84, y: 12 },
          { opacity: 1, scale: 1, y: 0, duration: 0.55, ease: 'power3.out' },
          0.12,
        )
        .fromTo(
          skipBtnRef.current,
          { opacity: 0, y: 8 },
          { opacity: 1, y: 0, duration: 0.45, ease: 'power2.out' },
          0.2,
        )
        .to(
          counterProxy,
          {
            value: 100,
            duration: 0.82,
            ease: 'power2.inOut',
            onUpdate: () => {
              const rounded = Math.min(100, Math.round(counterProxy.value));
              setPercentText(`${String(rounded).padStart(2, '0')}%`);
            },
          },
          0.16,
        )
        .fromTo(
          progressFillRef.current,
          { scaleX: 0 },
          { scaleX: 1, duration: 0.84, ease: 'power2.inOut' },
          0.16,
        );

      // STAGE 2 (1.0s – 2.2s): 3D-Perspective "A N S H E" Unveiling + Winter Atelier Collection & Beyond The Season
      tl.to(
        [emblemRef.current, counterWrapRef.current],
        {
          y: -10,
          opacity: 0.65,
          scale: 0.92,
          duration: 0.45,
          ease: 'power2.out',
        },
        1.0,
      )
        .fromTo(
          letterRefs.current.filter(Boolean),
          {
            opacity: 0,
            y: 44,
            rotateX: 42,
            transformOrigin: '50% 100%',
          },
          {
            opacity: 1,
            y: 0,
            rotateX: 0,
            duration: 0.64,
            stagger: 0.06,
            ease: 'power3.out',
          },
          1.04,
        )
        .fromTo(
          wordmarkWrapRef.current,
          { letterSpacing: '0.18em' },
          { letterSpacing: '0.32em', duration: 0.95, ease: 'power2.out' },
          1.06,
        )
        .fromTo(
          subtitleRef.current,
          { opacity: 0, y: 12 },
          { opacity: 1, y: 0, duration: 0.48, ease: 'power3.out' },
          1.46,
        )
        .fromTo(
          taglineRef.current,
          { opacity: 0, y: 12 },
          { opacity: 1, y: 0, duration: 0.5, ease: 'power3.out' },
          1.6,
        );

      // STAGE 3 (2.2s – 2.8s): Grand Two-Panel Split-Curtain Reveal into Hero
      tl.add(() => {
        dismissingRef.current = true;
        unlockBodyScroll();
        playSoundRef.current('entryCurtain');
        triggerHapticRef.current('transition');
      }, 2.18)
        .to(
          [
            centerStageRef.current,
            frameRef.current,
            skipBtnRef.current,
            backdropMediaRef.current,
          ],
          {
            opacity: 0,
            scale: 1.04,
            duration: 0.36,
            ease: 'power2.in',
          },
          2.18,
        )
        .to(
          leftCurtainRef.current,
          {
            xPercent: -102,
            duration: 0.6,
            ease: 'power4.inOut',
          },
          2.2,
        )
        .to(
          rightCurtainRef.current,
          {
            xPercent: 102,
            duration: 0.6,
            ease: 'power4.inOut',
          },
          2.2,
        );
    }, rootRef);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        skipImmediately();
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      ctx.revert();
      unlockBodyScroll();
    };
  }, [visible, skipImmediately, unlockBodyScroll]);

  if (!visible) return null;

  return (
    <div
      ref={rootRef}
      role="dialog"
      aria-modal="true"
      aria-label="ANSHE Winter Atelier Runway Intro"
      className="fixed inset-0 z-50 overflow-hidden select-none"
    >
      {/* Left Split Curtain Panel */}
      <div
        ref={leftCurtainRef}
        className="absolute inset-y-0 left-0 w-1/2 bg-[#252721] border-r border-[#F1EBDD]/20"
        style={{
          backgroundImage:
            'radial-gradient(circle at 100% 45%, rgba(65, 76, 53, 0.52) 0%, rgba(37, 39, 33, 0.98) 72%)',
        }}
        aria-hidden="true"
      >
        <div className="absolute inset-y-0 right-0 w-[3px] bg-gradient-to-b from-transparent via-[#F1EBDD]/60 to-transparent" />
      </div>

      {/* Right Split Curtain Panel */}
      <div
        ref={rightCurtainRef}
        className="absolute inset-y-0 right-0 w-1/2 bg-[#252721] border-l border-[#F1EBDD]/20"
        style={{
          backgroundImage:
            'radial-gradient(circle at 0% 45%, rgba(65, 76, 53, 0.52) 0%, rgba(37, 39, 33, 0.98) 72%)',
        }}
        aria-hidden="true"
      >
        <div className="absolute inset-y-0 left-0 w-[3px] bg-gradient-to-b from-transparent via-[#F1EBDD]/60 to-transparent" />
      </div>

      {/* Subtle Editorial Winter Background Imagery */}
      <div
        ref={backdropMediaRef}
        className="absolute inset-0 pointer-events-none opacity-0"
        aria-hidden="true"
      >
        <img
          src={GENERATED_IMAGES.heroBlackEditorial}
          alt=""
          className="w-full h-full object-cover object-[50%_24%] grayscale contrast-125"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#252721]/85 via-[#414C35]/55 to-[#252721]/92" />
      </div>

      {/* Glowing Muted Sand Architectural Hairline Border Frame */}
      <div
        ref={frameRef}
        className="absolute inset-4 sm:inset-8 rounded-3xl border border-[#B49A75]/45 shadow-[inset_0_0_32px_rgba(180,154,117,0.12)] pointer-events-none"
        aria-hidden="true"
      />

      {/* Center Runway Stage */}
      <div
        ref={centerStageRef}
        className="relative z-10 w-full h-full flex flex-col items-center justify-center px-6 text-center"
        style={{ perspective: '1000px' }}
      >
        {/* Stage 1: Frosted Glass Emblem "A" */}
        <div
          ref={emblemRef}
          className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl anshe-glass-dark border border-[#B49A75]/55 flex items-center justify-center shadow-[0_18px_40px_rgba(0,0,0,0.4)]"
        >
          <span className="font-editorial text-3xl sm:text-4xl font-semibold text-[#F1EBDD]">
            A
          </span>
        </div>

        {/* Counter & Golden-Sand Expanding Hairline */}
        <div
          ref={counterWrapRef}
          className="mt-5 w-48 sm:w-64 flex flex-col items-center gap-2"
        >
          <span className="text-[11px] font-semibold tracking-[0.22em] text-[#B49A75] tabular-nums">
            {percentText}
          </span>
          <div className="w-full h-[1.5px] bg-[#F1EBDD]/16 rounded-full overflow-hidden">
            <div
              ref={progressFillRef}
              className="w-full h-full bg-gradient-to-r from-[#657451] via-[#B49A75] to-[#F1EBDD] origin-left"
            />
          </div>
        </div>

        {/* Stage 2: 3D-Perspective Serif Wordmark "A N S H E" */}
        <div className="mt-7 overflow-hidden py-1" style={{ perspective: '900px' }}>
          <h1
            ref={wordmarkWrapRef}
            className="font-editorial text-5xl sm:text-7xl lg:text-8xl font-semibold text-[#F1EBDD] tracking-[0.26em] pl-[0.26em] flex items-center justify-center"
          >
            {BRAND_LETTERS.map((letter, idx) => (
              <span
                key={`${letter}-${idx}`}
                ref={(el) => {
                  letterRefs.current[idx] = el;
                }}
                className="inline-block opacity-0"
              >
                {letter}
              </span>
            ))}
          </h1>
        </div>

        <p
          ref={subtitleRef}
          className="mt-4 text-[11px] sm:text-xs font-semibold tracking-[0.28em] uppercase text-[#657451] pl-[0.28em] opacity-0"
        >
          WINTER ATELIER COLLECTION
        </p>

        <p
          ref={taglineRef}
          className="mt-2 text-xs sm:text-sm font-medium tracking-[0.24em] uppercase text-[#F1EBDD]/85 pl-[0.24em] opacity-0"
        >
          BEYOND THE SEASON.
        </p>
      </div>

      {/* Bottom-Right Frosted Glass Skip Pill */}
      <button
        ref={skipBtnRef}
        type="button"
        onClick={skipImmediately}
        className="anshe-btn anshe-tactile-ring anshe-glass-dark absolute bottom-7 right-7 sm:bottom-11 sm:right-11 z-20 h-10 px-5 rounded-full border border-[#B49A75]/45 text-[11px] font-semibold tracking-[0.18em] uppercase text-[#F1EBDD] hover:border-[#657451] hover:bg-[#414C35]/85 cursor-pointer opacity-0 whitespace-nowrap"
        aria-label="Skip intro and enter site"
      >
        SKIP INTRO →
      </button>
    </div>
  );
}
