import React, { useRef, useState } from 'react';
import { ArrowRight, ArrowUp, CheckCircle2, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { useScrollDepth } from '../hooks/useScrollDepth';

type PolicyTopic =
  | 'About'
  | 'Contact'
  | 'Shipping'
  | 'Returns'
  | 'Privacy'
  | 'Terms';

const POLICY_CONTENT: Record<
  PolicyTopic,
  { title: string; subtitle: string; body: string[] }
> = {
  About: {
    title: 'About ANSHE',
    subtitle: 'Quiet Luxury · Contemporary Winter Streetwear',
    body: [
      'ANSHE designs architectural winter outerwear, heavyweight fleece, and tailored street silhouettes built around muted olive, warm cream, charcoal, and sand.',
      'Every collection balances structured warmth with understated everyday versatility.',
    ],
  },
  Contact: {
    title: 'Client Concierge',
    subtitle: 'Studio & Digital Support',
    body: [
      'Client inquiries: studio@anshe-apparel.example (demo contact address).',
      'Studio hours: Monday to Saturday, 10:00 AM – 7:00 PM IST.',
    ],
  },
  Shipping: {
    title: 'Shipping Information',
    subtitle: 'Domestic & Winter Dispatch',
    body: [
      'Orders in live production ship within 24–48 business hours with tracked courier delivery across India.',
      'This storefront preview runs locally in your browser; no live shipment or checkout backend is connected.',
    ],
  },
  Returns: {
    title: 'Returns & Exchanges',
    subtitle: '14-Day Unworn Return Window',
    body: [
      'Unworn garments with original tags attached are eligible for size exchange or store credit within 14 days of delivery.',
      'Consult the interactive Size Guide on every product page before selecting a size.',
    ],
  },
  Privacy: {
    title: 'Privacy Policy',
    subtitle: 'Local Browser Storage Notice',
    body: [
      'Your shopping bag, wishlist, and sound/haptic preferences are stored exclusively in your browser localStorage.',
      'No personal analytics trackers or remote user accounts are active in this preview.',
    ],
  },
  Terms: {
    title: 'Terms of Use',
    subtitle: 'Storefront Preview Terms',
    body: [
      'All product names, INR pricing, and imagery belong to the fictional ANSHE contemporary winter fashion catalog.',
      'Checkout and newsletter forms operate in demo mode until a live commerce backend is connected.',
    ],
  },
};

export function Footer() {
  const { navigateTo, playSound, triggerHaptic } = useStore();
  const footerRef = useRef<HTMLElement | null>(null);
  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState<string | null>(null);
  const [subscribedEmail, setSubscribedEmail] = useState<string | null>(null);
  const [activeTopic, setActiveTopic] = useState<PolicyTopic | null>(null);

  useScrollDepth(footerRef, { selector: '[data-depth-card]', deps: [] });

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim();
    const valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed);
    if (!valid) {
      playSound('dialSelect', { step: 0 });
      triggerHaptic('light');
      setEmailError('Please enter a valid email address.');
      setSubscribedEmail(null);
      return;
    }
    playSound('wishlistSave');
    triggerHaptic('confirm');
    setEmailError(null);
    setSubscribedEmail(trimmed);
    setEmail('');
  };

  const handleScrollTop = () => {
    playSound('dialSelect', { step: 5 });
    triggerHaptic('selection');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer
      ref={footerRef}
      className="relative bg-[#070709] border-t border-white/10 text-[#F4F2ED] overflow-hidden"
    >
      {/* Subtle architectural ambient rim glow */}
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 h-72"
        style={{
          background:
            'radial-gradient(ellipse at 50% 100%, rgba(180, 154, 117, 0.14) 0%, rgba(14, 165, 233, 0.06) 45%, transparent 78%)',
        }}
        aria-hidden="true"
      />

      <div className="relative z-10 max-w-[1440px] mx-auto px-4 sm:px-8 pt-16 sm:pt-20 pb-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-white/10 anshe-3d-scene">
          {/* Brand Column */}
          <div className="md:col-span-4 space-y-4" data-depth-card>
            <button
              type="button"
              onClick={() => navigateTo('home')}
              className="font-editorial text-3xl font-semibold tracking-[0.22em] text-[#FAF8F2] cursor-pointer"
            >
              ANSHE
            </button>
            <p className="font-tech-mono text-[11px] tracking-[0.2em] uppercase text-[#B49A75]">
              BEYOND THE SEASON.
            </p>
            <p className="text-sm text-[#F1EBDD]/70 max-w-xs leading-relaxed">
              Elevated winter essentials, optical glass-inspired tailoring, and
              architectural silhouettes engineered for colder days.
            </p>
            <button
              type="button"
              onClick={handleScrollTop}
              className="anshe-btn anshe-tactile-ring min-h-[40px] px-4 rounded-full border border-white/20 hover:border-[#B49A75] text-[11px] font-semibold tracking-[0.14em] uppercase text-[#FAF8F2] inline-flex items-center gap-2 cursor-pointer"
            >
              <span>Return to Top</span>
              <ArrowUp className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Departments */}
          <div className="md:col-span-2 space-y-3" data-depth-card>
            <h3 className="font-tech-mono text-[11px] tracking-[0.16em] uppercase text-[#FAF8F2]/50">
              Departments
            </h3>
            <ul className="space-y-2.5 text-sm text-[#F1EBDD]/80">
              <li>
                <button
                  type="button"
                  onClick={() => navigateTo('shop', { resetFilters: true })}
                  className="hover:text-[#B49A75] transition-colors cursor-pointer"
                >
                  All Collection
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() =>
                    navigateTo('shop', { presetDepartment: 'Men' })
                  }
                  className="hover:text-[#B49A75] transition-colors cursor-pointer"
                >
                  Men
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() =>
                    navigateTo('shop', { presetDepartment: 'Women' })
                  }
                  className="hover:text-[#B49A75] transition-colors cursor-pointer"
                >
                  Women
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() =>
                    navigateTo('shop', { presetDepartment: 'Kids' })
                  }
                  className="hover:text-[#B49A75] transition-colors cursor-pointer"
                >
                  Kids
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() =>
                    navigateTo('shop', { presetCategory: 'Winter Essentials' })
                  }
                  className="hover:text-[#B49A75] transition-colors cursor-pointer"
                >
                  Winter Essentials
                </button>
              </li>
            </ul>
          </div>

          {/* Categories */}
          <div className="md:col-span-2 space-y-3" data-depth-card>
            <h3 className="font-tech-mono text-[11px] tracking-[0.16em] uppercase text-[#FAF8F2]/50">
              Archive
            </h3>
            <ul className="space-y-2.5 text-sm text-[#F1EBDD]/80">
              <li>
                <button
                  type="button"
                  onClick={() =>
                    navigateTo('shop', { presetCategory: 'Jackets & Coats' })
                  }
                  className="hover:text-[#B49A75] transition-colors cursor-pointer"
                >
                  Jackets &amp; Coats
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() =>
                    navigateTo('shop', { presetCategory: 'Shoes & Winter Boots' })
                  }
                  className="hover:text-[#B49A75] transition-colors cursor-pointer"
                >
                  Shoes &amp; Winter Boots
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() =>
                    navigateTo('shop', { presetCategory: 'Watches' })
                  }
                  className="hover:text-[#B49A75] transition-colors cursor-pointer"
                >
                  Watches
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() =>
                    navigateTo('shop', {
                      presetCategory: 'Mufflers, Beanies & Gloves',
                    })
                  }
                  className="hover:text-[#B49A75] transition-colors cursor-pointer"
                >
                  Mufflers &amp; Gloves
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() =>
                    navigateTo('home', { scrollToId: 'lookbook-section' })
                  }
                  className="hover:text-[#B49A75] transition-colors cursor-pointer"
                >
                  Campaign Lookbook
                </button>
              </li>
            </ul>
          </div>

          {/* Newsletter / Private Dispatch */}
          <div className="md:col-span-4 space-y-3" data-depth-card>
            <h3 className="font-tech-mono text-[11px] tracking-[0.16em] uppercase text-[#FAF8F2]/50">
              Atelier Inquiry &amp; Dispatch
            </h3>
            <p className="text-sm text-[#F1EBDD]/75">
              Receive winter capsule notes, optical spec releases, and private
              lookbook previews.
            </p>
            <form onSubmit={handleSubscribe} noValidate className="space-y-2">
              <div className="flex items-center gap-2">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (emailError) setEmailError(null);
                  }}
                  placeholder="Enter your email"
                  aria-label="Newsletter email address"
                  className="flex-1 min-w-0 h-11 px-4 rounded-full bg-white/[0.06] border border-white/15 text-sm text-[#FAF8F2] placeholder:text-[#FAF8F2]/40 focus:border-[#B49A75]"
                />
                <button
                  type="submit"
                  aria-label="Subscribe to newsletter"
                  className="anshe-btn anshe-tactile-ring h-11 px-5 rounded-full bg-[#FAF8F2] hover:bg-[#B49A75] text-[#0A0A0C] text-xs font-bold tracking-[0.12em] uppercase inline-flex items-center gap-1.5 cursor-pointer shrink-0"
                >
                  <span>Join</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
              {emailError && (
                <p role="alert" className="text-xs text-[#FCA5A5]">
                  {emailError}
                </p>
              )}
              {subscribedEmail && (
                <div className="flex items-start gap-2 text-xs text-[#F1EBDD] bg-white/[0.06] border border-[#B49A75]/40 rounded-xl p-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[#B49A75] shrink-0 mt-0.5" />
                  <span>
                    Demo confirmation: <strong>{subscribedEmail}</strong>{' '}
                    validated locally. No live email server is connected.
                  </span>
                </div>
              )}
            </form>
          </div>
        </div>

        {/* Policy & Social Row */}
        <div className="pt-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-[#FAF8F2]/60">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            {(
              [
                'About',
                'Contact',
                'Shipping',
                'Returns',
                'Privacy',
                'Terms',
              ] as PolicyTopic[]
            ).map((topic) => (
              <button
                key={topic}
                type="button"
                onClick={() => {
                  playSound('panelOpen');
                  triggerHaptic('transition');
                  setActiveTopic(topic);
                }}
                className="hover:text-[#FAF8F2] transition-colors cursor-pointer min-h-[32px]"
              >
                {topic}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-5">
            <a
              href="https://www.instagram.com"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#FAF8F2] transition-colors"
            >
              Instagram
            </a>
            <a
              href="https://www.pinterest.com"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#FAF8F2] transition-colors"
            >
              Pinterest
            </a>
            <span className="font-tech-mono">
              © {new Date().getFullYear()} ANSHE
            </span>
          </div>
        </div>

        {/* Stage 6 Dramatic Full-Width Closing Wordmark with Horizontal Optical Motion Streak */}
        <div
          className="mt-10 pt-6 border-t border-white/10 relative select-none overflow-hidden text-center"
          aria-hidden="true"
        >
          {/* Horizontal Motion-Blur Optical Light Streak */}
          <span
            className="font-brutalist font-extrabold uppercase tracking-[0.14em] leading-none block text-[#B49A75]/20 blur-[5px] scale-x-105 pointer-events-none"
            style={{ fontSize: 'clamp(4rem, 18.5vw, 17rem)' }}
          >
            ANSHE
          </span>
          <span
            className="font-brutalist font-extrabold uppercase tracking-[0.12em] leading-none block -mt-[0.98em] bg-gradient-to-b from-[#FAF8F2] via-[#E5DEC9] to-[#657451]/60 bg-clip-text text-transparent"
            style={{ fontSize: 'clamp(4rem, 18.5vw, 17rem)' }}
          >
            ANSHE
          </span>
        </div>
      </div>

      {/* Policy / Info Modal */}
      {activeTopic && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={POLICY_CONTENT[activeTopic].title}
        >
          <div
            className="fixed inset-0 bg-[#070709]/80"
            onClick={() => {
              playSound('panelClose');
              triggerHaptic('light');
              setActiveTopic(null);
            }}
          />
          <div className="relative w-full max-w-md anshe-glass-dark text-[#F4F2ED] rounded-3xl p-6 sm:p-7 space-y-4">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-[11px] font-semibold tracking-[0.16em] uppercase text-[#C5AA82]">
                  {POLICY_CONTENT[activeTopic].subtitle}
                </p>
                <h3 className="font-editorial text-2xl font-semibold text-[#F4F2ED] mt-1">
                  {POLICY_CONTENT[activeTopic].title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => {
                  playSound('panelClose');
                  triggerHaptic('light');
                  setActiveTopic(null);
                }}
                className="anshe-tactile-ring w-10 h-10 rounded-full flex items-center justify-center text-[#F4F2ED] hover:bg-white/10 cursor-pointer"
                aria-label="Close dialog"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-3 text-sm text-[#F4F2ED]/75 leading-relaxed">
              {POLICY_CONTENT[activeTopic].body.map((para) => (
                <p key={para}>{para}</p>
              ))}
            </div>
          </div>
        </div>
      )}
    </footer>
  );
}
