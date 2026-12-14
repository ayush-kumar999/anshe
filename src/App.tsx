import React, { useMemo, useRef } from 'react';
import { ArrowRight } from 'lucide-react';
import {
  FilterCategory,
  GENERATED_IMAGES,
  MallDepartmentFilter,
} from './data/products';
import { StoreProvider, useStore } from './context/StoreContext';
import { useScrollDepth } from './hooks/useScrollDepth';
import { useInteractiveTilt } from './hooks/useInteractiveTilt';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { ProductCard } from './components/ProductCard';
import { Shop } from './components/Shop';
import { ProductDetail } from './components/ProductDetail';
import { QuickView } from './components/QuickView';
import { Cart } from './components/Cart';
import { Wishlist } from './components/Wishlist';
import { Lookbook } from './components/Lookbook';
import { Footer } from './components/Footer';
import { EntryIntro } from './components/EntryIntro';
import { AddToBagAnimation } from './components/AddToBagAnimation';
import { ProductSpotlightTransition } from './components/ProductSpotlightTransition';

interface DepartmentShowcase {
  label: string;
  department: Exclude<MallDepartmentFilter, 'All'>;
  subtitle: string;
  image: string;
  objectPosition?: string;
}

const MALL_DEPARTMENTS: DepartmentShowcase[] = [
  {
    label: 'Men',
    department: 'Men',
    subtitle: 'Parkas, puffers, leather, boots & chronographs',
    image: GENERATED_IMAGES.menShearlingParka,
    objectPosition: '24% 24%',
  },
  {
    label: 'Women',
    department: 'Women',
    subtitle: 'Wool overcoats, cashmere knits, snow boots & watches',
    image: GENERATED_IMAGES.womenWinterCoat,
    objectPosition: '50% 20%',
  },
  {
    label: 'Kids',
    department: 'Kids',
    subtitle: 'Insulated puffers, teddy fleece, snow boots & mittens',
    image: GENERATED_IMAGES.kidsWinterCollection,
    objectPosition: '50% 24%',
  },
];

interface FeaturedCategory {
  label: string;
  filter: FilterCategory;
  subtitle: string;
  image: string;
  objectPosition?: string;
}

const FEATURED_CATEGORIES: FeaturedCategory[] = [
  {
    label: 'Jackets & Coats',
    filter: 'Jackets & Coats',
    subtitle: 'Puffers, leather, wool coats & parkas',
    image: '/src/assets/images/catalog/men_01_arctic_puffer.jpg',
  },
  {
    label: 'Hoodies & Sweatshirts',
    filter: 'Hoodies & Sweatshirts',
    subtitle: '480GSM fleece hoodies & quarter-zips',
    image: '/src/assets/images/catalog/men_06_heavy_hoodie.jpg',
  },
  {
    label: 'Sweaters & Knitwear',
    filter: 'Sweaters & Knitwear',
    subtitle: 'Merino cables, mohair & knit dresses',
    image: '/src/assets/images/catalog/women_06_turtleneck_knit.jpg',
  },
  {
    label: 'Jeans, Trousers & Thermals',
    filter: 'Jeans, Trousers & Thermals',
    subtitle: 'Wide-leg wool, cargos, denim & thermals',
    image: '/src/assets/images/catalog/women_09_wide_leg_trousers.jpg',
  },
  {
    label: 'Shoes & Winter Boots',
    filter: 'Shoes & Winter Boots',
    subtitle: 'Chelsea boots, snow boots & high-tops',
    image: '/src/assets/images/catalog/men_13_chelsea_boots.jpg',
  },
  {
    label: 'Watches',
    filter: 'Watches',
    subtitle: 'Chronographs, rose gold & learning watches',
    image: '/src/assets/images/catalog/women_13_rosegold_watch.jpg',
  },
  {
    label: 'Mufflers, Beanies & Gloves',
    filter: 'Mufflers, Beanies & Gloves',
    subtitle: 'Cashmere mufflers, berets, mittens & gloves',
    image: '/src/assets/images/catalog/women_16_pashmina_shawl.jpg',
  },
  {
    label: 'Bags, Belts & Winter Care',
    filter: 'Bags, Belts & Winter Care',
    subtitle: 'Leather weekenders, belts & winter EDP',
    image: '/src/assets/images/catalog/men_19_leather_weekender.jpg',
  },
];

function CategoryTiltCard({
  cat,
  onSelect,
}: {
  cat: FeaturedCategory;
  onSelect: () => void;
}) {
  const { playSound, triggerHaptic } = useStore();
  const { tiltProps } = useInteractiveTilt<HTMLButtonElement>({
    maxTilt: 7,
    scale: 1.025,
    perspective: 1400,
  });

  return (
    <div data-depth-card className="anshe-3d-scene">
      <button
        type="button"
        onClick={onSelect}
        {...tiltProps}
        onPointerEnter={(e) => {
          tiltProps.onPointerEnter(e);
          if (e.pointerType === 'mouse') {
            playSound('cardHover');
            triggerHaptic('light');
          }
        }}
        className="group relative w-full h-full anshe-tilt-surface anshe-tactile-ring text-left rounded-2xl overflow-hidden bg-[#FAF8F2] border border-[#252721]/10 hover:border-[#657451] hover:shadow-[0_20px_40px_-20px_rgba(37,39,33,0.22)] cursor-pointer flex flex-col"
      >
        <div className="anshe-specular-overlay z-10" aria-hidden="true" />
        <div className="w-full aspect-[4/3] overflow-hidden bg-[#E5DEC9]">
          <img
            src={cat.image}
            alt={cat.label}
            loading="lazy"
            referrerPolicy="no-referrer"
            style={{ objectPosition: cat.objectPosition ?? '50% 50%' }}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        </div>
        <div className="p-3.5 flex-1 flex flex-col justify-between">
          <span className="text-sm font-semibold text-[#252721]">
            {cat.label}
          </span>
          <span className="text-[11px] text-[#252721]/60 mt-1">
            {cat.subtitle}
          </span>
        </div>
      </button>
    </div>
  );
}

function HomePage() {
  const { products, navigateTo, playSound, triggerHaptic } = useStore();
  const homeRef = useRef<HTMLDivElement | null>(null);

  useScrollDepth(homeRef, {
    selector: '[data-depth-card], [data-reveal]',
    deps: [],
    onMilestone: () => {
      playSound('scrollMilestone');
      triggerHaptic('light');
    },
  });

  const showcaseProducts = useMemo(() => {
    const featuredIds = ['men-01', 'women-01', 'kids-01', 'men-15'];
    return products.filter((p) => featuredIds.includes(p.id));
  }, [products]);

  const winterArrivals = useMemo(() => {
    const essentialIds = ['women-13', 'men-13', 'kids-07', 'women-16'];
    return products.filter((p) => essentialIds.includes(p.id));
  }, [products]);

  return (
    <div ref={homeRef}>
      <Hero />

      {/* Shop By Mall Department + Featured Categories + Editorial Product Showcase */}
      <section
        id="featured-showcase-section"
        className="py-16 sm:py-24 bg-[#F1EBDD]"
      >
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10 space-y-16">
          {/* Mall Departments Row (Men, Women, Kids) */}
          <div>
            <div
              data-depth-card
              data-depth-milestone
              className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#252721]/10"
            >
              <div>
                <p className="text-[11px] font-semibold tracking-[0.18em] uppercase text-[#657451]">
                  Winter Shopping Mall
                </p>
                <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#252721] mt-1">
                  Shop by Department
                </h2>
              </div>
              <button
                type="button"
                onClick={() => navigateTo('shop', { resetFilters: true })}
                className="anshe-btn text-xs font-semibold tracking-[0.12em] uppercase text-[#657451] hover:text-[#414C35] inline-flex items-center gap-1.5 cursor-pointer self-start sm:self-auto"
              >
                <span>BROWSE ALL {products.length} PIECES</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
              {MALL_DEPARTMENTS.map((dept) => (
                <div key={dept.department} data-depth-card className="anshe-3d-scene">
                  <button
                    type="button"
                    onClick={() =>
                      navigateTo('shop', { presetDepartment: dept.department })
                    }
                    className="group relative w-full text-left rounded-3xl overflow-hidden bg-[#FAF8F2] border border-[#252721]/10 hover:border-[#657451] hover:shadow-[0_24px_46px_-20px_rgba(37,39,33,0.22)] transition-all cursor-pointer flex flex-col"
                  >
                    <div className="w-full aspect-[4/3] overflow-hidden bg-[#E5DEC9] relative">
                      <img
                        src={dept.image}
                        alt={`${dept.label} Winter Collection`}
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        style={{ objectPosition: dept.objectPosition ?? '50% 25%' }}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <div
                        className="absolute inset-0 bg-gradient-to-t from-[#252721]/65 via-transparent to-transparent"
                        aria-hidden="true"
                      />
                      <div className="absolute bottom-4 left-5 right-5 flex items-end justify-between gap-2 text-[#FAF8F2]">
                        <div>
                          <p className="text-[10px] font-semibold tracking-[0.18em] uppercase text-[#F1EBDD]/85">
                            Department
                          </p>
                          <h3 className="font-editorial text-3xl font-semibold">
                            {dept.label}
                          </h3>
                        </div>
                        <span className="h-9 px-4 rounded-full anshe-glass-light text-[#252721] text-[10px] font-semibold tracking-[0.12em] uppercase inline-flex items-center gap-1 shrink-0">
                          Explore <ArrowRight className="w-3 h-3" />
                        </span>
                      </div>
                    </div>
                    <div className="px-5 py-3.5 text-xs text-[#252721]/75">
                      {dept.subtitle}
                    </div>
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Category Strip */}
          <div>
            <div
              data-depth-card
              data-depth-milestone
              className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#252721]/10"
            >
              <div>
                <p className="text-[11px] font-semibold tracking-[0.18em] uppercase text-[#657451]">
                  Curated Silhouettes
                </p>
                <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#252721] mt-1">
                  Featured Categories
                </h2>
              </div>
              <button
                type="button"
                onClick={() => navigateTo('shop', { resetFilters: true })}
                className="anshe-btn text-xs font-semibold tracking-[0.12em] uppercase text-[#657451] hover:text-[#414C35] inline-flex items-center gap-1.5 cursor-pointer self-start sm:self-auto"
              >
                <span>SHOP COLLECTION</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            <div className="mt-6 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-8 gap-3.5">
              {FEATURED_CATEGORIES.map((cat) => (
                <CategoryTiltCard
                  key={cat.label}
                  cat={cat}
                  onSelect={() =>
                    navigateTo('shop', { presetCategory: cat.filter })
                  }
                />
              ))}
            </div>
          </div>

          {/* Flagship Product Showcase */}
          <div>
            <div
              className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#252721]/10"
              data-depth-card
              data-depth-milestone
            >
              <div>
                <p className="text-[11px] font-semibold tracking-[0.18em] uppercase text-[#657451]">
                  Signature Outerwear, Kids & Horology
                </p>
                <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#252721] mt-1">
                  The Winter Edit
                </h2>
              </div>
              <button
                type="button"
                onClick={() => navigateTo('shop', { resetFilters: true })}
                className="anshe-btn anshe-tactile-ring h-10 px-5 rounded-full bg-[#657451] hover:bg-[#414C35] text-[#FAF8F2] text-xs font-semibold tracking-[0.12em] uppercase inline-flex items-center gap-2 cursor-pointer self-start sm:self-auto"
              >
                <span>EXPLORE ALL {products.length} PIECES</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="mt-8 grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
              {showcaseProducts.map((product, idx) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  priority={idx < 2}
                />
              ))}
            </div>
          </div>

          {/* New Arrivals & Winter Essentials */}
          <div>
            <div
              className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#252721]/10"
              data-depth-card
              data-depth-milestone
            >
              <div>
                <p className="text-[11px] font-semibold tracking-[0.18em] uppercase text-[#657451]">
                  New Arrivals · Cold-Weather Layers
                </p>
                <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#252721] mt-1">
                  Winter Essentials
                </h2>
              </div>
              <button
                type="button"
                onClick={() =>
                  navigateTo('shop', { presetCategory: 'Winter Essentials' })
                }
                className="anshe-btn text-xs font-semibold tracking-[0.12em] uppercase text-[#657451] hover:text-[#414C35] inline-flex items-center gap-1.5 cursor-pointer self-start sm:self-auto"
              >
                <span>View Winter Essentials</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            <div className="mt-8 grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
              {winterArrivals.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        </div>
      </section>

      <Lookbook />
    </div>
  );
}

function StoreShell() {
  const { activePage, toastMessage } = useStore();

  return (
    <div className="min-h-screen flex flex-col bg-[#F1EBDD] text-[#252721]">
      <EntryIntro />
      <Navbar />

      <div className="flex-1">
        {activePage === 'home' && <HomePage />}
        {activePage === 'shop' && <Shop />}
        {activePage === 'product' && <ProductDetail />}
        {activePage === 'wishlist' && <Wishlist />}
      </div>

      <Footer />
      <QuickView />
      <Cart />
      <AddToBagAnimation />
      <ProductSpotlightTransition />

      {/* Subtle Toast Notification */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 anshe-glass-dark text-[#FAF8F2] px-4 py-2.5 rounded-full text-xs font-medium tracking-wide shadow-lg pointer-events-none"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <StoreProvider>
      <StoreShell />
    </StoreProvider>
  );
}
