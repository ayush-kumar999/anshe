import { useCallback, useEffect, useRef } from 'react';

export type HapticPatternType =
  | 'light'
  | 'galleryTap'
  | 'selection'
  | 'filter'
  | 'confirm'
  | 'wishlist'
  | 'addToBag'
  | 'transition'
  | 'spotlight'
  | 'orderSeal';

const HAPTIC_PATTERNS: Record<HapticPatternType, number | number[]> = {
  light: [10],
  galleryTap: [12],
  selection: [15],
  filter: [15],
  confirm: [18, 40, 28],
  wishlist: [18, 40, 28],
  addToBag: [18, 40, 28],
  transition: [25, 30, 15],
  spotlight: [15, 25, 15],
  orderSeal: [30, 50, 40, 50, 70],
};

export function isHapticsApiSupported(): boolean {
  return (
    typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function'
  );
}

export function useHaptics(enabled: boolean) {
  const enabledRef = useRef(enabled);
  const lastTriggerRef = useRef<Record<string, number>>({});

  useEffect(() => {
    enabledRef.current = enabled;
  }, [enabled]);

  const isSupported = isHapticsApiSupported();

  const trigger = useCallback((pattern: HapticPatternType): boolean => {
    if (!enabledRef.current) return false;
    if (!isHapticsApiSupported()) return false;

    const minGap = pattern === 'light' ? 90 : 40;
    const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
    const prev = lastTriggerRef.current[pattern] ?? 0;
    if (now - prev < minGap) return false;
    lastTriggerRef.current[pattern] = now;

    try {
      const sequence = HAPTIC_PATTERNS[pattern];
      return navigator.vibrate(sequence);
    } catch {
      return false;
    }
  }, []);

  return { trigger, isSupported };
}
