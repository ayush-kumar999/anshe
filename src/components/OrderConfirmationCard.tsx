import React, { useMemo, useState } from 'react';
import { ArrowLeft, Check, ShieldAlert, Sparkles } from 'lucide-react';
import { formatINR, useStore } from '../context/StoreContext';
import { useInteractiveTilt } from '../hooks/useInteractiveTilt';

interface OrderConfirmationCardProps {
  onBackToBag: () => void;
  onContinueShopping: () => void;
}

export function OrderConfirmationCard({
  onBackToBag,
  onContinueShopping,
}: OrderConfirmationCardProps) {
  const {
    cart,
    cartCount,
    cartSubtotal,
    products,
    clearCart,
    playSound,
    triggerHaptic,
  } = useStore();

  const [isConfirmed, setIsConfirmed] = useState(false);
  const [sealRipple, setSealRipple] = useState(false);

  const demoRefCode = useMemo(() => {
    const seed = Math.abs(cartSubtotal * 17 + cartCount * 97) % 9000 + 1000;
    return `ANSHE-DEMO-${seed}`;
  }, [cartSubtotal, cartCount]);

  const { tiltProps } = useInteractiveTilt<HTMLDivElement>({
    maxTilt: 6,
    scale: 1.01,
    perspective: 1400,
    disabled: isConfirmed,
  });

  const handleCompleteDemo = () => {
    playSound('orderSeal');
    triggerHaptic('orderSeal');
    setIsConfirmed(true);
    setSealRipple(true);
    window.setTimeout(() => setSealRipple(false), 520);
  };

  const handleBack = () => {
    playSound('panelClose');
    triggerHaptic('light');
    onBackToBag();
  };

  return (
    <div className="anshe-3d-scene py-2">
      <div
        className="relative w-full min-h-[420px] anshe-receipt-inner"
        data-flipped={isConfirmed ? 'true' : 'false'}
      >
        {/* FRONT FACE — Demo Checkout Review Card */}
        <div
          {...tiltProps}
          className="anshe-receipt-face relative w-full rounded-3xl overflow-hidden bg-[#FAF8F2] border border-[#252721]/14 shadow-[0_24px_52px_-20px_rgba(37,39,33,0.28)] p-5 sm:p-6 flex flex-col justify-between gap-5"
        >
          <div className="anshe-specular-overlay" aria-hidden="true" />

          <div className="relative space-y-4">
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={handleBack}
                className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-[0.1em] uppercase text-[#252721]/70 hover:text-[#252721] cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back to Bag</span>
              </button>
              <span className="text-[10px] font-semibold tracking-[0.16em] uppercase text-[#657451]">
                Atelier Slip
              </span>
            </div>

            <div className="p-3 rounded-2xl bg-[#F1EBDD] border border-[#B49A75]/55 flex items-start gap-2.5 text-xs text-[#252721]">
              <ShieldAlert className="w-4 h-4 text-[#414C35] shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold tracking-[0.06em] uppercase text-[#414C35]">
                  DEMO CHECKOUT — NO REAL PAYMENT PROCESSED
                </p>
                <p className="mt-0.5 text-[#252721]/75 leading-relaxed">
                  Preview receipt only. No card details are collected and no
                  live order is transmitted.
                </p>
              </div>
            </div>

            {/* Itemized Preview */}
            <div className="space-y-2.5 pt-2 border-t border-[#252721]/10 max-h-48 overflow-y-auto pr-1">
              {cart.map((item) => {
                const product = products.find((p) => p.id === item.productId);
                if (!product) return null;
                return (
                  <div
                    key={item.lineId}
                    className="flex items-center justify-between gap-3 text-xs"
                  >
                    <div className="min-w-0">
                      <p className="font-semibold text-[#252721] truncate">
                        {product.name}
                      </p>
                      <p className="text-[11px] text-[#252721]/60">
                        {item.colour} · Size {item.size} × {item.quantity}
                      </p>
                    </div>
                    <span className="font-semibold text-[#252721] tabular-nums shrink-0">
                      {formatINR(product.price * item.quantity)}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="relative pt-4 border-t border-[#252721]/12 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#252721]/65">
                Demo Total ({cartCount} {cartCount === 1 ? 'piece' : 'pieces'})
              </span>
              <span className="text-xl font-semibold text-[#252721] tabular-nums">
                {formatINR(cartSubtotal)}
              </span>
            </div>

            <button
              type="button"
              onClick={handleCompleteDemo}
              className="anshe-btn anshe-tactile-ring w-full h-12 rounded-full bg-[#657451] hover:bg-[#414C35] text-[#FAF8F2] text-xs font-semibold tracking-[0.14em] uppercase cursor-pointer"
            >
              COMPLETE DEMO ORDER
            </button>
          </div>
        </div>

        {/* BACK FACE — 3D Flipped Demo Confirmation Seal */}
        <div className="anshe-receipt-face anshe-receipt-back absolute inset-0 w-full rounded-3xl overflow-hidden bg-[#252721] text-[#FAF8F2] border border-[#B49A75]/35 shadow-[0_26px_58px_-18px_rgba(37,39,33,0.45)] p-6 flex flex-col justify-between">
          <div className="text-center space-y-3 pt-2">
            <div
              data-ripple={sealRipple ? 'true' : undefined}
              className="anshe-tactile-ring w-14 h-14 mx-auto rounded-full bg-[#657451] border border-[#B49A75]/60 flex items-center justify-center shadow-[0_0_28px_rgba(180,154,117,0.35)]"
            >
              <Check className="w-7 h-7 text-[#FAF8F2]" strokeWidth={2.2} />
            </div>

            <div>
              <p className="text-[10px] font-semibold tracking-[0.22em] uppercase text-[#B49A75] inline-flex items-center gap-1.5">
                <Sparkles className="w-3 h-3" />
                <span>ANSHE Winter Atelier · Demo Receipt</span>
              </p>
              <h3 className="font-editorial text-3xl font-semibold text-[#FAF8F2] mt-1">
                Demo Order Recorded
              </h3>
              <p className="mt-1 text-xs font-semibold tracking-[0.16em] text-[#F1EBDD]/75 tabular-nums">
                REF: {demoRefCode}
              </p>
            </div>

            <div className="p-3.5 rounded-2xl bg-[#414C35]/70 border border-[#F1EBDD]/14 text-xs text-[#F1EBDD]/85 leading-relaxed">
              This is a local storefront simulation. No real payment was
              processed and no shipment was scheduled.
            </div>

            <div className="flex items-center justify-between text-xs px-2 pt-1 text-[#F1EBDD]/80">
              <span>
                {cartCount} {cartCount === 1 ? 'garment' : 'garments'} previewed
              </span>
              <span className="font-semibold text-[#FAF8F2] tabular-nums">
                {formatINR(cartSubtotal)}
              </span>
            </div>
          </div>

          <div className="space-y-2 pt-4 border-t border-[#F1EBDD]/14">
            <button
              type="button"
              onClick={() => {
                clearCart();
                onContinueShopping();
              }}
              className="anshe-btn anshe-tactile-ring w-full h-11 rounded-full bg-[#657451] hover:bg-[#B49A75] hover:text-[#252721] text-[#FAF8F2] text-xs font-semibold tracking-[0.14em] uppercase cursor-pointer"
            >
              CLEAR DEMO BAG & CONTINUE
            </button>
            <button
              type="button"
              onClick={handleBack}
              className="anshe-btn anshe-tactile-ring w-full h-10 rounded-full bg-transparent hover:bg-[#FAF8F2]/10 text-[#F1EBDD]/80 text-xs font-semibold tracking-[0.12em] uppercase cursor-pointer"
            >
              KEEP ITEMS IN BAG
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
