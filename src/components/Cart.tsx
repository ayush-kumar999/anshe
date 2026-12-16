import React, { useEffect, useState } from 'react';
import {
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import { ProductColourName, ProductSize } from '../data/products';
import { formatINR, useStore } from '../context/StoreContext';
import { ProductImage } from './ProductImage';
import { OrderConfirmationCard } from './OrderConfirmationCard';

export function Cart() {
  const {
    products,
    cart,
    cartCount,
    cartSubtotal,
    isCartOpen,
    setIsCartOpen,
    removeFromCart,
    updateCartQuantity,
    updateCartVariant,
    navigateTo,
    playSound,
    triggerHaptic,
  } = useStore();

  const [demoNoticeOpen, setDemoNoticeOpen] = useState(false);

  const handleCloseBag = () => {
    playSound('panelClose');
    triggerHaptic('light');
    setIsCartOpen(false);
  };

  const getCartItemOrigin = (el: HTMLElement, imageSrc: string) => {
    const row = el.closest('[data-cart-row]');
    const target = row?.querySelector('img') ?? el;
    const rect = target.getBoundingClientRect();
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

  useEffect(() => {
    if (!isCartOpen) {
      setDemoNoticeOpen(false);
      return;
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        playSound('panelClose');
        triggerHaptic('light');
        setIsCartOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isCartOpen, playSound, setIsCartOpen, triggerHaptic]);

  if (!isCartOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Bag"
    >
      <div
        className="fixed inset-0 bg-[#070709]/80"
        onClick={handleCloseBag}
      />

      <aside className="relative w-full max-w-md h-full anshe-glass-dark text-[#F4F2ED] anshe-bag-hinge flex flex-col">
        {/* Header */}
        <div className="px-6 py-5 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-[#8FA86F]" />
            <h2 className="font-editorial text-2xl font-semibold text-[#F4F2ED]">
              Shopping Bag
            </h2>
            <span className="text-xs font-medium text-[#F4F2ED]/60 tabular-nums">
              ({cartCount})
            </span>
          </div>

          <button
            type="button"
            onClick={handleCloseBag}
            className="anshe-tactile-ring w-10 h-10 rounded-full flex items-center justify-center text-[#F4F2ED] hover:bg-white/10 cursor-pointer"
            aria-label="Close shopping bag"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Cart Items or 3D Demo Checkout Slip */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <div className="w-16 h-16 rounded-full bg-white/[0.06] border border-white/12 flex items-center justify-center mb-4">
                <ShoppingBag className="w-6 h-6 text-[#8FA86F]" />
              </div>
              <p className="font-editorial text-2xl font-semibold text-[#F4F2ED]">
                Your bag is empty.
              </p>
              <p className="mt-1.5 text-sm text-[#F4F2ED]/65 max-w-xs">
                Explore winter puffers, heavyweight fleece, and tailored
                streetwear layers.
              </p>
              <button
                type="button"
                onClick={() => {
                  setIsCartOpen(false);
                  navigateTo('shop', { resetFilters: true });
                }}
                className="anshe-btn mt-6 h-11 px-6 rounded-full bg-[#F4F2ED] hover:bg-[#C5AA82] text-[#070709] text-xs font-bold tracking-[0.14em] uppercase cursor-pointer"
              >
                CONTINUE SHOPPING
              </button>
            </div>
          ) : demoNoticeOpen ? (
            <OrderConfirmationCard
              onBackToBag={() => setDemoNoticeOpen(false)}
              onContinueShopping={() => {
                setDemoNoticeOpen(false);
                setIsCartOpen(false);
                navigateTo('shop', { resetFilters: true });
              }}
            />
          ) : (
            <div className="space-y-4">
              {cart.map((item) => {
                const product = products.find((p) => p.id === item.productId);
                if (!product) return null;

                return (
                  <div
                    key={item.lineId}
                    data-cart-row
                    className="p-3.5 rounded-2xl bg-white/[0.04] border border-white/10 shadow-[0_14px_30px_-16px_rgba(0,0,0,0.7)] flex gap-4 transition-transform duration-200 hover:-translate-y-0.5"
                  >
                    <button
                      type="button"
                      onClick={(e) => {
                        const origin = getCartItemOrigin(
                          e.currentTarget,
                          product.colourImages?.[item.colour]?.src ??
                            product.primaryImage,
                        );
                        setIsCartOpen(false);
                        navigateTo('product', {
                          productId: product.id,
                          origin,
                        });
                      }}
                      className="w-22 h-24 rounded-xl overflow-hidden shrink-0 cursor-pointer"
                    >
                      <ProductImage
                        product={product}
                        selectedColour={item.colour}
                        aspectClassName="aspect-[4/4]"
                        className="h-full"
                      />
                    </button>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <button
                          type="button"
                          onClick={(e) => {
                            const origin = getCartItemOrigin(
                              e.currentTarget,
                              product.colourImages?.[item.colour]?.src ??
                                product.primaryImage,
                            );
                            setIsCartOpen(false);
                            navigateTo('product', {
                              productId: product.id,
                              origin,
                            });
                          }}
                          className="text-sm font-semibold text-[#F4F2ED] text-left hover:text-[#C5AA82] truncate cursor-pointer"
                        >
                          {product.name}
                        </button>
                        <button
                          type="button"
                          onClick={() => removeFromCart(item.lineId)}
                          className="text-[#F4F2ED]/45 hover:text-[#F87171] p-1 cursor-pointer"
                          aria-label={`Remove ${product.name}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      <p className="text-xs font-semibold text-[#F4F2ED] mt-0.5 tabular-nums">
                        {formatINR(product.price * item.quantity)}
                      </p>

                      {/* Variant Selectors */}
                      <div className="mt-2.5 flex items-center gap-2 flex-wrap">
                        <select
                          value={item.size}
                          onChange={(e) =>
                            updateCartVariant(
                              item.lineId,
                              e.target.value as ProductSize,
                              item.colour,
                            )
                          }
                          aria-label={`Size for ${product.name}`}
                          className="h-7 px-2 rounded-lg bg-[#14161D] border border-white/14 text-[11px] font-medium text-[#F4F2ED] cursor-pointer"
                        >
                          {product.sizes.map((sz) => (
                            <option
                              key={sz}
                              value={sz}
                              className="bg-[#14161D] text-[#F4F2ED]"
                            >
                              Size: {sz}
                            </option>
                          ))}
                        </select>

                        <select
                          value={item.colour}
                          onChange={(e) =>
                            updateCartVariant(
                              item.lineId,
                              item.size,
                              e.target.value as ProductColourName,
                            )
                          }
                          aria-label={`Colour for ${product.name}`}
                          className="h-7 px-2 rounded-lg bg-[#14161D] border border-white/14 text-[11px] font-medium text-[#F4F2ED] cursor-pointer"
                        >
                          {product.colours.map((col) => (
                            <option
                              key={col.name}
                              value={col.name}
                              className="bg-[#14161D] text-[#F4F2ED]"
                            >
                              {col.name}
                            </option>
                          ))}
                        </select>
                      </div>

                      {/* Quantity Stepper */}
                      <div className="mt-2.5 inline-flex items-center gap-2 rounded-full bg-[#14161D] border border-white/14 px-1.5 py-0.5">
                        <button
                          type="button"
                          onClick={() =>
                            updateCartQuantity(item.lineId, item.quantity - 1)
                          }
                          className="anshe-tactile-ring w-6 h-6 rounded-full flex items-center justify-center text-[#F4F2ED] hover:bg-white/10 cursor-pointer"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="text-xs font-semibold tabular-nums min-w-[16px] text-center text-[#F4F2ED]">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            updateCartQuantity(item.lineId, item.quantity + 1)
                          }
                          className="anshe-tactile-ring w-6 h-6 rounded-full flex items-center justify-center text-[#F4F2ED] hover:bg-white/10 cursor-pointer"
                          aria-label="Increase quantity"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer Subtotal & Honest Demo Checkout */}
        {cart.length > 0 && !demoNoticeOpen && (
          <div className="p-6 border-t border-white/10 bg-[#0B0B0F]/95 pb-safe space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs uppercase tracking-[0.14em] text-[#F4F2ED]/65 font-semibold">
                Subtotal ({cartCount} {cartCount === 1 ? 'item' : 'items'})
              </span>
              <span className="text-xl font-semibold text-[#F4F2ED] tabular-nums">
                {formatINR(cartSubtotal)}
              </span>
            </div>

            <div className="space-y-2">
              <button
                type="button"
                onClick={() => {
                  playSound('panelOpen');
                  triggerHaptic('transition');
                  setDemoNoticeOpen(true);
                }}
                className="anshe-btn anshe-tactile-ring w-full h-12 rounded-full bg-[#F4F2ED] hover:bg-[#C5AA82] text-[#070709] text-xs font-bold tracking-[0.14em] uppercase cursor-pointer"
              >
                DEMO CHECKOUT · {formatINR(cartSubtotal)}
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsCartOpen(false);
                  navigateTo('shop');
                }}
                className="anshe-btn w-full h-10 rounded-full bg-transparent hover:bg-white/[0.06] text-[#F4F2ED]/80 text-xs font-semibold tracking-[0.12em] uppercase cursor-pointer"
              >
                CONTINUE SHOPPING
              </button>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
