import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Heart,
  Menu,
  Search,
  ShoppingBag,
  Volume2,
  VolumeX,
  X,
  Smartphone,
} from 'lucide-react';
import { useStore, formatINR } from '../context/StoreContext';
import { ProductImage } from './ProductImage';

export function Navbar() {
  const {
    activePage,
    navigateTo,
    cartCount,
    wishlistCount,
    setIsCartOpen,
    isSearchOpen,
    setIsSearchOpen,
    preferences,
    toggleSound,
    setSoundVolume,
    toggleHaptics,
    hapticsSupported,
    audioStatus,
    sensoryPulseCount,
    products,
    playSound,
    triggerHaptic,
    registerBagButton,
    bagPulse,
    filters,
  } = useStore();

  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [wavePulsing, setWavePulsing] = useState(false);

  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const settingsRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (sensoryPulseCount === 0) return;
    setWavePulsing(true);
    const timer = window.setTimeout(() => setWavePulsing(false), 400);
    return () => window.clearTimeout(timer);
  }, [sensoryPulseCount]);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 36);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (isSearchOpen) {
      window.setTimeout(() => searchInputRef.current?.focus(), 60);
    }
  }, [isSearchOpen]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsSearchOpen(false);
        setMobileOpen(false);
        setSettingsOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [setIsSearchOpen]);

  useEffect(() => {
    if (!settingsOpen) return;
    const onPointerDown = (e: MouseEvent) => {
      if (
        settingsRef.current &&
        !settingsRef.current.contains(e.target as Node)
      ) {
        setSettingsOpen(false);
      }
    };
    document.addEventListener('mousedown', onPointerDown);
    return () => document.removeEventListener('mousedown', onPointerDown);
  }, [settingsOpen]);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.styleCode.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.subcategory.toLowerCase().includes(q) ||
        p.specTag.toLowerCase().includes(q) ||
        p.departments.some((d) => d.toLowerCase().includes(q)) ||
        p.material.toLowerCase().includes(q) ||
        (p.secondaryMaterial && p.secondaryMaterial.toLowerCase().includes(q)) ||
        p.colours.some((c) => c.name.toLowerCase().includes(q)) ||
        p.description.toLowerCase().includes(q),
    );
  }, [products, searchQuery]);

  const isDarkHeroTop = !scrolled && activePage === 'home';

  const navItems: {
    label: string;
    active: boolean;
    onClick: () => void;
  }[] = [
    {
      label: 'Home',
      active: activePage === 'home',
      onClick: () => {
        setMobileOpen(false);
        navigateTo('home');
      },
    },
    {
      label: 'Shop',
      active:
        activePage === 'shop' &&
        filters.department === 'All' &&
        !filters.categories.includes('Winter Essentials'),
      onClick: () => {
        setMobileOpen(false);
        navigateTo('shop', { resetFilters: true });
      },
    },
    {
      label: 'Men',
      active: activePage === 'shop' && filters.department === 'Men',
      onClick: () => {
        setMobileOpen(false);
        navigateTo('shop', { presetDepartment: 'Men' });
      },
    },
    {
      label: 'Women',
      active: activePage === 'shop' && filters.department === 'Women',
      onClick: () => {
        setMobileOpen(false);
        navigateTo('shop', { presetDepartment: 'Women' });
      },
    },
    {
      label: 'Kids',
      active: activePage === 'shop' && filters.department === 'Kids',
      onClick: () => {
        setMobileOpen(false);
        navigateTo('shop', { presetDepartment: 'Kids' });
      },
    },
    {
      label: 'Essentials',
      active:
        activePage === 'shop' &&
        filters.categories.includes('Winter Essentials'),
      onClick: () => {
        setMobileOpen(false);
        navigateTo('shop', { presetCategory: 'Winter Essentials' });
      },
    },
    {
      label: 'Lookbook',
      active: false,
      onClick: () => {
        setMobileOpen(false);
        navigateTo('home', { scrollToId: 'lookbook-section' });
      },
    },
  ];

  return (
    <>
      <header
        className={`fixed top-0 inset-x-0 z-40 transition-all duration-300 ${
          isDarkHeroTop
            ? 'anshe-canvas-hud-dark border-b border-white/10 text-[#F4F2ED]'
            : 'anshe-glass-dark border-b border-white/10 text-[#F4F2ED]'
        }`}
      >
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 h-14 sm:h-16 flex items-center justify-between gap-4 lg:gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={() => navigateTo('home')}
            className="font-editorial text-2xl sm:text-[26px] font-semibold tracking-[0.22em] whitespace-nowrap shrink-0 cursor-pointer text-[#F4F2ED]"
            aria-label="ANSHE Home"
          >
            ANSHE
          </button>

          {/* Zone 2: Desktop Navigation Links */}
          <nav
            className="hidden lg:flex items-center gap-7 text-[13px] font-medium tracking-[0.06em] text-[#F4F2ED]/78"
            aria-label="Primary Navigation"
          >
            {navItems.map((item, idx) => (
              <button
                key={item.label}
                type="button"
                onClick={() => {
                  playSound('navSelect', { step: idx });
                  item.onClick();
                }}
                data-active={item.active}
                className="anshe-nav-link hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer py-1"
              >
                {item.label}
              </button>
            ))}
          </nav>

          {/* Zone 3: Utility Controls */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                playSound('panelOpen');
                triggerHaptic('transition');
                setIsSearchOpen(true);
              }}
              className="anshe-btn anshe-tactile-ring w-11 h-11 sm:w-10 sm:h-10 rounded-full flex items-center justify-center cursor-pointer text-[#F4F2ED] hover:bg-white/10"
              aria-label="Open product search"
            >
              <Search className="w-[18px] h-[18px]" strokeWidth={1.6} />
            </button>

            <button
              type="button"
              onClick={() => navigateTo('wishlist')}
              className="hidden sm:flex anshe-btn anshe-tactile-ring relative w-10 h-10 rounded-full items-center justify-center cursor-pointer text-[#F4F2ED] hover:bg-white/10"
              aria-label={`Wishlist (${wishlistCount} items)`}
            >
              <Heart
                className="w-[18px] h-[18px]"
                strokeWidth={1.6}
                fill={activePage === 'wishlist' ? '#8FA86F' : 'none'}
                color={activePage === 'wishlist' ? '#8FA86F' : '#F4F2ED'}
              />
              {wishlistCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#8FA86F] text-[#070709] text-[10px] font-bold flex items-center justify-center tabular-nums">
                  {wishlistCount}
                </span>
              )}
            </button>

            <button
              ref={registerBagButton}
              type="button"
              onClick={() => {
                playSound('panelOpen');
                triggerHaptic('transition');
                setIsCartOpen(true);
              }}
              className={`anshe-btn anshe-tactile-ring relative h-10 px-3 sm:px-3.5 rounded-full flex items-center gap-2 text-[#F4F2ED] bg-white/[0.08] border hover:bg-white/[0.15] cursor-pointer whitespace-nowrap shrink-0 transition-all duration-300 ${
                bagPulse
                  ? 'scale-110 border-[#8FA86F] ring-2 ring-[#8FA86F]/40 bg-white/[0.16]'
                  : 'border-white/15'
              }`}
              aria-label={`Shopping bag (${cartCount} items)`}
            >
              <ShoppingBag className="w-[17px] h-[17px]" strokeWidth={1.6} />
              <span className="text-xs font-semibold tabular-nums">
                {cartCount}
              </span>
            </button>

            {/* Frosted-Glass Sound & Haptic Control Pill */}
            <div className="relative hidden sm:block" ref={settingsRef}>
              <button
                type="button"
                onClick={() => {
                  playSound(settingsOpen ? 'panelClose' : 'panelOpen');
                  triggerHaptic('selection');
                  setSettingsOpen((prev) => !prev);
                }}
                className={`anshe-btn anshe-tactile-ring h-10 px-3 rounded-full flex items-center gap-2 border text-[#F4F2ED] cursor-pointer whitespace-nowrap shrink-0 transition-colors ${
                  preferences.soundEnabled
                    ? 'bg-white/[0.08] border-[#8FA86F]/45 hover:bg-white/[0.14]'
                    : 'bg-white/[0.04] border-white/15 hover:bg-white/[0.1]'
                }`}
                aria-label="Sound and haptic preferences"
                aria-expanded={settingsOpen}
              >
                {preferences.soundEnabled ? (
                  <span
                    className="flex items-end gap-[2.5px] h-3.5"
                    aria-hidden="true"
                  >
                    <span
                      data-pulsing={wavePulsing}
                      style={{ animationDelay: '0ms' }}
                      className="anshe-sound-bar w-[2.5px] h-2.5 rounded-full bg-[#8FA86F]"
                    />
                    <span
                      data-pulsing={wavePulsing}
                      style={{ animationDelay: '70ms' }}
                      className="anshe-sound-bar w-[2.5px] h-3.5 rounded-full bg-[#8FA86F]"
                    />
                    <span
                      data-pulsing={wavePulsing}
                      style={{ animationDelay: '130ms' }}
                      className="anshe-sound-bar w-[2.5px] h-2 rounded-full bg-[#8FA86F]"
                    />
                  </span>
                ) : (
                  <VolumeX
                    className="w-4 h-4 text-[#F4F2ED]/55"
                    strokeWidth={1.7}
                  />
                )}
                <span className="hidden xl:inline text-[11px] font-semibold tracking-[0.08em] uppercase text-[#F4F2ED]/85">
                  {preferences.soundEnabled
                    ? audioStatus === 'awaiting-gesture'
                      ? 'Audio Ready'
                      : 'Sound On'
                    : 'Muted'}
                </span>
              </button>

              {settingsOpen && (
                <div className="anshe-glass-dark absolute right-0 mt-2.5 w-72 rounded-2xl p-4 z-50 space-y-3.5">
                  <div className="flex items-center justify-between gap-2 pb-2 border-b border-white/10">
                    <p className="text-[11px] font-semibold tracking-[0.14em] uppercase text-[#F4F2ED]/65">
                      Acoustic &amp; Haptic Engine
                    </p>
                    <span className="text-[11px] font-semibold text-[#8FA86F] whitespace-nowrap">
                      {audioStatus === 'active'
                        ? 'Active'
                        : audioStatus === 'awaiting-gesture'
                          ? 'Standby'
                          : 'Muted'}
                    </span>
                  </div>

                  {/* Master UI Sound */}
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      {preferences.soundEnabled ? (
                        <Volume2 className="w-4 h-4 text-[#8FA86F]" />
                      ) : (
                        <VolumeX className="w-4 h-4 text-[#F4F2ED]/60" />
                      )}
                      <div>
                        <p className="text-sm font-medium text-[#F4F2ED]">
                          UI Soundscape
                        </p>
                        <p className="text-[11px] text-[#F4F2ED]/55">
                          Synthesized Web Audio
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={preferences.soundEnabled}
                      onClick={toggleSound}
                      className={`w-11 h-6 rounded-full transition-colors p-0.5 cursor-pointer shrink-0 ${
                        preferences.soundEnabled
                          ? 'bg-[#8FA86F]'
                          : 'bg-white/20'
                      }`}
                    >
                      <span
                        className={`block w-5 h-5 rounded-full bg-[#070709] shadow transition-transform ${
                          preferences.soundEnabled
                            ? 'translate-x-5'
                            : 'translate-x-0'
                        }`}
                      />
                    </button>
                  </div>

                  {/* Volume Slider */}
                  <div className="space-y-1.5 pt-1">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-medium text-[#F4F2ED]/75">
                        Master Volume
                      </span>
                      <span className="font-semibold text-[#F4F2ED] tabular-nums">
                        {Math.round(preferences.soundVolume * 100)}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={Math.round(preferences.soundVolume * 100)}
                      onChange={(e) =>
                        setSoundVolume(Number(e.target.value) / 100)
                      }
                      onPointerUp={() => playSound('dialSelect', { step: 4 })}
                      aria-label="Master sound volume"
                      className="w-full h-1.5 rounded-full accent-[#8FA86F] bg-white/15 cursor-pointer"
                    />
                  </div>

                  {/* Haptic Feedback */}
                  <div className="pt-2.5 border-t border-white/10 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <Smartphone className="w-4 h-4 text-[#F4F2ED]/60" />
                      <div>
                        <p className="text-sm font-medium text-[#F4F2ED]">
                          Haptic Feedback
                        </p>
                        <p className="text-[11px] text-[#F4F2ED]/55">
                          {hapticsSupported
                            ? 'Multi-pattern vibration'
                            : 'Not supported on device'}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={preferences.hapticsEnabled}
                      disabled={!hapticsSupported}
                      onClick={toggleHaptics}
                      className={`w-11 h-6 rounded-full transition-colors p-0.5 cursor-pointer shrink-0 disabled:opacity-40 disabled:cursor-not-allowed ${
                        preferences.hapticsEnabled && hapticsSupported
                          ? 'bg-[#8FA86F]'
                          : 'bg-white/20'
                      }`}
                    >
                      <span
                        className={`block w-5 h-5 rounded-full bg-[#070709] shadow transition-transform ${
                          preferences.hapticsEnabled && hapticsSupported
                            ? 'translate-x-5'
                            : 'translate-x-0'
                        }`}
                      />
                    </button>
                  </div>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => {
                playSound('panelOpen');
                triggerHaptic('transition');
                setMobileOpen(true);
              }}
              className="lg:hidden anshe-btn anshe-tactile-ring w-11 h-11 rounded-full flex items-center justify-center cursor-pointer text-[#F4F2ED] hover:bg-white/10"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" strokeWidth={1.7} />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Full-Height Navigation Drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden flex"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile Navigation"
        >
          <div
            className="fixed inset-0 bg-[#070709]/75"
            onClick={() => {
              playSound('panelClose');
              setMobileOpen(false);
            }}
          />
          <div className="relative ml-auto w-full max-w-sm h-full anshe-glass-dark flex flex-col justify-between p-6 overflow-y-auto text-[#F4F2ED]">
            <div>
              <div className="flex items-center justify-between pb-5 border-b border-white/10">
                <span className="font-editorial text-2xl font-semibold tracking-[0.22em] text-[#F4F2ED]">
                  ANSHE
                </span>
                <button
                  type="button"
                  onClick={() => {
                    playSound('panelClose');
                    setMobileOpen(false);
                  }}
                  className="w-11 h-11 rounded-full flex items-center justify-center text-[#F4F2ED] hover:bg-white/10 cursor-pointer"
                  aria-label="Close menu"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <nav className="py-6 flex flex-col gap-2" aria-label="Mobile links">
                {navItems.map((item, idx) => (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => {
                      playSound('navSelect', { step: idx });
                      item.onClick();
                    }}
                    className="min-h-[48px] px-3 rounded-xl text-left font-editorial text-2xl font-medium text-[#F4F2ED] hover:bg-white/10 transition-colors cursor-pointer"
                  >
                    {item.label}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    navigateTo('wishlist');
                  }}
                  className="min-h-[48px] px-3 rounded-xl text-left flex items-center justify-between font-editorial text-2xl font-medium text-[#F4F2ED] hover:bg-white/10 transition-colors cursor-pointer"
                >
                  <span>Wishlist</span>
                  <span className="font-sans text-sm text-[#8FA86F] tabular-nums">
                    {wishlistCount}
                  </span>
                </button>
              </nav>
            </div>

            <div className="pt-5 border-t border-white/10 space-y-4 pb-safe">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-[#F4F2ED]">
                  UI Soundscape
                </span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={preferences.soundEnabled}
                  onClick={toggleSound}
                  className={`w-12 h-7 rounded-full p-0.5 transition-colors cursor-pointer ${
                    preferences.soundEnabled ? 'bg-[#8FA86F]' : 'bg-white/20'
                  }`}
                >
                  <span
                    className={`block w-6 h-6 rounded-full bg-[#070709] shadow transition-transform ${
                      preferences.soundEnabled ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[#F4F2ED]/75">Master Volume</span>
                  <span className="font-semibold text-[#F4F2ED] tabular-nums">
                    {Math.round(preferences.soundVolume * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={Math.round(preferences.soundVolume * 100)}
                  onChange={(e) => setSoundVolume(Number(e.target.value) / 100)}
                  onPointerUp={() => playSound('dialSelect', { step: 4 })}
                  aria-label="Mobile sound volume"
                  className="w-full h-1.5 rounded-full accent-[#8FA86F] bg-white/15 cursor-pointer"
                />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <span className="text-sm font-medium text-[#F4F2ED] block">
                    Haptic Feedback
                  </span>
                  {!hapticsSupported && (
                    <span className="text-[11px] text-[#F4F2ED]/55">
                      Unavailable in this browser
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={preferences.hapticsEnabled}
                  disabled={!hapticsSupported}
                  onClick={toggleHaptics}
                  className={`w-12 h-7 rounded-full p-0.5 transition-colors cursor-pointer disabled:opacity-40 ${
                    preferences.hapticsEnabled && hapticsSupported
                      ? 'bg-[#8FA86F]'
                      : 'bg-white/20'
                  }`}
                >
                  <span
                    className={`block w-6 h-6 rounded-full bg-[#070709] shadow transition-transform ${
                      preferences.hapticsEnabled && hapticsSupported
                        ? 'translate-x-5'
                        : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Search Overlay */}
      {isSearchOpen && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 px-4"
          role="dialog"
          aria-modal="true"
          aria-label="Search ANSHE catalog"
        >
          <div
            className="fixed inset-0 bg-[#070709]/80"
            onClick={() => {
              playSound('panelClose');
              triggerHaptic('light');
              setIsSearchOpen(false);
            }}
          />
          <div className="relative w-full max-w-2xl anshe-glass-dark rounded-3xl p-5 sm:p-7 max-h-[82dvh] flex flex-col text-[#F4F2ED]">
            <div className="flex items-center gap-3 pb-4 border-b border-white/12">
              <Search className="w-5 h-5 text-[#8FA86F] shrink-0" />
              <input
                ref={searchInputRef}
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search coats, watches, boots, kids, cashmere..."
                className="w-full bg-transparent text-base sm:text-lg text-[#F4F2ED] placeholder:text-[#F4F2ED]/40 focus:outline-none"
                aria-label="Search products"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => {
                    playSound('dialSelect', { step: 0 });
                    triggerHaptic('light');
                    setSearchQuery('');
                  }}
                  className="text-xs font-medium px-2.5 py-1 rounded-full bg-white/10 text-[#F4F2ED] hover:bg-white/20 cursor-pointer whitespace-nowrap"
                >
                  Clear
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  playSound('panelClose');
                  triggerHaptic('light');
                  setIsSearchOpen(false);
                }}
                className="anshe-tactile-ring w-9 h-9 rounded-full flex items-center justify-center text-[#F4F2ED] hover:bg-white/10 cursor-pointer shrink-0"
                aria-label="Close search"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="mt-4 overflow-y-auto pr-1">
              {!searchQuery.trim() ? (
                <div className="py-4">
                  <p className="text-xs font-medium uppercase tracking-[0.14em] text-[#F4F2ED]/55 mb-3">
                    Popular Winter Searches
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {[
                      'Puffer',
                      'Watches',
                      'Boots',
                      'Kids',
                      'Cashmere',
                      'Wool',
                    ].map((term, idx) => (
                      <button
                        key={term}
                        type="button"
                        onClick={() => {
                          playSound('dialSelect', { step: idx });
                          triggerHaptic('selection');
                          setSearchQuery(term);
                        }}
                        className="anshe-btn anshe-tactile-ring px-4 py-2 rounded-full text-xs font-medium bg-white/[0.06] border border-white/12 text-[#F4F2ED] hover:border-[#8FA86F] cursor-pointer"
                      >
                        {term}
                      </button>
                    ))}
                  </div>
                </div>
              ) : searchResults.length === 0 ? (
                <div className="py-12 text-center">
                  <p className="font-editorial text-2xl text-[#F4F2ED] mb-2">
                    No pieces found for "{searchQuery}"
                  </p>
                  <p className="text-sm text-[#F4F2ED]/65 mb-5">
                    Try searching by department (men, women, kids), silhouette,
                    or material (cashmere, leather, stainless steel).
                  </p>
                  <button
                    type="button"
                    onClick={() => navigateTo('shop', { resetFilters: true })}
                    className="anshe-btn px-6 py-2.5 rounded-full bg-[#F4F2ED] text-[#070709] text-xs font-bold tracking-[0.12em] uppercase cursor-pointer"
                  >
                    View All {products.length} Pieces
                  </button>
                </div>
              ) : (
                <div className="divide-y divide-white/8">
                  <div className="flex items-center justify-between gap-2 pb-2">
                    <p className="text-xs text-[#F4F2ED]/60 tabular-nums">
                      {searchResults.length > 36
                        ? `Showing top 36 of ${searchResults.length} results`
                        : `${searchResults.length} ${
                            searchResults.length === 1 ? 'result' : 'results'
                          }`}
                    </p>
                    {searchResults.length > 36 && (
                      <button
                        type="button"
                        onClick={() => navigateTo('shop', { resetFilters: true })}
                        className="text-xs font-semibold text-[#8FA86F] hover:text-[#C5AA82] cursor-pointer"
                      >
                        Browse All {products.length} Pieces →
                      </button>
                    )}
                  </div>
                  {searchResults.slice(0, 36).map((product) => (
                    <button
                      key={product.id}
                      type="button"
                      onClick={(e) => {
                        const target =
                          e.currentTarget.querySelector('img') ??
                          e.currentTarget;
                        const rect = target.getBoundingClientRect();
                        navigateTo('product', {
                          productId: product.id,
                          origin: {
                            rect: {
                              left: rect.left,
                              top: rect.top,
                              width: rect.width,
                              height: rect.height,
                            },
                            imageSrc: product.primaryImage,
                          },
                        });
                      }}
                      className="w-full py-3 flex items-center gap-4 text-left hover:bg-white/[0.05] rounded-xl px-2 transition-colors cursor-pointer"
                    >
                      <ProductImage
                        product={product}
                        className="w-16 h-16 rounded-xl shrink-0"
                        aspectClassName="aspect-square"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="text-xs text-[#F4F2ED]/55">
                          {product.styleCode} · {product.category} · {product.material}
                        </p>
                        <p className="text-sm font-semibold text-[#F4F2ED] truncate">
                          {product.name}
                        </p>
                      </div>
                      <span className="text-sm font-semibold text-[#F4F2ED] tabular-nums shrink-0">
                        {formatINR(product.price)}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
