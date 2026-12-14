import { RefObject, useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

interface ScrollDepthOptions {
  selector?: string;
  deps?: unknown[];
  onMilestone?: () => void;
}

export function useScrollDepth(
  containerRef: RefObject<HTMLElement | null>,
  {
    selector = '[data-depth-card]',
    deps = [],
    onMilestone,
  }: ScrollDepthOptions = {},
) {
  const onMilestoneRef = useRef(onMilestone);
  useEffect(() => {
    onMilestoneRef.current = onMilestone;
  }, [onMilestone]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) return;

    const isMobile =
      typeof window !== 'undefined' && window.innerWidth < 768;

    const ctx = gsap.context(() => {
      const cards = gsap.utils.toArray<HTMLElement>(selector, container);
      cards.forEach((el, index) => {
        const direction = index % 2 === 0 ? -1 : 1;
        gsap.fromTo(
          el,
          {
            opacity: 0,
            y: isMobile ? 22 : 34,
            z: isMobile ? -30 : -75,
            rotateX: isMobile ? 6 : 11,
            rotateY: isMobile ? 0 : direction * 3.5,
            scale: 0.96,
            transformPerspective: 1400,
          },
          {
            opacity: 1,
            y: 0,
            z: 0,
            rotateX: 0,
            rotateY: 0,
            scale: 1,
            duration: 0.78,
            delay: Math.min((index % 4) * 0.05, 0.18),
            ease: 'power3.out',
            force3D: true,
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: el,
              start: 'top 90%',
              once: true,
            },
          },
        );
      });

      const milestones = gsap.utils.toArray<HTMLElement>(
        '[data-depth-milestone]',
        container,
      );
      milestones.forEach((el) => {
        ScrollTrigger.create({
          trigger: el,
          start: 'top 74%',
          once: true,
          onEnter: () => {
            if (typeof window !== 'undefined' && window.scrollY > 80) {
              onMilestoneRef.current?.();
            }
          },
        });
      });

      const parallaxTargets = gsap.utils.toArray<HTMLElement>(
        '[data-depth-parallax]',
        container,
      );
      parallaxTargets.forEach((el) => {
        const shift = Number(el.dataset.depthParallax || '24');
        gsap.fromTo(
          el,
          { y: shift, force3D: true },
          {
            y: -shift,
            ease: 'none',
            force3D: true,
            scrollTrigger: {
              trigger: el,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 0.6,
            },
          },
        );
      });
    }, container);

    return () => {
      ctx.revert();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}
