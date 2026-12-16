import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { OraThemeSpec } from '../data/editions';
import { useStore } from '../context/StoreContext';

interface FaqItem {
  id: string;
  question: string;
  answer: string;
  tag: string;
}

const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'thermal',
    tag: 'Thermal Engineering',
    question: 'How warm are ANSHE 700-fill down puffers and wool coats?',
    answer:
      'Our Obsidian and Alpine puffers use 700-fill ethically sourced insulation sealed inside windproof ripstop chambers rated down to -15°C. Double-faced 620GSM wool coats pair cleanly over 480GSM fleece hoodies for crisp urban layering between -5°C and 12°C.',
  },
  {
    id: 'sizing',
    tag: 'Men · Women · Kids Sizing',
    question: 'How do sizes run across apparel, kids capsules, and footwear?',
    answer:
      'Men and Women outerwear is cut with room for mid-weight layering (S through XXL). Kids styles follow exact age-to-height specs from 2–3Y up to 12–13Y, and footwear follows standard UK 4–11 sizing. Every product view includes a structured measurement chart.',
  },
  {
    id: 'swatches',
    tag: 'Colourways & Finishes',
    question: 'Do colour swatches preview the actual tone before opening?',
    answer:
      'Yes. All 720 catalog pieces include 3 to 4 curated winter colourways (Olive, Jet Black, Camel, Burgundy Wine, Slate Steel, and more). Clicking any swatch updates the product photography tint and stores your selected variant right to the Shopping Bag.',
  },
  {
    id: 'care',
    tag: 'Care & Weather Seal',
    question: 'How should I care for waterproof membranes and merino knitwear?',
    answer:
      'Spot clean DWR-coated shells with cool water and tumble dry low with clean dryer balls to restore down baffle loft. For 5-gauge merino and cashmere-blend knitwear, hand wash cold or cool wool cycle and dry flat away from direct heat.',
  },
  {
    id: 'preview',
    tag: 'Storefront Simulation',
    question: 'Are Wishlist, Bag, and Checkout saved locally in this preview?',
    answer:
      'Yes. Your Shopping Bag, Wishlist, and audio/haptic preferences persist automatically in your browser storage across reloads. Checkout operates in honest demo simulation mode with a 3D receipt card without processing live payments.',
  },
];

interface CraftFaqAccordionProps {
  activeEdition: OraThemeSpec;
}

export function CraftFaqAccordion({ activeEdition }: CraftFaqAccordionProps) {
  const { playSound, triggerHaptic } = useStore();
  const [openId, setOpenId] = useState<string | null>(FAQ_ITEMS[0].id);

  const toggleItem = (id: string, idx: number) => {
    const next = openId === id ? null : id;
    playSound(next ? 'panelOpen' : 'panelClose', { intensity: 0.85 });
    triggerHaptic('selection');
    setOpenId(next);
    void idx;
  };

  return (
    <section
      id="faq-accordion-section"
      aria-label="Frequently Asked Questions"
      className="relative py-20 sm:py-28 bg-[#070709] text-[#F4F2ED] border-t border-white/10"
    >
      <div className="max-w-[1120px] mx-auto px-4 sm:px-8">
        <div
          data-seq-block
          className="pb-10 border-b border-white/10 flex flex-col md:flex-row md:items-end justify-between gap-4"
        >
          <div>
            <p
              data-seq-line
              className="font-tech-mono text-[11px] tracking-[0.22em] uppercase transition-colors duration-500"
              style={{ color: activeEdition.accentHex }}
            >
              Fit, Materials &amp; Care
            </p>
            <h2
              data-seq-line
              className="font-brutalist font-bold uppercase tracking-[-0.025em] text-[#F4F2ED] mt-1.5"
              style={{ fontSize: 'clamp(1.95rem, 4vw, 3.25rem)' }}
            >
              GOT QUESTIONS? ANSWERED.
            </h2>
          </div>
          <p data-seq-line className="text-sm text-[#F4F2ED]/65 max-w-sm">
            Direct specifications on warmth ratings, garment care, sizing, and
            studio storefront navigation.
          </p>
        </div>

        <div className="divide-y divide-white/10 border-b border-white/10">
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openId === item.id;
            return (
              <div key={item.id} data-seq-block className="py-1">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={`faq-panel-${item.id}`}
                  onClick={() => toggleItem(item.id, idx)}
                  className="w-full py-5 sm:py-6 flex items-center justify-between gap-4 text-left cursor-pointer group"
                >
                  <div className="min-w-0">
                    <span
                      className="font-tech-mono text-[10px] tracking-[0.16em] uppercase block mb-1"
                      style={{ color: activeEdition.accentHex }}
                    >
                      0{idx + 1} · {item.tag}
                    </span>
                    <span className="font-editorial text-xl sm:text-2xl font-medium text-[#F4F2ED] group-hover:text-white transition-colors">
                      {item.question}
                    </span>
                  </div>

                  <span
                    className={`w-10 h-10 rounded-full border flex items-center justify-center shrink-0 transition-all duration-300 ${
                      isOpen
                        ? 'bg-[#F4F2ED] text-[#070709] border-[#F4F2ED] rotate-180'
                        : 'bg-white/[0.04] text-[#F4F2ED] border-white/15 group-hover:border-white/35'
                    }`}
                  >
                    <ChevronDown className="w-4 h-4" />
                  </span>
                </button>

                <div
                  id={`faq-panel-${item.id}`}
                  className={`grid transition-all duration-300 ease-out ${
                    isOpen
                      ? 'grid-rows-[1fr] opacity-100 pb-6'
                      : 'grid-rows-[0fr] opacity-0'
                  }`}
                >
                  <div className="overflow-hidden">
                    <p className="text-sm sm:text-base text-[#F4F2ED]/72 leading-relaxed max-w-3xl">
                      {item.answer}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
