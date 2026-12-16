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
    <main className="pt-24 pb-20 min-h-screen bg-[#070709] text-[#F4F2ED]">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8">
        <div className="pb-6 border-b border-white/12 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="font-tech-mono text-[11px] font-semibold tracking-[0.18em] uppercase text-[#8FA86F]">
              Saved Curations
            </p>
            <h1 className="font-editorial text-4xl sm:text-5xl font-semibold text-[#F4F2ED] mt-1">
              Wishlist
            </h1>
          </div>
          <p className="text-xs text-[#F4F2ED]/60 tabular-nums">
            {savedProducts.length}{' '}
            {savedProducts.length === 1 ? 'saved piece' : 'saved pieces'}
          </p>
        </div>

        {savedProducts.length === 0 ? (
          <div className="mt-10 bg-[#0E0F14] border border-white/10 rounded-3xl p-12 text-center">
            <div className="w-14 h-14 mx-auto rounded-full bg-white/[0.06] border border-white/12 flex items-center justify-center mb-4">
              <Heart className="w-6 h-6 text-[#8FA86F]" />
            </div>
            <h2 className="font-editorial text-3xl font-semibold text-[#F4F2ED]">
              Your wishlist is empty.
            </h2>
            <p className="mt-2 text-sm text-[#F4F2ED]/65 max-w-md mx-auto">
              Save outerwear, knitwear, and heavyweight fleece staples as you
              explore the winter collection.
            </p>
            <button
              type="button"
              onClick={() => navigateTo('shop', { resetFilters: true })}
              className="anshe-btn mt-6 h-11 px-7 rounded-full bg-[#F4F2ED] hover:bg-[#C5AA82] text-[#070709] text-xs font-bold tracking-[0.14em] uppercase cursor-pointer"
            >
              EXPLORE COLLECTION
            </button>
          </div>
        ) : (
          <div
            ref={gridRef}
            className="mt-8 grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-3 xl:grid-cols-4"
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
