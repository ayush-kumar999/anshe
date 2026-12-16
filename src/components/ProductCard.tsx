import React, { useRef, useState } from 'react';
import { Eye, Heart, ShoppingBag, Star } from 'lucide-react';
import { Product, ProductColourName, ProductSize } from '../data/products';
import { formatINR, useStore } from '../context/StoreContext';
import { useInteractiveTilt } from '../hooks/useInteractiveTilt';
import { ProductImage } from './ProductImage';

interface ProductCardProps {
  product: Product;
  priority?: boolean;
}

export function ProductCard({ product, priority = false }: ProductCardProps) {
  const {
    navigateTo,
    openQuickView,
    addToCart,
    isWishlisted,
    toggleWishlist,
    playSound,
    triggerHaptic,
  } = useStore();

  const [selectedColour, setSelectedColour] = useState<ProductColourName>(
    product.colours[0]?.name ?? 'Jet Black',
  );
  const [selectedSize, setSelectedSize] = useState<ProductSize | null>(
    product.sizeRequired ? null : 'One Size',
  );
  const [sizePromptOpen, setSizePromptOpen] = useState(false);
  const [heartBounce, setHeartBounce] = useState(false);
  const imageStageRef = useRef<HTMLDivElement | null>(null);
  const heartTimerRef = useRef<number | null>(null);

  const { tiltProps } = useInteractiveTilt<HTMLElement>({
    maxTilt: 6,
    scale: 1.02,
    perspective: 1400,
  });

  const wishlisted = isWishlisted(product.id);

  const getFlightOrigin = () => {
    const rect = imageStageRef.current?.getBoundingClientRect();
    if (!rect) return undefined;
    const imageSrc =
      product.colourImages?.[selectedColour]?.src ?? product.primaryImage;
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

  const handleCardAdd = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!product.inStock) return;

    if (product.sizeRequired && !selectedSize) {
      playSound('panelOpen');
      triggerHaptic('light');
      setSizePromptOpen(true);
      return;
    }

    addToCart(
      product.id,
      selectedSize ?? product.sizes[0] ?? 'M',
      selectedColour,
      1,
      true,
      getFlightOrigin(),
    );
    setSizePromptOpen(false);
  };

  const handleSizePick = (size: ProductSize, e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedSize(size);
    if (sizePromptOpen) {
      addToCart(
        product.id,
        size,
        selectedColour,
        1,
        true,
        getFlightOrigin(),
      );
      setSizePromptOpen(false);
      return;
    }
    const step = Math.max(0, product.sizes.indexOf(size));
    playSound('dialSelect', { step });
    triggerHaptic('selection');
  };

  return (
    <div data-depth-card className="anshe-3d-scene h-full">
      <article
        {...tiltProps}
        onPointerEnter={(e) => {
          tiltProps.onPointerEnter(e);
          if (e.pointerType === 'mouse') {
            playSound('cardHover');
            triggerHaptic('light');
          }
        }}
        className="group relative h-full flex flex-col anshe-tilt-surface bg-[#0E0F14] border border-white/10 rounded-2xl overflow-hidden hover:border-white/28 hover:shadow-[0_24px_48px_-20px_rgba(0,0,0,0.8)]"
      >
        <div className="anshe-specular-overlay z-20" aria-hidden="true" />

        {/* Image Stage */}
        <div
          ref={imageStageRef}
          onClick={() =>
            navigateTo('product', {
              productId: product.id,
              origin: getFlightOrigin(),
            })
          }
          className="relative cursor-pointer overflow-hidden"
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              navigateTo('product', {
                productId: product.id,
                origin: getFlightOrigin(),
              });
            }
          }}
          aria-label={`View details for ${product.name}`}
        >
          <ProductImage
            product={product}
            selectedColour={selectedColour}
            aspectClassName="aspect-[4/5]"
            priority={priority}
            className="transition-transform duration-500 group-hover:scale-[1.045]"
          />

          {/* Top-Right Wishlist & Quick View Controls */}
          <div className="absolute top-2.5 right-2.5 flex flex-col gap-1.5 z-10">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                if (heartTimerRef.current) window.clearTimeout(heartTimerRef.current);
                setHeartBounce(true);
                heartTimerRef.current = window.setTimeout(() => {
                  setHeartBounce(false);
                }, 360);
                toggleWishlist(product.id);
              }}
              data-ripple={heartBounce ? 'true' : undefined}
              className={`anshe-btn anshe-tactile-ring w-11 h-11 sm:w-9 sm:h-9 rounded-full anshe-glass-dark flex items-center justify-center text-[#F4F2ED] cursor-pointer transition-transform ${
                heartBounce ? 'scale-115' : ''
              }`}
              aria-label={
                wishlisted
                  ? `Remove ${product.name} from wishlist`
                  : `Save ${product.name} to wishlist`
              }
            >
              <Heart
                className="w-4 h-4 transition-transform duration-200"
                strokeWidth={1.7}
                fill={wishlisted ? '#8FA86F' : 'none'}
                color={wishlisted ? '#8FA86F' : '#F4F2ED'}
              />
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                openQuickView(product.id, getFlightOrigin());
              }}
              className="anshe-btn anshe-tactile-ring w-11 h-11 sm:w-9 sm:h-9 rounded-full anshe-glass-dark flex items-center justify-center text-[#F4F2ED] cursor-pointer"
              aria-label={`Quick view ${product.name}`}
              title="QUICK VIEW"
            >
              <Eye className="w-4 h-4" strokeWidth={1.7} />
            </button>
          </div>
        </div>

        {/* Card Body */}
        <div className="p-3.5 sm:p-4 flex-1 flex flex-col justify-between gap-3">
        <div>
          {/* Unboxed clean metadata (Zero-pill discipline) */}
          <div className="flex items-center flex-wrap gap-x-1.5 gap-y-0.5 text-[11px] tracking-[0.08em] uppercase text-[#F4F2ED]/55 mb-1">
            <span>{product.departments.join(' / ')}</span>
            <span aria-hidden="true">·</span>
            <span className="truncate">{product.category}</span>
            {product.badge && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-[#8FA86F] font-semibold">
                  {product.badge}
                </span>
              </>
            )}
            {!product.inStock && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-[#FCA5A5] font-semibold">
                  Out of Stock
                </span>
              </>
            )}
          </div>

          <h3 className="font-sans text-[15px] sm:text-base font-semibold text-[#F4F2ED] leading-snug">
            <button
              type="button"
              onClick={() =>
                navigateTo('product', {
                  productId: product.id,
                  origin: getFlightOrigin(),
                })
              }
              className="text-left hover:text-[#C5AA82] transition-colors cursor-pointer"
            >
              {product.name}
            </button>
          </h3>

          <p className="text-[11px] text-[#F4F2ED]/55 mt-0.5 truncate">
            {product.specTag}
          </p>

          {/* Star Rating + Review Count */}
          <div className="mt-1.5 flex items-center gap-1.5 text-xs">
            <div className="inline-flex items-center gap-0.5 text-[#F59E0B]" aria-label={`Rated ${product.rating} out of 5`}>
              {Array.from({ length: 5 }).map((_, i) => (
                <Star
                  key={i}
                  className="w-3 h-3"
                  fill={i < Math.round(product.rating) ? '#F59E0B' : 'none'}
                  strokeWidth={1.6}
                />
              ))}
            </div>
            <span className="font-semibold text-[#F4F2ED] tabular-nums">
              {product.rating.toFixed(1)}
            </span>
            <span className="text-[#F4F2ED]/45 tabular-nums">
              ({product.reviewCount})
            </span>
          </div>

          {/* Price Row */}
          <div className="mt-1.5 flex items-baseline gap-2">
            <span className="text-[15px] font-semibold text-[#F4F2ED] tabular-nums">
              {formatINR(product.price)}
            </span>
            {product.originalPrice && (
              <span className="text-xs text-[#F4F2ED]/40 line-through tabular-nums">
                {formatINR(product.originalPrice)}
              </span>
            )}
          </div>

          {/* Colour Swatches */}
          <div className="mt-2.5 flex items-center gap-2 sm:gap-1.5 flex-wrap">
            {product.colours.map((col, idx) => {
              const active = selectedColour === col.name;
              return (
                <button
                  key={col.name}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    playSound('dialSelect', { step: idx });
                    triggerHaptic('selection');
                    setSelectedColour(col.name);
                  }}
                  title={col.name}
                  aria-label={`Select colour ${col.name}`}
                  aria-pressed={active}
                  className={`w-5 h-5 sm:w-4 sm:h-4 rounded-full border transition-transform cursor-pointer ${
                    active
                      ? 'ring-2 ring-[#F4F2ED] ring-offset-2 ring-offset-[#0E0F14] scale-110 border-white/40'
                      : 'border-white/25 hover:scale-110'
                  }`}
                  style={{ backgroundColor: col.hex }}
                />
              );
            })}
            <span className="text-[11px] text-[#F4F2ED]/55 ml-1 truncate">
              {selectedColour}
            </span>
          </div>

          {/* Compact Size Picker (or prompt when Add to Bag pressed without size) */}
          {product.sizeRequired && product.inStock && (
            <div className="mt-2.5">
              {sizePromptOpen && (
                <p className="text-[11px] font-medium text-[#8FA86F] mb-1">
                  Select size to add to bag:
                </p>
              )}
              <div className="flex items-center gap-1 flex-wrap">
                {product.sizes.map((size) => {
                  const active = selectedSize === size;
                  return (
                    <button
                      key={size}
                      type="button"
                      onClick={(e) => handleSizePick(size, e)}
                      className={`anshe-tactile-ring h-6 min-w-[26px] px-1.5 rounded text-[10px] font-semibold transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#F4F2ED] text-[#070709]'
                          : sizePromptOpen
                            ? 'bg-[#8FA86F]/25 text-[#F4F2ED] hover:bg-[#8FA86F] hover:text-[#070709]'
                            : 'bg-white/[0.06] text-[#F4F2ED]/75 hover:bg-white/[0.14]'
                      }`}
                    >
                      {size}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Actions Footer */}
        <div className="pt-2 border-t border-white/10 flex items-center gap-2">
          <button
            type="button"
            disabled={!product.inStock}
            onClick={handleCardAdd}
            className="anshe-btn anshe-tactile-ring flex-1 h-9 px-3 rounded-full bg-[#F4F2ED] hover:bg-[#C5AA82] text-[#070709] text-[11px] font-bold tracking-[0.1em] uppercase inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>{product.inStock ? 'ADD TO BAG' : 'OUT OF STOCK'}</span>
          </button>

          <button
            type="button"
            onClick={() => openQuickView(product.id, getFlightOrigin())}
            className="hidden sm:inline-flex anshe-btn anshe-tactile-ring h-9 px-3 rounded-full bg-white/[0.06] hover:bg-white/[0.14] border border-white/10 text-[#F4F2ED] text-[11px] font-semibold tracking-[0.08em] uppercase items-center justify-center cursor-pointer whitespace-nowrap shrink-0"
          >
            QUICK VIEW
          </button>
        </div>
      </div>
    </article>
  </div>
  );
}
