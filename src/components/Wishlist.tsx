import React, { useRef } from 'react';
import { Heart } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { useScrollDepth } from '../hooks/useScrollDepth';
import { ProductCard } from './ProductCard';

export function Wishlist() {
  const { products, wishlist, navigateTo } = useStore();
  const gridRef = useRef<HTMLDivElement | null>(null);

  const savedProducts = products.filter((p) => wishlist.includes(p.id));
  const savedKey = savedProducts.map((p) => p.id).join(',');

  useScrollDepth(gridRef, { selector: '[data-depth-card]', deps: [savedKey] });

  return (
    <main className="pt-24 pb-20 min-h-screen bg-[#F1EBDD]">
      <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10">
        <div className="pb-6 border-b border-[#252721]/12 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-[11px] font-semibold tracking-[0.18em] uppercase text-[#657451]">
              Saved Curations
            </p>
            <h1 className="font-editorial text-4xl sm:text-5xl font-semibold text-[#252721] mt-1">
              Wishlist
            </h1>
          </div>
          <p className="text-xs text-[#252721]/65 tabular-nums">
            {savedProducts.length}{' '}
            {savedProducts.length === 1 ? 'saved piece' : 'saved pieces'}
          </p>
        </div>

        {savedProducts.length === 0 ? (
          <div className="mt-10 bg-[#FAF8F2] border border-[#252721]/10 rounded-3xl p-12 text-center">
            <div className="w-14 h-14 mx-auto rounded-full bg-[#F1EBDD] border border-[#252721]/10 flex items-center justify-center mb-4">
              <Heart className="w-6 h-6 text-[#657451]" />
            </div>
            <h2 className="font-editorial text-3xl font-semibold text-[#252721]">
              Your wishlist is empty.
            </h2>
            <p className="mt-2 text-sm text-[#252721]/65 max-w-md mx-auto">
              Save outerwear, knitwear, and heavyweight fleece staples as you
              explore the winter collection.
            </p>
            <button
              type="button"
              onClick={() => navigateTo('shop', { resetFilters: true })}
              className="anshe-btn mt-6 h-11 px-7 rounded-full bg-[#657451] text-[#FAF8F2] text-xs font-semibold tracking-[0.14em] uppercase cursor-pointer"
            >
              EXPLORE COLLECTION
            </button>
          </div>
        ) : (
          <div
            ref={gridRef}
            className="mt-8 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6"
          >
            {savedProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
