import {
  COLOUR_HEX_MAP,
  GENERATED_IMAGES,
  Product,
  ProductCategory,
  ProductColourName,
} from './products';

export type EditionId = 'obsidian' | 'amber' | 'olive' | 'glacial';

export interface OraThemeSpec {
  id: string;
  label: string;
  accentHex: string;
  secondaryHex: string;
  glowRgba: string;
  secondaryGlowRgba: string;
  threeKeyHex: number;
  threeRimHex: number;
  threeAccentHex: number;
  threeCoreHex: number;
  threeGlassAttenuation: number;
}

export interface WinterEdition extends OraThemeSpec {
  id: EditionId;
  index: string;
  name: string;
  shortName: string;
  subtitle: string;
  chapterTitle: string;
  chapterCopy: string;
  specLabel: string;
  specValue: string;
  targetCategory: ProductCategory;
  image: string;
  imagePosition: string;
}

export const WINTER_EDITIONS: WinterEdition[] = [
  {
    id: 'obsidian',
    label: 'Obsidian Thermal',
    index: '01',
    name: 'Obsidian Thermal',
    shortName: 'Obsidian',
    subtitle: '700-Fill Matte Nylon · -15°C Rated',
    chapterTitle: 'Sub-Zero Architecture',
    chapterCopy:
      'High-density matte ripstop shells engineered around articulated down baffles. Zero bulk at the shoulder, locked warmth against freezing crosswinds.',
    specLabel: 'Shell & Loft',
    specValue: '700-Fill · 10,000mm DWR',
    accentHex: '#38BDF8',
    secondaryHex: '#94A3B8',
    glowRgba: 'rgba(56, 189, 248, 0.2)',
    secondaryGlowRgba: 'rgba(148, 163, 184, 0.1)',
    threeKeyHex: 0xf4f8ff,
    threeRimHex: 0x38bdf8,
    threeAccentHex: 0x94a3b8,
    threeCoreHex: 0x11151c,
    threeGlassAttenuation: 0xb8e6ff,
    targetCategory: 'Jackets & Coats',
    image: GENERATED_IMAGES.campaignBrutalistMonolith,
    imagePosition: '50% 24%',
  },
  {
    id: 'amber',
    label: 'Molten Amber',
    index: '02',
    name: 'Molten Amber',
    shortName: 'Amber',
    subtitle: 'Full-Grain Cowhide & Shearling',
    chapterTitle: 'Molten Thermal Core',
    chapterCopy:
      'Drum-dyed 1.3mm cowhide and deep shearling collars calibrated for radiant heat retention. Rich surface patina meets precision steel hardware.',
    specLabel: 'Hide & Lining',
    specValue: '1.3mm Aniline · CLO 3.10',
    accentHex: '#F59E0B',
    secondaryHex: '#FF6B1A',
    glowRgba: 'rgba(245, 158, 11, 0.22)',
    secondaryGlowRgba: 'rgba(255, 107, 26, 0.12)',
    threeKeyHex: 0xffd2a6,
    threeRimHex: 0xff6b1a,
    threeAccentHex: 0xf59e0b,
    threeCoreHex: 0x2a1408,
    threeGlassAttenuation: 0xffb36b,
    targetCategory: 'Shoes & Winter Boots',
    image: GENERATED_IMAGES.campaignObsidianLeather,
    imagePosition: '50% 20%',
  },
  {
    id: 'olive',
    label: 'Tundra Olive',
    index: '03',
    name: 'Tundra Olive',
    shortName: 'Tundra',
    subtitle: '480GSM Fleece & Merino Knitwear',
    chapterTitle: 'Tactile Merino Density',
    chapterCopy:
      'Combed 480GSM organic cotton fleece and 18.5-micron Australian merino wool spun for architectural drape, moisture balance, and quiet indoor-to-street comfort.',
    specLabel: 'Fiber Density',
    specValue: '480–700 GSM · 5-Gauge',
    accentHex: '#8FA86F',
    secondaryHex: '#C5AA82',
    glowRgba: 'rgba(143, 168, 111, 0.22)',
    secondaryGlowRgba: 'rgba(197, 170, 130, 0.12)',
    threeKeyHex: 0xf7f4eb,
    threeRimHex: 0x8fa86f,
    threeAccentHex: 0xc5aa82,
    threeCoreHex: 0x1b2116,
    threeGlassAttenuation: 0xc8ddb0,
    targetCategory: 'Hoodies & Sweatshirts',
    image: GENERATED_IMAGES.campaignAlpineJunior,
    imagePosition: '50% 22%',
  },
  {
    id: 'glacial',
    label: 'Glacial Indigo',
    index: '04',
    name: 'Glacial Indigo',
    shortName: 'Glacial',
    subtitle: 'Double-Faced Wool & Steel Horology',
    chapterTitle: 'Precision Tailoring & Steel',
    chapterCopy:
      'Elongated double-faced wool overcoats paired with brushed 316L stainless chronographs and Goodyear-welted winter footwear built for icy pavement.',
    specLabel: 'Alloy & Tailoring',
    specValue: '620GSM Wool · 316L Steel',
    accentHex: '#818CF8',
    secondaryHex: '#2DD4BF',
    glowRgba: 'rgba(129, 140, 248, 0.22)',
    secondaryGlowRgba: 'rgba(45, 212, 191, 0.12)',
    threeKeyHex: 0xeef2ff,
    threeRimHex: 0x818cf8,
    threeAccentHex: 0x2dd4bf,
    threeCoreHex: 0x141726,
    threeGlassAttenuation: 0xc7d2fe,
    targetCategory: 'Watches',
    image: GENERATED_IMAGES.campaignHorologySteel,
    imagePosition: '50% 50%',
  },
];

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean;
  const num = Number.parseInt(full, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function rgbToNumber(r: number, g: number, b: number): number {
  return (
    ((Math.max(0, Math.min(255, Math.round(r))) & 255) << 16) |
    ((Math.max(0, Math.min(255, Math.round(g))) & 255) << 8) |
    (Math.max(0, Math.min(255, Math.round(b))) & 255)
  );
}

function liftToLuminousAccent(hex: string): string {
  const [r, g, b] = hexToRgb(hex);
  const luma = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
  if (luma >= 0.42) return hex;
  const boost = luma < 0.15 ? 0.52 : 0.34;
  const lr = Math.round(r + (235 - r) * boost);
  const lg = Math.round(g + (238 - g) * boost);
  const lb = Math.round(b + (245 - b) * boost);
  return `#${lr.toString(16).padStart(2, '0')}${lg.toString(16).padStart(2, '0')}${lb.toString(16).padStart(2, '0')}`;
}

const CATEGORY_STUDIO_ACCENT: Record<
  ProductCategory,
  { accent: string; secondary: string; key: number }
> = {
  'Jackets & Coats': { accent: '#38BDF8', secondary: '#94A3B8', key: 0xf4f8ff },
  'Hoodies & Sweatshirts': {
    accent: '#8FA86F',
    secondary: '#C5AA82',
    key: 0xf7f4eb,
  },
  'Sweaters & Knitwear': {
    accent: '#C5AA82',
    secondary: '#E2D9C8',
    key: 0xfbf6ec,
  },
  'Jeans, Trousers & Thermals': {
    accent: '#60A5FA',
    secondary: '#94A3B8',
    key: 0xeef6ff,
  },
  'Shoes & Winter Boots': {
    accent: '#F59E0B',
    secondary: '#FB923C',
    key: 0xffecd6,
  },
  Watches: { accent: '#818CF8', secondary: '#2DD4BF', key: 0xeef2ff },
  'Mufflers, Beanies & Gloves': {
    accent: '#FB7185',
    secondary: '#C5AA82',
    key: 0xfff1f2,
  },
  'Bags, Belts & Winter Care': {
    accent: '#D97706',
    secondary: '#A8A29E',
    key: 0xfef3c7,
  },
};

export function getProductThemeSpec(
  product: Product,
  selectedColour?: ProductColourName,
): OraThemeSpec {
  const colourName =
    selectedColour ?? product.colours[0]?.name ?? 'Jet Black';
  const rawHex = COLOUR_HEX_MAP[colourName] ?? '#38BDF8';
  const catStyle =
    CATEGORY_STUDIO_ACCENT[product.category] ??
    CATEGORY_STUDIO_ACCENT['Jackets & Coats'];

  const [sr, sg, sb] = hexToRgb(rawHex);
  const swatchLuma = (0.2126 * sr + 0.7152 * sg + 0.0722 * sb) / 255;

  // For ultra-dark shades (Jet Black / Charcoal), blend swatch warmth with category's crisp rim highlight
  const isNearNeutralDark =
    swatchLuma < 0.16 &&
    Math.max(sr, sg, sb) - Math.min(sr, sg, sb) < 16;

  const luminousSwatch = liftToLuminousAccent(rawHex);
  const accentHex = isNearNeutralDark ? catStyle.accent : luminousSwatch;
  const secondaryHex = isNearNeutralDark
    ? catStyle.secondary
    : catStyle.accent;

  const [ar, ag, ab] = hexToRgb(accentHex);
  const [secR, secG, secB] = hexToRgb(secondaryHex);

  const rimNum = rgbToNumber(ar, ag, ab);
  const accentNum = rgbToNumber(secR, secG, secB);
  const coreNum = rgbToNumber(
    Math.max(12, sr * 0.42),
    Math.max(12, sg * 0.42),
    Math.max(16, sb * 0.42),
  );
  const attenNum = rgbToNumber(
    Math.min(255, ar * 0.65 + 90),
    Math.min(255, ag * 0.65 + 90),
    Math.min(255, ab * 0.65 + 90),
  );

  return {
    id: `${product.id}-${colourName}`,
    label: `${product.name} · ${colourName}`,
    accentHex,
    secondaryHex,
    glowRgba: `rgba(${ar}, ${ag}, ${ab}, 0.24)`,
    secondaryGlowRgba: `rgba(${secR}, ${secG}, ${secB}, 0.12)`,
    threeKeyHex: catStyle.key,
    threeRimHex: rimNum,
    threeAccentHex: accentNum,
    threeCoreHex: coreNum,
    threeGlassAttenuation: attenNum,
  };
}
