import React from 'react';
import { OraThemeSpec } from '../data/editions';

interface CraftMetricsStripProps {
  activeEdition: OraThemeSpec;
  totalProducts: number;
}

export function CraftMetricsStrip({
  activeEdition,
  totalProducts,
}: CraftMetricsStripProps) {
  const metrics = [
    {
      index: '01',
      label: 'Insulation Standard',
      value: '-15°C',
      unit: '700-Fill Baffle Loft',
      detail: 'Certified sub-zero chamber retention without bulky silhouettes.',
    },
    {
      index: '02',
      label: 'Textile Weight',
      value: '480–700',
      unit: 'GSM Combed Density',
      detail: 'Organic fleece, linked merino wool, and double-faced overcoats.',
    },
    {
      index: '03',
      label: 'Weather Shield',
      value: '10,000mm',
      unit: 'C0 Hydrostatic Shell',
      detail: 'Water-repellent storm membranes that shed freezing rain and sleet.',
    },
    {
      index: '04',
      label: 'Mall Archive',
      value: `${totalProducts}`,
      unit: 'Unique Silhouettes',
      detail: '240 Men, 240 Women, and 240 Kids editions with 3–4 colourways.',
    },
  ];

  return (
    <section
      id="craft-metrics-section"
      aria-label="ANSHE Winter Specification Metrics"
      className="relative py-16 sm:py-24 bg-[#0B0B0F] text-[#F4F2ED] border-y border-white/10 overflow-hidden"
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8">
        <div
          data-seq-block
          className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-8 border-b border-white/10"
        >
          <div>
            <p
              data-seq-line
              className="font-tech-mono text-[11px] tracking-[0.22em] uppercase transition-colors duration-500"
              style={{ color: activeEdition.accentHex }}
            >
              Calibrated Specifications · Laboratory Bench
            </p>
            <h2
              data-seq-line
              className="font-brutalist font-bold uppercase tracking-[-0.025em] text-[#F4F2ED] mt-1.5"
              style={{ fontSize: 'clamp(1.85rem, 3.8vw, 3.1rem)' }}
            >
              NUMBERS THAT HOLD HEAT.
            </h2>
          </div>
          <p data-seq-line className="text-sm text-[#F4F2ED]/65 max-w-md">
            Every winter jacket, merino sweater, boot, and steel timepiece is
            built against verifiable physical benchmarks.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {metrics.map((m) => (
            <div
              key={m.index}
              data-seq-block
              className="rounded-3xl border border-white/10 bg-[#070709] p-6 sm:p-7 flex flex-col justify-between gap-4 hover:border-white/25 transition-colors"
            >
              <div className="flex items-center justify-between">
                <span className="font-tech-mono text-[11px] uppercase tracking-[0.16em] text-[#F4F2ED]/50">
                  {m.label}
                </span>
                <span
                  className="font-tech-mono text-[11px]"
                  style={{ color: activeEdition.accentHex }}
                >
                  {m.index}
                </span>
              </div>

              <div>
                <p
                  data-seq-line
                  className="font-brutalist text-3xl sm:text-4xl font-extrabold text-[#F4F2ED] tabular-nums tracking-tight"
                >
                  {m.value}
                </p>
                <p
                  data-seq-line
                  className="font-tech-mono text-xs uppercase tracking-[0.12em] mt-1"
                  style={{ color: activeEdition.accentHex }}
                >
                  {m.unit}
                </p>
              </div>

              <p
                data-seq-line
                className="text-xs text-[#F4F2ED]/65 leading-relaxed pt-3 border-t border-white/8"
              >
                {m.detail}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
