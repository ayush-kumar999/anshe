import React, { useCallback, useEffect, useRef, useState } from 'react';

interface TiltOptions {
  maxTilt?: number;
  scale?: number;
  perspective?: number;
  disabled?: boolean;
}

export function useInteractiveTilt<T extends HTMLElement = HTMLDivElement>({
  maxTilt = 8,
  scale = 1.015,
  perspective = 1400,
  disabled = false,
}: TiltOptions = {}) {
  const ref = useRef<T | null>(null);
  const rafRef = useRef<number>(0);
  const [isActive, setIsActive] = useState(false);

  const prefersReducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isTouchPointer =
    typeof window !== 'undefined' &&
    window.matchMedia('(pointer: coarse)').matches;

  const isDisabled = disabled || prefersReducedMotion || isTouchPointer;

  const resetTilt = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    cancelAnimationFrame(rafRef.current);
    setIsActive(false);
    el.style.transform = `perspective(${perspective}px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)`;
    el.style.setProperty('--tilt-glare-x', '50%');
    el.style.setProperty('--tilt-glare-y', '50%');
    el.style.setProperty('--tilt-opacity', '0');
  }, [perspective]);

  const applyTiltFromClient = useCallback(
    (clientX: number, clientY: number) => {
      if (isDisabled) return;
      const el = ref.current;
      if (!el) return;

      cancelAnimationFrame(rafRef.current);
      rafRef.current = requestAnimationFrame(() => {
        const rect = el.getBoundingClientRect();
        if (rect.width <= 0 || rect.height <= 0) return;

        const px = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
        const py = Math.min(1, Math.max(0, (clientY - rect.top) / rect.height));

        const rotateY = (px - 0.5) * (maxTilt * 2);
        const rotateX = (0.5 - py) * (maxTilt * 2);

        el.style.transform = `perspective(${perspective}px) rotateX(${rotateX.toFixed(
          2,
        )}deg) rotateY(${rotateY.toFixed(2)}deg) scale3d(${scale}, ${scale}, 1)`;
        el.style.setProperty('--tilt-glare-x', `${(px * 100).toFixed(1)}%`);
        el.style.setProperty('--tilt-glare-y', `${(py * 100).toFixed(1)}%`);
        el.style.setProperty('--tilt-opacity', '1');
      });
    },
    [isDisabled, maxTilt, perspective, scale],
  );

  const onPointerEnter = useCallback(
    (e: React.PointerEvent<T>) => {
      if (isDisabled || e.pointerType !== 'mouse') return;
      setIsActive(true);
    },
    [isDisabled],
  );

  const onPointerMove = useCallback(
    (e: React.PointerEvent<T>) => {
      if (isDisabled || e.pointerType !== 'mouse') return;
      applyTiltFromClient(e.clientX, e.clientY);
    },
    [applyTiltFromClient, isDisabled],
  );

  const onPointerLeave = useCallback(() => {
    resetTilt();
  }, [resetTilt]);

  const onTouchMove = useCallback(
    (e: React.TouchEvent<T>) => {
      if (isDisabled || e.touches.length === 0) return;
      setIsActive(true);
      applyTiltFromClient(e.touches[0].clientX, e.touches[0].clientY);
    },
    [applyTiltFromClient, isDisabled],
  );

  const onTouchEnd = useCallback(() => {
    resetTilt();
  }, [resetTilt]);

  useEffect(() => {
    return () => {
      cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const tiltProps = {
    ref,
    onPointerEnter,
    onPointerMove,
    onPointerLeave,
    onTouchMove,
    onTouchEnd,
    onTouchCancel: onTouchEnd,
  };

  return {
    tiltRef: ref,
    tiltProps,
    isTilting: isActive,
    resetTilt,
  };
}
