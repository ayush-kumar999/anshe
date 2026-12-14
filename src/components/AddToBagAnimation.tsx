import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { useStore } from '../context/StoreContext';

export function AddToBagAnimation() {
  const { activeFlight, completeBagFlight } = useStore();
  const flyerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!activeFlight) return;
    const el = flyerRef.current;
    if (!el) return;

    const { fromRect, toRect } = activeFlight;
    const cardW = 84;
    const cardH = 104;

    const startX = fromRect.left + fromRect.width / 2 - cardW / 2;
    const startY = fromRect.top + fromRect.height / 2 - cardH / 2;
    const endX = toRect.left + toRect.width / 2 - cardW / 2;
    const endY = toRect.top + toRect.height / 2 - cardH / 2;

    const arcPeakLift = Math.max(70, Math.abs(startY - endY) * 0.24);
    const proxy = { t: 0 };

    const tween = gsap.to(proxy, {
      t: 1,
      duration: 0.62,
      ease: 'power2.inOut',
      onUpdate: () => {
        const p = proxy.t;
        const x = startX + (endX - startX) * p;
        const linearY = startY + (endY - startY) * p;
        const arcOffset = -Math.sin(p * Math.PI) * arcPeakLift;
        const y = linearY + arcOffset;
        const scale = 1 - p * 0.72;
        const rotateY = p * 300;
        const rotateZ = Math.sin(p * Math.PI) * -10;
        const opacity = p > 0.8 ? Math.max(0, 1 - (p - 0.8) / 0.2) : 1;

        el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(
          1,
        )}px, 0px) perspective(1400px) rotateY(${rotateY.toFixed(
          1,
        )}deg) rotateZ(${rotateZ.toFixed(1)}deg) scale(${scale.toFixed(3)})`;
        el.style.opacity = opacity.toFixed(2);
      },
      onComplete: () => {
        completeBagFlight();
      },
    });

    return () => {
      tween.kill();
    };
  }, [activeFlight, completeBagFlight]);

  if (!activeFlight) return null;

  return (
    <div
      className="fixed inset-0 pointer-events-none z-[70]"
      aria-hidden="true"
    >
      <div
        ref={flyerRef}
        className="absolute top-0 left-0 w-[84px] h-[104px] rounded-2xl overflow-hidden border-2 border-[#FAF8F2] shadow-[0_22px_46px_-12px_rgba(37,39,33,0.45)] bg-[#EAE3D2]"
        style={{
          transform: `translate3d(${
            activeFlight.fromRect.left + activeFlight.fromRect.width / 2 - 42
          }px, ${
            activeFlight.fromRect.top + activeFlight.fromRect.height / 2 - 52
          }px, 0px)`,
        }}
      >
        <img
          src={activeFlight.imageSrc}
          alt={activeFlight.productName}
          className="w-full h-full object-cover"
          referrerPolicy="no-referrer"
        />
      </div>
    </div>
  );
}
