import React, { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MallDepartmentFilter } from './data/products';
import { OraThemeSpec, WINTER_EDITIONS, WinterEdition } from './data/editions';
import { StoreProvider, useStore } from './context/StoreContext';
import { useScrollDepth } from './hooks/useScrollDepth';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { ScrollShowcaseStage } from './components/ScrollShowcaseStage';
import { CraftMetricsStrip } from './components/CraftMetricsStrip';
import { CraftFaqAccordion } from './components/CraftFaqAccordion';
import { CampaignShowcaseStage } from './components/CampaignShowcaseStage';
import { Shop } from './components/Shop';
import { ProductDetail } from './components/ProductDetail';
import { QuickView } from './components/QuickView';
import { Cart } from './components/Cart';
import { Wishlist } from './components/Wishlist';
import { Footer } from './components/Footer';
import { EntryIntro } from './components/EntryIntro';
import { AddToBagAnimation } from './components/AddToBagAnimation';
import { ProductSpotlightTransition } from './components/ProductSpotlightTransition';

gsap.registerPlugin(ScrollTrigger);

function HomePage() {
  const { products, playSound, triggerHaptic } = useStore();
  const homeRef = useRef<HTMLDivElement | null>(null);
  const [activeEdition, setActiveEdition] = useState<WinterEdition>(
    WINTER_EDITIONS[0],
  );
  const [activeTheme, setActiveTheme] = useState<OraThemeSpec>(
    WINTER_EDITIONS[0],
  );
  const [scrollProgress, setScrollProgress] = useState(0);
  const [deptJumpRequest, setDeptJumpRequest] = useState<{
    dept: MallDepartmentFilter;
    nonce: number;
  } | null>(null);

  const handleSelectEdition = useCallback((edition: WinterEdition) => {
    setActiveEdition((prev) => (prev.id === edition.id ? prev : edition));
    setActiveTheme(edition);
  }, []);

  const handleExploreCatalog = useCallback(
    (dept: MallDepartmentFilter) => {
      playSound('panelOpen');
      triggerHaptic('selection');
      setDeptJumpRequest((prev) => ({
        dept,
        nonce: (prev?.nonce ?? 0) + 1,
      }));
      const target = document.getElementById('scroll-showcase-section');
      target?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    },
    [playSound, triggerHaptic],
  );

  // Normalized document scroll progress (0..1) for smooth mouse-scroll-linked 3D rotation
  useEffect(() => {
    let raf = 0;
    const measureScroll = () => {
      raf = 0;
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight,
      );
      const next = Math.min(1, Math.max(0, window.scrollY / maxScroll));
      setScrollProgress(next);
    };

    const onScroll = () => {
      if (!raf) raf = window.requestAnimationFrame(measureScroll);
    };

    measureScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      if (raf) window.cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  // Sequential "line-by-line" ScrollTrigger reveals across chapters & editorial bands
  useEffect(() => {
    const root = homeRef.current;
    if (!root) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      const blocks = gsap.utils.toArray<HTMLElement>(
        root.querySelectorAll('[data-seq-block]'),
      );

      blocks.forEach((block) => {
        const lines = block.querySelectorAll('[data-seq-line]');
        const targets = lines.length > 0 ? lines : [block];

        gsap.fromTo(
          targets,
          { opacity: 0, y: 22 },
          {
            opacity: 1,
            y: 0,
            duration: 0.65,
            stagger: 0.08,
            ease: 'power3.out',
            force3D: true,
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: block,
              start: 'top 86%',
              once: true,
            },
          },
        );
      });
    }, root);

    return () => ctx.revert();
  }, []);

  useScrollDepth(homeRef, {
    selector: '[data-depth-card], [data-reveal]',
    deps: [],
    onMilestone: () => {
      playSound('scrollMilestone');
      triggerHaptic('light');
    },
  });

  return (
    <div ref={homeRef} className="bg-[#070709] text-[#F4F2ED]">
      <Hero
        activeEdition={activeEdition}
        onSelectEdition={(ed) => handleSelectEdition(ed)}
        onExploreCatalog={handleExploreCatalog}
        scrollProgress={scrollProgress}
      />
      <ScrollShowcaseStage
        activeEdition={activeEdition}
        onSelectEdition={(ed) => handleSelectEdition(ed)}
        onActiveThemeChange={setActiveTheme}
        externalDeptRequest={deptJumpRequest}
      />
      <CraftMetricsStrip
        activeEdition={activeTheme}
        totalProducts={products.length}
      />
      <CraftFaqAccordion activeEdition={activeTheme} />
      <CampaignShowcaseStage />
    </div>
  );
}

function StoreShell() {
  const { activePage, toastMessage } = useStore();

  return (
    <div className="min-h-[100dvh] flex flex-col bg-[#070709] text-[#F4F2ED]">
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
          className="fixed bottom-5 right-5 z-50 anshe-glass-dark text-[#F4F2ED] px-4 py-2.5 rounded-full text-xs font-medium tracking-wide shadow-lg pointer-events-none"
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
