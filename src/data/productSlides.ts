import {
  GENERATED_IMAGES,
  Product,
  ProductCategory,
  ProductColourName,
  ProductDepartment,
} from './catalogTypes';

export interface TechCalloutSpec {
  headline: string;
  subline: string;
  metrics: { label: string; value: string }[];
}

export interface SizeChartColumnSpec {
  headers: string[];
  rows: string[][];
  unitNote: string;
}

export interface ProductGallerySlideData {
  id: 'hero' | 'tech' | 'lifestyle' | 'sizechart' | 'lookbook';
  shortLabel: string;
  title: string;
  src: string;
  position: string;
  zoom?: number;
  allowColorTint: boolean;
  allowHoverZoom: boolean;
}

export interface ProductFiveSlideBundle {
  slides: ProductGallerySlideData[];
  techSpec: TechCalloutSpec;
  sizeChart: SizeChartColumnSpec;
  lifestyleBadge: string;
  lifestyleCaption: string;
  lookbookHeadline: string;
  lookbookSubline: string;
  lookbookNote: string;
}

function getTechSpec(product: Product): TechCalloutSpec {
  const cat = product.category;
  const sub = product.subcategory.toLowerCase();

  switch (cat) {
    case 'Jackets & Coats': {
      const isLeather =
        product.material === 'Leather' ||
        product.material === 'Faux Leather' ||
        sub.includes('leather') ||
        sub.includes('aviator');
      const isWool =
        product.material === 'Wool' ||
        sub.includes('wool') ||
        sub.includes('trench') ||
        sub.includes('coat');
      if (isLeather) {
        return {
          headline: 'FULL-GRAIN WIND BARRIER // THERMAL QUILTED CORE',
          subline: `${product.material} Construction · ${product.specTag}`,
          metrics: [
            { label: 'Hide Grade', value: 'Full-Grain' },
            { label: 'Thermal Rating', value: '-4°C Lock' },
            { label: 'Hardware', value: 'Brushed Steel' },
          ],
        };
      }
      if (isWool) {
        return {
          headline: 'DOUBLE-FACED VIRGIN WOOL // ARCHITECTURAL DRAPE',
          subline: `${product.material} Blend · ${product.specTag}`,
          metrics: [
            { label: 'Fabric Weight', value: '620+ GSM' },
            { label: 'Wind Shield', value: 'Storm Lapel' },
            { label: 'Lining', value: 'Breathable Satin' },
          ],
        };
      }
      return {
        headline: 'WINDPROOF SHELL // -5°C THERMAL LOCK // WATER-REPELLENT',
        subline: `${product.material} Shell · ${product.specTag}`,
        metrics: [
          { label: 'Thermal Lock', value: '-5°C to -15°C' },
          { label: 'Shell Finish', value: 'Water-Repellent' },
          { label: 'Draft Guard', value: 'Storm Cuffs' },
        ],
      };
    }

    case 'Hoodies & Sweatshirts':
      return {
        headline: '480 GSM HEAVYWEIGHT FLEECE // BRUSHED THERMAL CORE',
        subline: `${product.material} Knit · ${product.specTag}`,
        metrics: [
          { label: 'Fleece Density', value: '480 GSM' },
          { label: 'Interior', value: 'Cloud Brushed' },
          { label: 'Shape Hold', value: 'Pre-Shrunk Rib' },
        ],
      };

    case 'Sweaters & Knitwear':
      return {
        headline: 'MERINO & CASHMERE BLEND // BREATHABLE WARMTH',
        subline: `${product.material} Weave · ${product.specTag}`,
        metrics: [
          { label: 'Yarn Loft', value: 'Fine-Gauge' },
          { label: 'Thermal Flow', value: 'Zero-Bulk Heat' },
          { label: 'Collar Spec', value: 'Anti-Sag Rib' },
        ],
      };

    case 'Jeans, Trousers & Thermals':
      return {
        headline: 'BRUSHED THERMAL BACKING // ARTICULATED COMFORT FIT',
        subline: `${product.material} Structure · ${product.specTag}`,
        metrics: [
          { label: 'Inner Face', value: 'Heat-Retaining' },
          { label: 'Mobility', value: '2-Way Stretch' },
          { label: 'Seams', value: 'Flatlock Guard' },
        ],
      };

    case 'Shoes & Winter Boots':
      return {
        headline: 'ANTI-SLIP LUG SOLE // FAUX-FUR LINING // WEATHER SEAL',
        subline: `${product.material} Upper · ${product.specTag}`,
        metrics: [
          { label: 'Outsole', value: 'Deep Grip Lug' },
          { label: 'Insulation', value: 'Plush Thermal' },
          { label: 'Protection', value: 'Waterproof Trim' },
        ],
      };

    case 'Watches':
      return {
        headline: 'SAPPHIRE GLASS // 5ATM WATER RESISTANT // SWISS QUARTZ',
        subline: `${product.material} Case · ${product.specTag}`,
        metrics: [
          { label: 'Movement', value: 'Swiss Quartz' },
          { label: 'Crystal', value: 'Anti-Scratch' },
          { label: 'Water Rating', value: '5–10 ATM' },
        ],
      };

    case 'Mufflers, Beanies & Gloves':
      return {
        headline: 'ULTRA-FINE CASHMERE // WIND-LOCK WEAVE // FEATHERLIGHT',
        subline: `${product.material} Craft · ${product.specTag}`,
        metrics: [
          { label: 'Fiber Grade', value: 'Extra-Fine' },
          { label: 'Skin Touch', value: 'Zero-Itch Soft' },
          { label: 'Warmth Seal', value: 'Draft Barrier' },
        ],
      };

    case 'Bags, Belts & Winter Care':
    default:
      return {
        headline: 'FULL-GRAIN CRAFT // WEATHERPROOF FINISH // ARCHIVE SPEC',
        subline: `${product.material} Edition · ${product.specTag}`,
        metrics: [
          { label: 'Edition', value: 'Winter Atelier' },
          { label: 'Hardware', value: 'Solid Metal' },
          { label: 'Finish', value: 'Protective Seal' },
        ],
      };
  }
}

function getSizeChart(product: Product): SizeChartColumnSpec {
  const dept: ProductDepartment = product.departments[0] ?? 'Men';
  const cat: ProductCategory = product.category;

  if (cat === 'Watches') {
    const isKids = dept === 'Kids';
    const isWomen = dept === 'Women';
    return {
      headers: ['Spec', 'Measurement', 'Wrist Fit'],
      rows: isKids
        ? [
            ['Dial Case', '32 mm', 'Ages 4 – 12Y'],
            ['Thickness', '9.2 mm', 'Shock Guard'],
            ['Strap Width', '16 mm', '130 – 175 mm'],
            ['Crystal', 'Hardlex Resin', '5 ATM Seal'],
          ]
        : isWomen
          ? [
              ['Dial Case', '30 mm', 'Slim Profile'],
              ['Thickness', '6.8 mm', 'Sleeve-Friendly'],
              ['Strap Width', '14 mm', '140 – 188 mm'],
              ['Clasp', 'Quick-Release', 'Micro Adjust'],
            ]
          : [
              ['Dial Case', '40 mm', 'Architectural'],
              ['Thickness', '9.5 mm', 'Under-Cuff Fit'],
              ['Strap Width', '20 mm', '155 – 212 mm'],
              ['Crystal', 'Sapphire Glass', '5–10 ATM'],
            ],
      unitNote: 'Case dimensions in millimeters (mm)',
    };
  }

  if (cat === 'Shoes & Winter Boots') {
    if (dept === 'Kids') {
      return {
        headers: ['UK Size', 'EU', 'Foot (cm)'],
        rows: [
          ['UK 1', 'EU 33', '20.5 cm'],
          ['UK 2', 'EU 34', '21.4 cm'],
          ['UK 3', 'EU 35.5', '22.2 cm'],
          ['UK 4', 'EU 37', '23.1 cm'],
          ['UK 5', 'EU 38', '24.0 cm'],
        ],
        unitNote: 'Thermal shearling-lined footbed allowance included',
      };
    }
    if (dept === 'Women') {
      return {
        headers: ['UK Size', 'EU', 'Foot (cm)'],
        rows: [
          ['UK 3', 'EU 36', '22.5 cm'],
          ['UK 4', 'EU 37', '23.3 cm'],
          ['UK 5', 'EU 38', '24.2 cm'],
          ['UK 6', 'EU 39.5', '25.0 cm'],
          ['UK 7', 'EU 41', '25.8 cm'],
        ],
        unitNote: 'Sized for medium-weight winter wool socks',
      };
    }
    return {
      headers: ['UK Size', 'EU', 'Foot (cm)'],
      rows: [
        ['UK 7', 'EU 41', '25.8 cm'],
        ['UK 8', 'EU 42', '26.6 cm'],
        ['UK 9', 'EU 43', '27.5 cm'],
        ['UK 10', 'EU 44', '28.3 cm'],
        ['UK 11', 'EU 45', '29.2 cm'],
      ],
      unitNote: 'Goodyear & lug-sole sizing true to UK standard',
    };
  }

  if (cat === 'Mufflers, Beanies & Gloves' || cat === 'Bags, Belts & Winter Care') {
    const isScarf =
      cat === 'Mufflers, Beanies & Gloves' &&
      (product.name.toLowerCase().includes('muffler') ||
        product.name.toLowerCase().includes('scarf') ||
        product.name.toLowerCase().includes('pashmina') ||
        product.name.toLowerCase().includes('shawl'));
    const isBag =
      cat === 'Bags, Belts & Winter Care' &&
      (product.name.toLowerCase().includes('bag') ||
        product.name.toLowerCase().includes('weekender') ||
        product.name.toLowerCase().includes('tote') ||
        product.name.toLowerCase().includes('backpack') ||
        product.name.toLowerCase().includes('pouch'));
    const isFragrance =
      product.name.toLowerCase().includes('edp') ||
      product.name.toLowerCase().includes('balm');

    if (isFragrance) {
      return {
        headers: ['Format', 'Net Vol.', 'Longevity'],
        rows: [
          ['Flacon', product.name.includes('Balm') ? '45 g Tin' : '100 ml / 3.4 oz', '8–10 Hours'],
          ['Atomizer', product.name.includes('Balm') ? 'Pocket Barrier' : 'Fine Mist', 'Cold-Weather Sillage'],
          ['Travel Ready', 'Cabin Approved', '36 Months Shelf'],
        ],
        unitNote: 'Dermatologically tested & winter formulation',
      };
    }
    if (isBag) {
      return {
        headers: ['Dimension', 'Measurement', 'Capacity'],
        rows:
          dept === 'Kids'
            ? [
                ['Height × Width', '34 × 25 cm', '14 Liters'],
                ['Depth', '13 cm', 'Insulated Pocket'],
                ['Strap Range', '38 – 68 cm', 'Padded Ergonomic'],
              ]
            : [
                ['Height × Width', '32 × 48 cm', '32 Liters'],
                ['Depth', '22 cm', '16" Laptop Sleeve'],
                ['Strap Drop', '24 – 56 cm', 'Cabin Approved'],
              ],
        unitNote: 'Measured externally in centimeters (cm)',
      };
    }
    if (isScarf) {
      return {
        headers: ['Dimension', 'Inches', 'Centimeters'],
        rows: [
          ['Total Length', '75 in', '190 cm'],
          ['Width', '14 – 24 in', '35 – 60 cm'],
          ['Fringe Drop', '3.1 in', '8 cm Hand-Twisted'],
        ],
        unitNote: 'One Size tailored winter wrap dimensions',
      };
    }
    return {
      headers: ['Size', 'Circumference / Waist', 'Fit Coverage'],
      rows: [
        ['S / M', '54 – 57 cm / 30–32"', 'Contoured'],
        ['L / XL', '58 – 61 cm / 34–38"', 'Relaxed'],
        ['One Size', 'Adaptive Rib / Multi-Hole', 'Universal Winter'],
      ],
      unitNote: 'Measured in centimeters & inches',
    };
  }

  if (dept === 'Kids') {
    return {
      headers: ['Age', 'Height', 'Chest', 'Length', 'Sleeve'],
      rows: [
        ['2-3Y', '95 cm', '21" / 54cm', '16" / 41cm', '34 cm'],
        ['4-5Y', '108 cm', '23" / 58cm', '18" / 45cm', '38 cm'],
        ['6-7Y', '120 cm', '25" / 63cm', '20" / 50cm', '43 cm'],
        ['8-9Y', '132 cm', '27" / 68cm', '22" / 55cm', '48 cm'],
        ['10-12Y', '146 cm', '29" / 75cm', '24" / 61cm', '54 cm'],
      ],
      unitNote: 'Garment measurements in inches & centimeters',
    };
  }

  if (dept === 'Women') {
    return {
      headers: ['Size', 'Chest', 'Length', 'Shoulder', 'Sleeve'],
      rows: [
        ['XS', '36" / 91cm', '25.5" / 65cm', '16.5" / 42cm', '23.0" / 58cm'],
        ['S', '38" / 97cm', '26.5" / 67cm', '17.2" / 44cm', '23.6" / 60cm'],
        ['M', '40" / 102cm', '27.5" / 70cm', '18.0" / 46cm', '24.2" / 61cm'],
        ['L', '42.5" / 108cm', '28.5" / 72cm', '18.8" / 48cm', '24.8" / 63cm'],
        ['XL', '45" / 114cm', '29.5" / 75cm', '19.5" / 50cm', '25.2" / 64cm'],
      ],
      unitNote: 'Garment flat measurements (Chest doubled) in inches & cm',
    };
  }

  return {
    headers: ['Size', 'Chest', 'Length', 'Shoulder', 'Sleeve'],
    rows: [
      ['S', '40" / 102cm', '26.8" / 68cm', '18.0" / 46cm', '24.5" / 62cm'],
      ['M', '42" / 107cm', '27.6" / 70cm', '18.8" / 48cm', '25.2" / 64cm'],
      ['L', '44" / 112cm', '28.4" / 72cm', '19.5" / 50cm', '25.8" / 65cm'],
      ['XL', '46.5" / 118cm', '29.2" / 74cm', '20.4" / 52cm', '26.4" / 67cm'],
      ['XXL', '49" / 124cm', '30.0" / 76cm', '21.2" / 54cm', '27.0" / 69cm'],
    ],
    unitNote: 'Garment flat measurements in inches & cm',
  };
}

function getLifestyleMedia(product: Product): {
  src: string;
  position: string;
  badge: string;
  caption: string;
} {
  const dept = product.departments[0] ?? 'Men';
  const cat = product.category;

  if (cat === 'Shoes & Winter Boots') {
    return {
      src:
        dept === 'Kids'
          ? GENERATED_IMAGES.kidsWinterCollection
          : GENERATED_IMAGES.luxuryFootwear,
      position: '50% 45%',
      badge: 'WINTER FIELD TESTED',
      caption: 'Engineered for icy pavement, wet snow & cold-weather grip',
    };
  }

  if (cat === 'Watches') {
    return {
      src: GENERATED_IMAGES.luxuryWatches,
      position: '50% 50%',
      badge: 'WINTER FIELD TESTED',
      caption: 'Tested for frost-proof seals & effortless sleeve clearance',
    };
  }

  if (cat === 'Mufflers, Beanies & Gloves') {
    return {
      src:
        dept === 'Kids'
          ? GENERATED_IMAGES.kidsWinterCollection
          : GENERATED_IMAGES.cashmereAccessories,
      position: '50% 40%',
      badge: 'WINTER FIELD TESTED',
      caption: 'Outdoor thermal retention verified in brisk mountain wind',
    };
  }

  if (dept === 'Kids') {
    return {
      src: GENERATED_IMAGES.kidsWinterCollection,
      position: '50% 24%',
      badge: 'WINTER FIELD TESTED',
      caption: 'Playground & snow-day mobility verified for ages 2Y–12Y',
    };
  }

  if (dept === 'Women') {
    return {
      src:
        cat === 'Jackets & Coats' || cat === 'Sweaters & Knitwear'
          ? GENERATED_IMAGES.womenWinterCoat
          : GENERATED_IMAGES.winterLookbook,
      position: '50% 22%',
      badge: 'WINTER FIELD TESTED',
      caption: 'Street-styled for layered city winters & wind-chill comfort',
    };
  }

  if (product.material === 'Leather' || product.subcategory.includes('Leather')) {
    return {
      src: GENERATED_IMAGES.lookbookLeather,
      position: '50% 20%',
      badge: 'WINTER FIELD TESTED',
      caption: 'Styled in cold urban conditions with layered wool trousers',
    };
  }

  return {
    src:
      cat === 'Hoodies & Sweatshirts'
        ? GENERATED_IMAGES.essentialHoodie
        : GENERATED_IMAGES.menShearlingParka,
    position: '30% 22%',
    badge: 'WINTER FIELD TESTED',
    caption: 'Styled outdoors in sub-zero alpine conditions',
  };
}

function getLookbookMedia(product: Product): {
  src: string;
  position: string;
  headline: string;
  subline: string;
  note: string;
} {
  const dept = product.departments[0] ?? 'Men';

  if (dept === 'Women') {
    return {
      src: GENERATED_IMAGES.womenWinterCoat,
      position: '50% 20%',
      headline: 'MAKE THE BOLD MOVE.',
      subline: 'ANSHE WINTER EDIT // ARCHITECTURAL SILHOUETTE',
      note: `Pair with warm wool trousers and brushed winter boots for monochrome depth.`,
    };
  }

  if (dept === 'Kids') {
    return {
      src: GENERATED_IMAGES.kidsWinterCollection,
      position: '50% 20%',
      headline: 'BUILT FOR FROSTY PLAY.',
      subline: 'ANSHE JUNIOR EDIT // THERMAL MOBILITY',
      note: `Designed to layer smoothly over waffle thermals and fleece joggers.`,
    };
  }

  return {
    src:
      product.material === 'Leather'
        ? GENERATED_IMAGES.lookbookLeather
        : GENERATED_IMAGES.heroBlackEditorial,
    position: '50% 22%',
    headline: 'MAKE THE BOLD MOVE.',
    subline: 'ANSHE WINTER EDIT // ARCHITECTURAL SILHOUETTE',
    note: `Layer cleanly with 480 GSM fleece, selvedge winter denim, and full-grain boots.`,
  };
}

export function buildProductFiveSlides(
  product: Product,
  selectedColour: ProductColourName,
): ProductFiveSlideBundle {
  const colourOverride = product.colourImages?.[selectedColour];
  const heroSrc = colourOverride?.src ?? product.primaryImage;
  const heroPos = colourOverride?.position ?? product.primaryImagePosition ?? '50% 50%';
  const heroZoom = colourOverride?.zoom ?? product.primaryImageZoom ?? 1;

  const techSpec = getTechSpec(product);
  const sizeChart = getSizeChart(product);
  const lifestyle = getLifestyleMedia(product);
  const lookbook = getLookbookMedia(product);

  const slides: ProductGallerySlideData[] = [
    {
      id: 'hero',
      shortLabel: 'Studio',
      title: 'Studio Hero Front View',
      src: heroSrc,
      position: heroPos,
      zoom: heroZoom,
      allowColorTint: true,
      allowHoverZoom: true,
    },
    {
      id: 'tech',
      shortLabel: 'Fabric Spec',
      title: 'Fabric & Warmth Technology',
      src: heroSrc,
      position: '50% 42%',
      zoom: 1.65,
      allowColorTint: true,
      allowHoverZoom: true,
    },
    {
      id: 'lifestyle',
      shortLabel: 'Field Shot',
      title: 'Outdoor Street-Style Editorial',
      src: lifestyle.src,
      position: lifestyle.position,
      zoom: 1,
      allowColorTint: false,
      allowHoverZoom: true,
    },
    {
      id: 'sizechart',
      shortLabel: 'Size Chart',
      title: 'Visual Size Chart & Fit Guide',
      src: heroSrc,
      position: '50% 50%',
      zoom: 1.15,
      allowColorTint: true,
      allowHoverZoom: false,
    },
    {
      id: 'lookbook',
      shortLabel: 'Lookbook',
      title: 'Editorial Lookbook Poster',
      src: lookbook.src,
      position: lookbook.position,
      zoom: 1,
      allowColorTint: false,
      allowHoverZoom: false,
    },
  ];

  return {
    slides,
    techSpec,
    sizeChart,
    lifestyleBadge: lifestyle.badge,
    lifestyleCaption: lifestyle.caption,
    lookbookHeadline: lookbook.headline,
    lookbookSubline: lookbook.subline,
    lookbookNote: `${lookbook.note} Shown in ${selectedColour}.`,
  };
}
