import {
  makeProduct,
  Product,
  ProductBadge,
  ProductCategory,
  ProductColourName,
  ProductDepartment,
  ProductFit,
  ProductMaterial,
  ProductSize,
} from './catalogTypes';

function createRng(seed: number) {
  let a = seed >>> 0;
  return function next(): number {
    let t = (a += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

interface SubcategoryBlueprint {
  subcategory: string;
  nouns: string[];
  specTags: string[];
  images: string[];
  priceRange: [number, number];
  sizes: ProductSize[];
  sizeRequired: boolean;
  material: ProductMaterial;
  secondaryMaterial?: ProductMaterial;
  fits: ProductFit[];
  colourPools: ProductColourName[][];
  careDetails: string[];
  descriptionTemplate: (name: string, spec: string, mat: string) => string;
}

const SERIES_PREFIXES = [
  'Alpine',
  'Nordic',
  'Boreal',
  'Zermatt',
  'Bergen',
  'Oslo',
  'Cortina',
  'Aspen',
  'Chamonix',
  'Engadin',
  'Valais',
  'Verbier',
  'Sovereign',
  'Atelier',
  'Heritage',
  'Solstice',
  'Glacier',
  'Monolith',
  'Crest',
  'Summit',
  'Vanguard',
  'Tromsø',
  'Arosa',
  'St. Moritz',
  'Gstaad',
  'Kitzbuhel',
  'Meribel',
  'Andermatt',
  'Saas-Fee',
  'Hemsedal',
  'Abisko',
  'Rovaniemi',
  'Niseko',
  'Bormio',
  'Courmayeur',
  'Vail',
];

const EDITION_SUFFIXES = [
  'Edition',
  'Pro',
  'Reserve',
  'Series',
  'Archive',
  'Classic',
  'Thermal',
  'Luxe',
  'II',
  'Select',
];

const CATEGORY_TARGETS: Record<ProductCategory, number> = {
  'Jackets & Coats': 42,
  'Hoodies & Sweatshirts': 32,
  'Sweaters & Knitwear': 32,
  'Jeans, Trousers & Thermals': 32,
  'Shoes & Winter Boots': 30,
  Watches: 24,
  'Mufflers, Beanies & Gloves': 28,
  'Bags, Belts & Winter Care': 20,
};

const CORE_CATEGORIES_ORDER: ProductCategory[] = [
  'Jackets & Coats',
  'Hoodies & Sweatshirts',
  'Sweaters & Knitwear',
  'Jeans, Trousers & Thermals',
  'Shoes & Winter Boots',
  'Watches',
  'Mufflers, Beanies & Gloves',
  'Bags, Belts & Winter Care',
];

const DEPARTMENT_BLUEPRINTS: Record<
  ProductDepartment,
  Record<ProductCategory, SubcategoryBlueprint[]>
> = {
  Men: {
    'Jackets & Coats': [
      {
        subcategory: 'Boxy Puffer Jacket',
        nouns: ['Boxy Down Puffer Jacket', 'Baffle Ripstop Puffer', 'Matte Expedition Puffer'],
        specTags: ['700-Fill Down · Windproof Matte Nylon', '800-Fill Goose Down · Storm Collar'],
        images: ['/src/assets/images/catalog/men_01_arctic_puffer.jpg'],
        priceRange: [5499, 14999],
        sizes: ['S', 'M', 'L', 'XL', 'XXL'],
        sizeRequired: true,
        material: 'Nylon',
        secondaryMaterial: 'Polyester',
        fits: ['Relaxed', 'Oversized'],
        colourPools: [
          ['Olive', 'Jet Black', 'Charcoal', 'Deep Navy'],
          ['Forest Olive', 'Washed Black', 'Khaki Stone', 'Midnight Navy'],
        ],
        careDetails: ['Cold gentle wash with down-safe detergent', 'Tumble dry low with dryer balls'],
        descriptionTemplate: (n, s, m) =>
          `${n} engineered with ${s} and weather-sealed ${m.toLowerCase()} baffles for sub-zero warmth.`,
      },
      {
        subcategory: 'Quilted Hooded Parka',
        nouns: ['Quilted Hooded Parka', 'Arctic Storm Parka Coat', 'Insulated Longline Parka'],
        specTags: ['Seam-Sealed Shell · Faux-Fur Storm Hood', 'Thermal Lock -10°C · Two-Way Zip'],
        images: ['/src/assets/images/catalog/style_out_olive_hooded_parka.jpg'],
        priceRange: [6999, 16999],
        sizes: ['S', 'M', 'L', 'XL', 'XXL'],
        sizeRequired: true,
        material: 'Polyester',
        secondaryMaterial: 'Nylon',
        fits: ['Regular', 'Relaxed'],
        colourPools: [
          ['Forest Olive', 'Jet Black', 'Midnight Navy', 'Espresso Brown'],
          ['Olive', 'Charcoal', 'Khaki Stone', 'Deep Navy'],
        ],
        careDetails: ['Detach hood trim before cold wash', 'Hang dry naturally'],
        descriptionTemplate: (n, s) =>
          `${n} constructed with ${s}, articulated storm placket, and deep fleece hand-warmer pockets.`,
      },
      {
        subcategory: 'Double-Breasted Trench Coat',
        nouns: ['Double-Breasted Wool Trench', 'Belted Architectural Trench Coat', 'Storm-Flap Overcoat'],
        specTags: ['620 GSM Virgin Wool · Storm Belt', 'Cashmere-Wool Blend · Horn Buttons'],
        images: [
          '/src/assets/images/catalog/style_out_navy_double_trench.jpg',
          '/src/assets/images/catalog/men_03_wool_trench.jpg',
        ],
        priceRange: [7499, 17999],
        sizes: ['S', 'M', 'L', 'XL', 'XXL'],
        sizeRequired: true,
        material: 'Wool',
        secondaryMaterial: 'Cashmere',
        fits: ['Tailored', 'Regular'],
        colourPools: [
          ['Midnight Navy', 'Camel', 'Charcoal', 'Jet Black'],
          ['Camel', 'Olive', 'Espresso Brown', 'Deep Navy'],
        ],
        careDetails: ['Professional dry clean only', 'Steam lightly through cotton cloth'],
        descriptionTemplate: (n, s) =>
          `${n} tailored with ${s}, structured raglan shoulder line, and clean winter drape over knitwear.`,
      },
      {
        subcategory: 'Leather Biker Jacket',
        nouns: ['Asymmetric Leather Biker', 'Matte Moto Biker Jacket', 'Full-Grain Cafe Racer'],
        specTags: ['Full-Grain Cowhide · Brushed Steel Zips', 'Quilted Satin Thermal Lining'],
        images: [
          '/src/assets/images/catalog/men_02_leather_biker.jpg',
          '/src/assets/images/catalog/style_out_charcoal_moto_biker.jpg',
        ],
        priceRange: [8999, 18999],
        sizes: ['S', 'M', 'L', 'XL', 'XXL'],
        sizeRequired: true,
        material: 'Leather',
        secondaryMaterial: 'Polyester',
        fits: ['Regular', 'Tailored'],
        colourPools: [
          ['Full-Grain Black', 'Charcoal', 'Espresso Brown', 'Dark Chocolate'],
          ['Jet Black', 'Washed Charcoal', 'Dark Chocolate', 'Olive'],
        ],
        careDetails: ['Specialist leather care only', 'Condition seasonally with neutral balm'],
        descriptionTemplate: (n, s) =>
          `${n} cut from supple hide featuring ${s}, gusseted zip cuffs, and insulated lining.`,
      },
      {
        subcategory: 'Shearling Aviator Jacket',
        nouns: ['Shearling Flight Aviator', 'Distressed Hide Aviator Jacket', 'Borg-Collar Bomber Coat'],
        specTags: ['Vegetable-Tanned Leather · Shearling Collar', 'Heavy-Gauge Brass Buckles'],
        images: ['/src/assets/images/catalog/style_out_espresso_aviator.jpg'],
        priceRange: [9499, 18999],
        sizes: ['S', 'M', 'L', 'XL', 'XXL'],
        sizeRequired: true,
        material: 'Leather',
        secondaryMaterial: 'Fleece',
        fits: ['Relaxed', 'Regular'],
        colourPools: [
          ['Espresso Brown', 'Dark Chocolate', 'Full-Grain Black', 'Chestnut Tan'],
        ],
        careDetails: ['Specialist leather dry clean', 'Brush shearling trim lightly'],
        descriptionTemplate: (n, s) =>
          `${n} built with ${s}, buckled throat latch, and plush winter shearling trim.`,
      },
      {
        subcategory: 'Wool-Sleeve Varsity Jacket',
        nouns: ['Melton Wool Varsity Jacket', 'Collegiate Heritage Bomber', 'Rib-Trimmed Club Jacket'],
        specTags: ['Melton Wool Body · Full-Grain Sleeves', 'Quilted Thermal Lining · Snap Placket'],
        images: [
          '/src/assets/images/catalog/men_04_varsity_jacket.jpg',
          '/src/assets/images/catalog/style_out_camel_varsity_bomber.jpg',
        ],
        priceRange: [5499, 11999],
        sizes: ['S', 'M', 'L', 'XL', 'XXL'],
        sizeRequired: true,
        material: 'Wool',
        secondaryMaterial: 'Leather',
        fits: ['Relaxed', 'Regular'],
        colourPools: [
          ['Forest Green', 'Camel', 'Midnight Navy', 'Jet Black'],
          ['Camel Tan', 'Burgundy Wine', 'Deep Navy', 'Charcoal'],
        ],
        careDetails: ['Dry clean wool body', 'Store on contoured wooden hanger'],
        descriptionTemplate: (n, s) =>
          `${n} pairing ${s} with heavyweight striped rib trims and warm winter fill.`,
      },
      {
        subcategory: 'Corduroy Trucker Shacket',
        nouns: ['Shearling Corduroy Trucker', '8-Wale Corduroy Winter Shacket', 'Fleece-Lined Field Overshirt'],
        specTags: ['8-Wale Heavy Corduroy · Borg Fleece Lining', 'Antique Metal Snap Buttons'],
        images: [
          '/src/assets/images/catalog/men_05_sherpa_trucker.jpg',
          '/src/assets/images/catalog/style_out_tan_corduroy_trucker.jpg',
        ],
        priceRange: [4499, 8999],
        sizes: ['S', 'M', 'L', 'XL', 'XXL'],
        sizeRequired: true,
        material: 'Cotton',
        secondaryMaterial: 'Fleece',
        fits: ['Regular', 'Relaxed'],
        colourPools: [
          ['Espresso Brown', 'Chestnut Tan', 'Olive', 'Khaki Stone'],
          ['Camel Tan', 'Forest Olive', 'Charcoal', 'Washed Black'],
        ],
        careDetails: ['Machine wash cold gentle buttoned up', 'Line dry naturally'],
        descriptionTemplate: (n, s) =>
          `${n} cut from tactile corduroy with ${s} and twin chest flap pockets.`,
      },
      {
        subcategory: 'Fleece Windbreaker',
        nouns: ['Technical Fleece Windbreaker', 'High-Collar Utility Shell', 'Thermal Field Blouson'],
        specTags: ['Wind-Block Ripstop · Brushed Fleece Interior', 'Utility Sleeve Pocket'],
        images: ['/src/assets/images/catalog/style_out_tan_fleece_windbreaker.jpg'],
        priceRange: [3999, 8499],
        sizes: ['S', 'M', 'L', 'XL', 'XXL'],
        sizeRequired: true,
        material: 'Fleece',
        secondaryMaterial: 'Nylon',
        fits: ['Relaxed', 'Regular'],
        colourPools: [
          ['Khaki Stone', 'Olive', 'Charcoal', 'Deep Navy'],
        ],
        careDetails: ['Cold gentle machine wash', 'Air dry flat'],
        descriptionTemplate: (n, s) =>
          `${n} combining ${s} with storm zip cuffs for brisk windy commutes.`,
      },
      {
        subcategory: 'Quilted Gilet Vest',
        nouns: ['Insulated Quilted Gilet Vest', 'Matte Down Core Vest', 'Stand-Collar Layering Gilet'],
        specTags: ['650-Fill Thermal Baffles · Water-Repellent Matte Shell'],
        images: ['/src/assets/images/catalog/style_out_olive_gilet_vest.jpg'],
        priceRange: [2999, 6499],
        sizes: ['S', 'M', 'L', 'XL', 'XXL'],
        sizeRequired: true,
        material: 'Nylon',
        secondaryMaterial: 'Polyester',
        fits: ['Regular', 'Relaxed'],
        colourPools: [
          ['Olive', 'Jet Black', 'Charcoal', 'Midnight Navy'],
        ],
        careDetails: ['Cold wash delicate cycle', 'Tumble dry low with dryer balls'],
        descriptionTemplate: (n, s) =>
          `${n} built as a core-warming midlayer featuring ${s} over hoodies or flannel shackets.`,
      },
    ],
    'Hoodies & Sweatshirts': [
      {
        subcategory: 'Oversized Drop-Shoulder Hoodie',
        nouns: ['480 GSM Drop-Shoulder Hoodie', 'Heavyweight Atelier Hoodie', 'Double-Hood Fleece Pullover'],
        specTags: ['480 GSM Organic Fleece · Double-Layer Hood'],
        images: ['/src/assets/images/catalog/men_06_heavy_hoodie.jpg'],
        priceRange: [2399, 5199],
        sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
        sizeRequired: true,
        material: 'Cotton',
        secondaryMaterial: 'Fleece',
        fits: ['Oversized', 'Relaxed'],
        colourPools: [['Charcoal Grey', 'Jet Black', 'Olive', 'Oatmeal Beige']],
        careDetails: ['Machine wash cold inside out', 'Dry flat'],
        descriptionTemplate: (n, s) =>
          `${n} milled with ${s}, dropped shoulder seam, and heavy ribbed cuffs.`,
      },
      {
        subcategory: 'Full-Zip Fleece Hoodie',
        nouns: ['Full-Zip Heavy Fleece Hoodie', 'Two-Way Zip Thermal Hoodie', 'Brushed Zip Parka Hoodie'],
        specTags: ['460 GSM Brushed Cotton · Two-Way Metal Zipper'],
        images: ['/src/assets/images/catalog/style_knit_olive_fullzip_hoodie.jpg'],
        priceRange: [2499, 5499],
        sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
        sizeRequired: true,
        material: 'Cotton',
        secondaryMaterial: 'Fleece',
        fits: ['Relaxed', 'Regular'],
        colourPools: [['Olive', 'Charcoal Grey', 'Espresso Brown', 'Midnight Navy']],
        careDetails: ['Wash cold with zipper closed', 'Lay flat to dry'],
        descriptionTemplate: (n, s) =>
          `${n} tailored with ${s} and deep split kangaroo pockets for daily layering.`,
      },
      {
        subcategory: 'Quarter-Zip Pullover',
        nouns: ['Quarter-Zip Fleece Pullover', 'Ribbed Mock-Neck Quarter-Zip', 'Polar Collar Half-Zip'],
        specTags: ['Brushed Polar Fleece · Leather Pull Tab', 'Ribbed Stand Collar · Metal Half-Zip'],
        images: [
          '/src/assets/images/catalog/men_07_quarter_zip.jpg',
          '/src/assets/images/catalog/style_knit_charcoal_quarterzip.jpg',
        ],
        priceRange: [2599, 5699],
        sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
        sizeRequired: true,
        material: 'Fleece',
        secondaryMaterial: 'Cotton',
        fits: ['Regular', 'Relaxed'],
        colourPools: [
          ['Oatmeal Beige', 'Charcoal', 'Olive', 'Deep Navy'],
          ['Charcoal Grey', 'Forest Olive', 'Burgundy Wine', 'Cream Ivory'],
        ],
        careDetails: ['Gentle cold wash', 'Dry flat'],
        descriptionTemplate: (n, s) =>
          `${n} engineered with ${s} to seal neckline warmth under wool coats.`,
      },
      {
        subcategory: 'Crewneck Sweatshirt',
        nouns: ['Vintage Gusset Crewneck Sweatshirt', 'Waffle-Knit Winter Sweatshirt', 'Heavy Loopback Crewneck'],
        specTags: ['440 GSM Loopback Terry · V-Stitch Collar', 'Textured Thermal Waffle · Ribbed Hem'],
        images: [
          '/src/assets/images/catalog/style_knit_forest_crewneck.jpg',
          '/src/assets/images/catalog/style_knit_burgundy_waffle_pullover.jpg',
        ],
        priceRange: [1999, 4499],
        sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
        sizeRequired: true,
        material: 'Cotton',
        secondaryMaterial: 'Fleece',
        fits: ['Relaxed', 'Regular'],
        colourPools: [
          ['Forest Green', 'Burgundy Wine', 'Charcoal', 'Oatmeal Beige'],
          ['Burgundy Wine', 'Olive', 'Heather Grey', 'Jet Black'],
        ],
        careDetails: ['Cold wash inside out', 'Air dry'],
        descriptionTemplate: (n, s) =>
          `${n} crafted from ${s} with reinforced collar binding and structured drape.`,
      },
      {
        subcategory: 'Co-ord Fleece Set',
        nouns: ['Heavyweight Fleece Co-ord Set', 'Matched Atelier Hoodie & Jogger Set'],
        specTags: ['460 GSM Brushed Fleece · Coordinated 2-Piece Set'],
        images: ['/src/assets/images/catalog/style_knit_espresso_coord_set.jpg'],
        priceRange: [3999, 6999],
        sizes: ['S', 'M', 'L', 'XL', 'XXL'],
        sizeRequired: true,
        material: 'Fleece',
        secondaryMaterial: 'Cotton',
        fits: ['Relaxed', 'Oversized'],
        colourPools: [['Espresso Brown', 'Charcoal Grey', 'Olive', 'Jet Black']],
        careDetails: ['Wash matching set together cold', 'Dry flat'],
        descriptionTemplate: (n, s) =>
          `${n} cut from ${s} pairing a structured pullover hoodie with tapered thermal joggers.`,
      },
    ],
    'Sweaters & Knitwear': [
      {
        subcategory: 'Cable-Knit Sweater',
        nouns: ['Heritage Cable-Knit Sweater', 'Bouclé Fisherman Crewneck', '5-Gauge Merino Pullover'],
        specTags: ['100% Australian Merino · 5-Gauge Cable', 'Textured Bouclé Wool · Rib Trim'],
        images: [
          '/src/assets/images/catalog/men_08_cable_turtleneck.jpg',
          '/src/assets/images/catalog/style_knit_cream_boucle_crew.jpg',
        ],
        priceRange: [2999, 7499],
        sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
        sizeRequired: true,
        material: 'Merino Wool',
        secondaryMaterial: 'Cashmere',
        fits: ['Regular', 'Relaxed'],
        colourPools: [
          ['Ivory Cream', 'Cream Ivory', 'Camel', 'Deep Navy'],
          ['Soft Cream', 'Olive', 'Charcoal', 'Oatmeal Beige'],
        ],
        careDetails: ['Hand wash cold with wool wash', 'Dry flat on towel'],
        descriptionTemplate: (n, s) =>
          `${n} knitted using ${s} for breathable lofty insulation.`,
      },
      {
        subcategory: 'Ribbed Turtleneck',
        nouns: ['Ribbed Merino Turtleneck', 'Cashmere-Blend Rollneck Sweater'],
        specTags: ['Extra-Fine Merino · Foldover Rib Collar'],
        images: ['/src/assets/images/catalog/style_knit_oatmeal_turtleneck.jpg'],
        priceRange: [2899, 6999],
        sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
        sizeRequired: true,
        material: 'Merino Wool',
        secondaryMaterial: 'Cashmere',
        fits: ['Tailored', 'Regular'],
        colourPools: [['Oatmeal Beige', 'Charcoal', 'Jet Black', 'Olive']],
        careDetails: ['Cool hand wash only', 'Fold for storage'],
        descriptionTemplate: (n, s) =>
          `${n} spun with ${s} for sleek neck coverage beneath trenches and leather jackets.`,
      },
      {
        subcategory: 'Chunky Cardigan',
        nouns: ['Shawl-Collar Cable Cardigan', 'Horn-Button Fisherman Cardigan'],
        specTags: ['Heavyweight Lambswool · Real Horn Buttons'],
        images: ['/src/assets/images/catalog/style_knit_camel_cardigan.jpg'],
        priceRange: [3499, 7999],
        sizes: ['S', 'M', 'L', 'XL', 'XXL'],
        sizeRequired: true,
        material: 'Wool',
        secondaryMaterial: 'Merino Wool',
        fits: ['Relaxed', 'Regular'],
        colourPools: [['Camel', 'Espresso Brown', 'Olive', 'Charcoal']],
        careDetails: ['Hand wash cold', 'Dry flat away from heat'],
        descriptionTemplate: (n, s) =>
          `${n} framed with ${s}, deep patch pockets, and substantial cold-weather loft.`,
      },
      {
        subcategory: 'Fair-Isle Knit',
        nouns: ['Nordic Fair-Isle Merino Crew', 'Alpine Jacquard Wool Sweater'],
        specTags: ['Brushed Nordic Jacquard · Non-Itch Merino'],
        images: ['/src/assets/images/catalog/style_knit_navy_fairisle.jpg'],
        priceRange: [3199, 6899],
        sizes: ['S', 'M', 'L', 'XL', 'XXL'],
        sizeRequired: true,
        material: 'Merino Wool',
        secondaryMaterial: 'Wool',
        fits: ['Regular', 'Relaxed'],
        colourPools: [['Deep Navy', 'Burgundy Wine', 'Forest Green', 'Cream Ivory']],
        careDetails: ['Cold wool cycle or hand wash', 'Dry flat'],
        descriptionTemplate: (n, s) =>
          `${n} patterned in ${s} with traditional alpine yoke geometry.`,
      },
      {
        subcategory: 'Flannel & Corduroy Knit Shackets',
        nouns: ['Brushed Wool-Flannel Shacket', 'Heavy Plaid Winter Overshirt'],
        specTags: ['Double-Brushed Wool Flannel · Horn Buttons'],
        images: ['/src/assets/images/catalog/men_09_flannel_shacket.jpg'],
        priceRange: [2699, 5499],
        sizes: ['S', 'M', 'L', 'XL', 'XXL'],
        sizeRequired: true,
        material: 'Wool',
        secondaryMaterial: 'Cotton',
        fits: ['Relaxed', 'Regular'],
        colourPools: [['Olive', 'Espresso Brown', 'Burgundy Wine', 'Charcoal Grey']],
        careDetails: ['Cold gentle wash or dry clean', 'Hang dry'],
        descriptionTemplate: (n, s) =>
          `${n} woven in ${s} for effortless layering over tees and turtlenecks.`,
      },
    ],
    'Jeans, Trousers & Thermals': [
      {
        subcategory: 'Wide-Leg Wool Trousers',
        nouns: ['Pleated Wide-Leg Wool Trouser', 'Brushed Flannel Atelier Pant'],
        specTags: ['Italian Virgin Wool · Twin Front Pleats'],
        images: ['/src/assets/images/catalog/style_btm_olive_pleated_trousers.jpg'],
        priceRange: [2999, 6499],
        sizes: ['S', 'M', 'L', 'XL', 'XXL'],
        sizeRequired: true,
        material: 'Wool',
        fits: ['Wide Leg', 'Tailored'],
        colourPools: [['Olive', 'Charcoal', 'Espresso Brown', 'Deep Navy']],
        careDetails: ['Dry clean wool trousers', 'Steam press gently'],
        descriptionTemplate: (n, s) =>
          `${n} tailored with ${s} and crisp draped leg volume.`,
      },
      {
        subcategory: 'Fleece Cargo & Sweatpants',
        nouns: ['Fleece Utility Cargo Pant', 'Heavyweight Brushed Sweatpant', 'Rib-Cuff Knit Lounge Jogger'],
        specTags: ['420 GSM Brushed Fleece · Utility Pockets', 'Soft Ribbed Merino-Cotton Blend'],
        images: [
          '/src/assets/images/catalog/men_10_cargo_pants.jpg',
          '/src/assets/images/catalog/style_btm_charcoal_sweatpants.jpg',
          '/src/assets/images/catalog/style_btm_oatmeal_knit_joggers.jpg',
        ],
        priceRange: [2199, 4699],
        sizes: ['S', 'M', 'L', 'XL', 'XXL'],
        sizeRequired: true,
        material: 'Fleece',
        secondaryMaterial: 'Cotton',
        fits: ['Relaxed', 'Regular'],
        colourPools: [
          ['Charcoal', 'Olive', 'Jet Black', 'Oatmeal Beige'],
          ['Oatmeal Beige', 'Heather Grey', 'Espresso Brown', 'Deep Navy'],
        ],
        careDetails: ['Machine wash cold inside out', 'Line dry'],
        descriptionTemplate: (n, s) =>
          `${n} built with ${s} and articulated gusset seams for frosty outdoor mobility.`,
      },
      {
        subcategory: 'Selvedge & Corduroy Denim',
        nouns: ['14oz Selvedge Winter Jean', 'Fleece-Lined Indigo Jean', '8-Wale Corduroy Straight Pant'],
        specTags: ['14oz Raw Selvedge · Brushed Weft', '8-Wale Cotton Corduroy · Straight Taper'],
        images: [
          '/src/assets/images/catalog/men_11_selvedge_denim.jpg',
          '/src/assets/images/catalog/style_btm_indigo_selvedge_jeans.jpg',
          '/src/assets/images/catalog/style_btm_burgundy_corduroy_pants.jpg',
        ],
        priceRange: [2699, 5999],
        sizes: ['S', 'M', 'L', 'XL', 'XXL'],
        sizeRequired: true,
        material: 'Denim',
        secondaryMaterial: 'Cotton',
        fits: ['Regular', 'Slim', 'Relaxed'],
        colourPools: [
          ['Raw Indigo', 'Washed Indigo', 'Burgundy Wine', 'Washed Black'],
          ['Burgundy Wine', 'Espresso Brown', 'Olive', 'Charcoal'],
        ],
        careDetails: ['Cold wash inside out sparingly', 'Hang dry'],
        descriptionTemplate: (n, s) =>
          `${n} woven in ${s} with concealed cold-weather warmth.`,
      },
      {
        subcategory: 'Merino Thermal Base Sets',
        nouns: ['240 GSM Merino Thermal Set', 'Waffle Base-Layer Crew & Legging'],
        specTags: ['Merino-Modal Thermal · Flatlock Seams'],
        images: ['/src/assets/images/catalog/men_12_thermal_set.jpg'],
        priceRange: [1799, 3499],
        sizes: ['S', 'M', 'L', 'XL', 'XXL'],
        sizeRequired: true,
        material: 'Merino Wool',
        secondaryMaterial: 'Cotton',
        fits: ['Slim'],
        colourPools: [['Jet Black', 'Charcoal Grey', 'Deep Navy', 'Olive']],
        careDetails: ['Machine wash cold wool cycle', 'Lay flat'],
        descriptionTemplate: (n, s) =>
          `${n} engineered with ${s} for breathable sub-zero base-layer retention.`,
      },
    ],
    'Shoes & Winter Boots': [
      {
        subcategory: 'Chelsea Leather Boots',
        nouns: ['Goodyear Leather Chelsea Boot', 'Storm-Welt Pull-On Boot'],
        specTags: ['Full-Grain Calfskin · Goodyear Welt'],
        images: ['/src/assets/images/catalog/men_13_chelsea_boots.jpg'],
        priceRange: [5499, 12999],
        sizes: ['UK 7', 'UK 8', 'UK 9', 'UK 10', 'UK 11'],
        sizeRequired: true,
        material: 'Leather',
        fits: ['Regular'],
        colourPools: [['Full-Grain Black', 'Espresso Brown', 'Chestnut Tan', 'Dark Chocolate']],
        careDetails: ['Brush salt off dry leather', 'Insert cedar shoe trees'],
        descriptionTemplate: (n, s) =>
          `${n} crafted with ${s} and weather-sealed commando rubber tread.`,
      },
      {
        subcategory: 'Lace-Up Combat Boots',
        nouns: ['Lace-Up Commando Combat Boot', '8-Eyelet Lug Leather Boot'],
        specTags: ['Polished Calfskin · Heavy Lug Outsole'],
        images: ['/src/assets/images/catalog/style_shoe_black_combat_boots.jpg'],
        priceRange: [5999, 12499],
        sizes: ['UK 7', 'UK 8', 'UK 9', 'UK 10', 'UK 11'],
        sizeRequired: true,
        material: 'Leather',
        fits: ['Regular'],
        colourPools: [['Full-Grain Black', 'Dark Chocolate', 'Espresso Brown', 'Charcoal']],
        careDetails: ['Polish leather regularly', 'Air dry away from heat'],
        descriptionTemplate: (n, s) =>
          `${n} constructed on a grippy lug chassis with ${s}.`,
      },
      {
        subcategory: 'Snow & Hiking Boots',
        nouns: ['Waterproof Alpine Snow Boot', 'Speed-Hook Ice Hiking Boot'],
        specTags: ['Seam-Sealed Membrane · Vibram Grip Lug', '200g Thinsulate · Gusset Tongue'],
        images: [
          '/src/assets/images/catalog/men_14_snow_boots.jpg',
          '/src/assets/images/catalog/style_shoe_olive_hiking_boots.jpg',
        ],
        priceRange: [4999, 11499],
        sizes: ['UK 7', 'UK 8', 'UK 9', 'UK 10', 'UK 11'],
        sizeRequired: true,
        material: 'Leather',
        secondaryMaterial: 'Suede',
        fits: ['Regular'],
        colourPools: [
          ['Olive', 'Chestnut Tan', 'Full-Grain Black', 'Dark Chocolate'],
          ['Chestnut Tan', 'Forest Olive', 'Espresso Brown', 'Charcoal'],
        ],
        careDetails: ['Apply waterproof balm seasonally', 'Brush out mud dry'],
        descriptionTemplate: (n, s) =>
          `${n} built with ${s} for icy mountain trails and slushy city streets.`,
      },
      {
        subcategory: 'Chunky Suede Sneakers',
        nouns: ['Chunky Suede Winter Sneaker', 'Gum-Sole Thermal Trainer'],
        specTags: ['Waterproofed Italian Suede · Natural Gum Sole'],
        images: ['/src/assets/images/catalog/style_shoe_sand_chunky_sneakers.jpg'],
        priceRange: [3999, 7999],
        sizes: ['UK 7', 'UK 8', 'UK 9', 'UK 10', 'UK 11'],
        sizeRequired: true,
        material: 'Suede',
        fits: ['Regular'],
        colourPools: [['Sand Suede', 'Camel Tan', 'Olive', 'Charcoal']],
        careDetails: ['Spray with suede protector', 'Use suede eraser on scuffs'],
        descriptionTemplate: (n, s) =>
          `${n} pairing ${s} with cushioned fleece collar lining.`,
      },
      {
        subcategory: 'High-Top Sneakers',
        nouns: ['Fleece-Lined High-Top Sneaker', 'Padded Leather Winter High-Top'],
        specTags: ['Full-Grain Leather & Suede · Shearling Collar'],
        images: ['/src/assets/images/catalog/style_shoe_cream_hightop_sneakers.jpg'],
        priceRange: [4299, 8499],
        sizes: ['UK 7', 'UK 8', 'UK 9', 'UK 10', 'UK 11'],
        sizeRequired: true,
        material: 'Leather',
        secondaryMaterial: 'Suede',
        fits: ['Regular'],
        colourPools: [['Cream Ivory', 'Heather Grey', 'Deep Navy', 'Olive']],
        careDetails: ['Wipe cupsole clean', 'Protect suede panels'],
        descriptionTemplate: (n, s) =>
          `${n} styled with ${s} for winter court versatility.`,
      },
      {
        subcategory: 'Lug-Sole Loafers',
        nouns: ['Suede Commando Penny Loafer', 'Winter Lug Dress Loafer'],
        specTags: ['Water-Repellent Suede · Storm Lug Tread'],
        images: ['/src/assets/images/catalog/style_shoe_espresso_lug_loafers.jpg'],
        priceRange: [4799, 9499],
        sizes: ['UK 7', 'UK 8', 'UK 9', 'UK 10', 'UK 11'],
        sizeRequired: true,
        material: 'Suede',
        secondaryMaterial: 'Leather',
        fits: ['Regular'],
        colourPools: [['Espresso Brown', 'Dark Chocolate', 'Full-Grain Black', 'Chestnut Tan']],
        careDetails: ['Insert shoe trees after wear', 'Brush suede softly'],
        descriptionTemplate: (n, s) =>
          `${n} fusing tailored dress loafer lines with ${s}.`,
      },
      {
        subcategory: 'Plush Slippers',
        nouns: ['Shearling Wool Mule Slipper', 'Indoor-Outdoor Fleece Clog'],
        specTags: ['100% Merino Shearling · Rubber Indoor-Outdoor Sole'],
        images: ['/src/assets/images/catalog/style_shoe_cream_mule_slippers.jpg'],
        priceRange: [2499, 4499],
        sizes: ['UK 7', 'UK 8', 'UK 9', 'UK 10', 'UK 11'],
        sizeRequired: true,
        material: 'Fleece',
        secondaryMaterial: 'Wool',
        fits: ['Relaxed'],
        colourPools: [['Soft Cream', 'Oatmeal Beige', 'Chestnut Tan', 'Charcoal']],
        careDetails: ['Spot clean wool pile gently', 'Air dry'],
        descriptionTemplate: (n, s) =>
          `${n} lined in ${s} for instant cabin warmth.`,
      },
    ],
    Watches: [
      {
        subcategory: 'Stainless Steel Chronograph',
        nouns: ['Steel Tachymeter Chronograph', 'Navy Diver Chronograph Watch'],
        specTags: ['316L Stainless Steel · Sapphire Crystal · 10 ATM'],
        images: [
          '/src/assets/images/catalog/men_15_steel_chrono_watch.jpg',
          '/src/assets/images/catalog/style_watch_silver_navy_diver.jpg',
        ],
        priceRange: [8999, 16999],
        sizes: ['One Size'],
        sizeRequired: false,
        material: 'Stainless Steel',
        fits: ['Regular'],
        colourPools: [['Slate / Matte Steel', 'Black Leather / Matte Gunmetal', 'Espresso / Champagne Gold']],
        careDetails: ['Wipe bracelet with microfiber cloth', '10 ATM rated'],
        descriptionTemplate: (n, s) =>
          `${n} machined with ${s} and luminous tri-register dials.`,
      },
      {
        subcategory: 'Minimalist Leather Dress Watch',
        nouns: ['Italian Leather Dress Watch', 'Emerald Sunburst Leather Watch'],
        specTags: ['Sapphire Glass · Saddle Calfskin Strap · 5 ATM'],
        images: [
          '/src/assets/images/catalog/men_16_leather_dress_watch.jpg',
          '/src/assets/images/catalog/style_watch_gold_emerald_dress.jpg',
        ],
        priceRange: [6499, 13999],
        sizes: ['One Size'],
        sizeRequired: false,
        material: 'Leather',
        secondaryMaterial: 'Stainless Steel',
        fits: ['Tailored'],
        colourPools: [['Tan Leather / Silver', 'Espresso / Champagne Gold', 'Black Leather / Matte Gunmetal']],
        careDetails: ['Keep calfskin strap dry', 'Polish case lightly'],
        descriptionTemplate: (n, s) =>
          `${n} slimmed to 7mm with ${s} to glide cleanly beneath jacket cuffs.`,
      },
      {
        subcategory: 'Matte Black Tactical Watch',
        nouns: ['Olive Canvas Tactical Watch', 'Gunmetal Field Automatic Watch'],
        specTags: ['Matte Carbon-Steel Case · Luminous Numerals · Woven Strap'],
        images: [
          '/src/assets/images/catalog/style_watch_matte_tactical_olive.jpg',
          '/src/assets/images/catalog/style_watch_gunmetal_auto_link.jpg',
        ],
        priceRange: [5499, 14999],
        sizes: ['One Size'],
        sizeRequired: false,
        material: 'Stainless Steel',
        secondaryMaterial: 'Nylon',
        fits: ['Regular'],
        colourPools: [['Black Leather / Matte Gunmetal', 'Slate / Matte Steel', 'Olive']],
        careDetails: ['Rinse nylon strap cold', '10 ATM waterproof'],
        descriptionTemplate: (n, s) =>
          `${n} built with ${s} for zero-glare sub-zero legibility.`,
      },
      {
        subcategory: 'Rectangular Tank & Mesh Watches',
        nouns: ['Champagne Rectangular Tank Watch', 'Charcoal Milanese Mesh Watch'],
        specTags: ['Art Deco Tank Case · Sapphire Crystal', 'Ultra-Thin Milanese Mesh Bracelet'],
        images: [
          '/src/assets/images/catalog/style_watch_gold_tank_black.jpg',
          '/src/assets/images/catalog/style_watch_black_milanese_mesh.jpg',
        ],
        priceRange: [6999, 14499],
        sizes: ['One Size'],
        sizeRequired: false,
        material: 'Stainless Steel',
        secondaryMaterial: 'Leather',
        fits: ['Tailored'],
        colourPools: [['Espresso / Champagne Gold', 'Black Leather / Matte Gunmetal', 'Slate / Matte Steel']],
        careDetails: ['Wipe bezel with dry suede cloth', '5 ATM splash resistant'],
        descriptionTemplate: (n, s) =>
          `${n} sculpted with ${s} for formal winter tailoring.`,
      },
    ],
    'Mufflers, Beanies & Gloves': [
      {
        subcategory: 'Cashmere Muffler',
        nouns: ['Fringed Scottish Cashmere Muffler', 'Herringbone Cashmere Wrap'],
        specTags: ['100% Pure Cashmere · Hand-Twisted Fringe'],
        images: [
          '/src/assets/images/catalog/men_17_cashmere_muffler.jpg',
          '/src/assets/images/catalog/style_acc_sage_herringbone_shawl.jpg',
        ],
        priceRange: [1799, 4499],
        sizes: ['One Size'],
        sizeRequired: false,
        material: 'Cashmere',
        fits: ['Regular'],
        colourPools: [['Olive', 'Camel', 'Charcoal', 'Midnight Navy']],
        careDetails: ['Dry clean or cool hand soak', 'Never wring fibers'],
        descriptionTemplate: (n, s) =>
          `${n} loomed with ${s} for weightless wind-blocking warmth.`,
      },
      {
        subcategory: 'Plaid Blanket Scarf',
        nouns: ['Heritage Tartan Cashmere Scarf', 'Checked Wool Blanket Muffler'],
        specTags: ['Brushed Cashmere-Merino · Classic Winter Check'],
        images: ['/src/assets/images/catalog/style_acc_plaid_cashmere_muffler.jpg'],
        priceRange: [1599, 3499],
        sizes: ['One Size'],
        sizeRequired: false,
        material: 'Wool',
        secondaryMaterial: 'Cashmere',
        fits: ['Oversized'],
        colourPools: [['Camel', 'Olive', 'Charcoal', 'Burgundy Wine']],
        careDetails: ['Hand wash cold', 'Dry flat'],
        descriptionTemplate: (n, s) =>
          `${n} brushed in ${s} with classic fringed ends.`,
      },
      {
        subcategory: 'Ribbed Knit Beanie',
        nouns: ['Merino Fisherman Rib Beanie', 'Chunky Turn-Up Winter Cap'],
        specTags: ['100% Extra-Fine Merino · Double Cuff'],
        images: ['/src/assets/images/catalog/style_acc_olive_ribbed_beanie.jpg'],
        priceRange: [999, 1999],
        sizes: ['One Size'],
        sizeRequired: false,
        material: 'Merino Wool',
        fits: ['Regular'],
        colourPools: [['Olive', 'Charcoal', 'Deep Navy', 'Camel']],
        careDetails: ['Hand wash cold', 'Dry flat'],
        descriptionTemplate: (n, s) =>
          `${n} knitted with ${s} for itch-free ear insulation.`,
      },
      {
        subcategory: 'Wool Flat Cap & Beret',
        nouns: ['Boiled Wool Newsboy Flat Cap', 'Tailored Tweed Winter Cap'],
        specTags: ['Boiled Merino Felt · Quilted Cotton Sweatband'],
        images: ['/src/assets/images/catalog/style_acc_charcoal_newsboy_cap.jpg'],
        priceRange: [1299, 2499],
        sizes: ['One Size'],
        sizeRequired: false,
        material: 'Wool',
        fits: ['Regular'],
        colourPools: [['Charcoal', 'Espresso Brown', 'Olive', 'Jet Black']],
        careDetails: ['Brush lint gently', 'Spot clean'],
        descriptionTemplate: (n, s) =>
          `${n} shaped in ${s} to pair cleanly with wool trenches.`,
      },
      {
        subcategory: 'Leather Gloves & Snow Mittens',
        nouns: ['Quilted Nappa Leather Gloves', 'Touchscreen Lambskin Gloves & Beanie', 'Waterproof Alpine Snow Mittens'],
        specTags: ['Cashmere-Lined Lambskin · Touchscreen Tips', 'Waterproof Ripstop · Thinsulate Palm'],
        images: [
          '/src/assets/images/catalog/style_acc_espresso_leather_gloves.jpg',
          '/src/assets/images/catalog/men_18_gloves_beanie.jpg',
          '/src/assets/images/catalog/style_acc_black_snow_mittens.jpg',
        ],
        priceRange: [1499, 3499],
        sizes: ['One Size'],
        sizeRequired: false,
        material: 'Leather',
        secondaryMaterial: 'Cashmere',
        fits: ['Regular'],
        colourPools: [['Espresso Brown', 'Full-Grain Black', 'Charcoal', 'Olive']],
        careDetails: ['Condition leather lightly', 'Air dry away from heat'],
        descriptionTemplate: (n, s) =>
          `${n} crafted with ${s} for tactile dexterity in freezing weather.`,
      },
      {
        subcategory: 'Merino Socks',
        nouns: ['Nordic Jacquard Merino Socks', 'Thermal Cushioned Boot Socks'],
        specTags: ['78% Australian Merino · Terry Footbed'],
        images: ['/src/assets/images/catalog/style_acc_burgundy_merino_socks.jpg'],
        priceRange: [799, 1499],
        sizes: ['One Size'],
        sizeRequired: false,
        material: 'Merino Wool',
        fits: ['Regular'],
        colourPools: [['Burgundy Wine', 'Olive', 'Charcoal', 'Deep Navy']],
        careDetails: ['Machine wash cold gentle', 'Line dry'],
        descriptionTemplate: (n, s) =>
          `${n} knitted with ${s} to cushion Goodyear-welted boots.`,
      },
    ],
    'Bags, Belts & Winter Care': [
      {
        subcategory: 'Leather Weekender & Backpacks',
        nouns: ['Tuscan Leather Weekender', 'Pebbled Leather Day Backpack'],
        specTags: ['Full-Grain Tuscan Hide · Solid Brass Hardware'],
        images: [
          '/src/assets/images/catalog/men_19_leather_weekender.jpg',
          '/src/assets/images/catalog/style_bag_black_leather_backpack.jpg',
        ],
        priceRange: [5999, 14999],
        sizes: ['One Size'],
        sizeRequired: false,
        material: 'Leather',
        secondaryMaterial: 'Cotton',
        fits: ['Regular'],
        colourPools: [['Espresso Brown', 'Full-Grain Black', 'Chestnut Tan']],
        careDetails: ['Store inside cotton dust bag', 'Condition seasonally'],
        descriptionTemplate: (n, s) =>
          `${n} built with ${s} and padded cabin-ready compartments.`,
      },
      {
        subcategory: 'Crossbody & Travel Pouches',
        nouns: ['Suede-Flap Canvas Messenger', 'Waxed Canvas Travel Dopp Kit'],
        specTags: ['Waxed 18oz Canvas · Bridle Leather Trim'],
        images: [
          '/src/assets/images/catalog/style_bag_tan_canvas_messenger.jpg',
          '/src/assets/images/catalog/style_bag_olive_waxed_dopp.jpg',
        ],
        priceRange: [1999, 6499],
        sizes: ['One Size'],
        sizeRequired: false,
        material: 'Leather',
        secondaryMaterial: 'Suede',
        fits: ['Regular'],
        colourPools: [['Olive', 'Camel Tan', 'Espresso Brown', 'Charcoal']],
        careDetails: ['Spot clean waxed canvas cold', 'Wipe brass clasps dry'],
        descriptionTemplate: (n, s) =>
          `${n} finished with ${s} for weatherproof winter commutes.`,
      },
      {
        subcategory: 'Bridle Leather Belts',
        nouns: ['Bridle Leather Garrison Belt', 'Coiled Brass-Buckle Dress Belt'],
        specTags: ['4mm Vegetable-Tanned Bridle · Solid Brass Buckle'],
        images: [
          '/src/assets/images/catalog/men_20_bridle_belt.jpg',
          '/src/assets/images/catalog/style_bag_espresso_brass_belt.jpg',
        ],
        priceRange: [1699, 3299],
        sizes: ['One Size'],
        sizeRequired: false,
        material: 'Leather',
        secondaryMaterial: 'Stainless Steel',
        fits: ['Regular'],
        colourPools: [['Espresso Brown', 'Chestnut Tan', 'Full-Grain Black']],
        careDetails: ['Hang flat from buckle', 'Condition leather twice yearly'],
        descriptionTemplate: (n, s) =>
          `${n} cut from single-bend hide featuring ${s}.`,
      },
      {
        subcategory: 'Winter Eau de Parfum',
        nouns: ['Bois Fumé Smoked Cedar EDP', 'Atlas Vetiver Winter Parfum'],
        specTags: ['Eau de Parfum · Smoked Cedar, Cardamom & Vetiver'],
        images: ['/src/assets/images/catalog/men_21_smoked_edp.jpg'],
        priceRange: [3499, 4999],
        sizes: ['One Size'],
        sizeRequired: false,
        material: 'Stainless Steel',
        fits: ['Regular'],
        colourPools: [['Olive', 'Espresso Brown', 'Jet Black']],
        careDetails: ['Store away from direct sunlight', 'Apply from 15cm'],
        descriptionTemplate: (n, s) =>
          `${n} bottled with ${s} for deep cold-weather longevity.`,
      },
    ],
  },

  Women: {
    'Jackets & Coats': [
      {
        subcategory: 'Double-Breasted Trench Coat',
        nouns: ['Double-Breasted Wool Trench', 'Longline Belted Atelier Coat'],
        specTags: ['650 GSM Virgin Wool · Self-Tie Waist Belt', 'Horn Buttons · Satin Cupro Lining'],
        images: [
          '/src/assets/images/catalog/women_01_belted_wrap_coat.jpg',
          '/src/assets/images/catalog/style_out_navy_double_trench.jpg',
        ],
        priceRange: [6999, 18999],
        sizes: ['XS', 'S', 'M', 'L', 'XL'],
        sizeRequired: true,
        material: 'Wool',
        secondaryMaterial: 'Cashmere',
        fits: ['Tailored', 'Relaxed'],
        colourPools: [['Camel', 'Midnight Navy', 'Espresso Brown', 'Jet Black']],
        careDetails: ['Professional dry clean only', 'Steam gently'],
        descriptionTemplate: (n, s) =>
          `${n} sculpted with ${s} for fluid architectural cold-weather drape.`,
      },
      {
        subcategory: 'Cropped Wrap Coat',
        nouns: ['Cropped Ivory Wrap Coat', 'Belted Short Cashmere Coat'],
        specTags: ['Double-Faced Wool-Cashmere · Shawl Collar'],
        images: ['/src/assets/images/catalog/style_out_cream_cropped_wrap.jpg'],
        priceRange: [5999, 14999],
        sizes: ['XS', 'S', 'M', 'L', 'XL'],
        sizeRequired: true,
        material: 'Cashmere',
        secondaryMaterial: 'Wool',
        fits: ['Relaxed', 'Tailored'],
        colourPools: [['Cream Ivory', 'Oatmeal Beige', 'Camel Tan', 'Charcoal']],
        careDetails: ['Dry clean only', 'Brush wool softly'],
        descriptionTemplate: (n, s) =>
          `${n} wrapped with ${s} and clean self-tie sash waist.`,
      },
      {
        subcategory: 'Boxy Puffer Jacket',
        nouns: ['Cropped Cloud Matte Puffer', 'High-Collar Boxy Down Puffer'],
        specTags: ['700-Fill Down · Velvety Matte Shell'],
        images: ['/src/assets/images/catalog/women_02_cropped_puffer.jpg'],
        priceRange: [4499, 10999],
        sizes: ['XS', 'S', 'M', 'L', 'XL'],
        sizeRequired: true,
        material: 'Nylon',
        secondaryMaterial: 'Polyester',
        fits: ['Relaxed', 'Oversized'],
        colourPools: [['Cream Ivory', 'Olive', 'Espresso Brown', 'Jet Black']],
        careDetails: ['Spot clean matte shell or gentle cold wash', 'Tumble dry low'],
        descriptionTemplate: (n, s) =>
          `${n} engineered with ${s} and cocooning high storm collar.`,
      },
      {
        subcategory: 'Quilted Hooded Parka',
        nouns: ['Quilted Maxi Hooded Parka', 'Olive Fur-Trim Long Parka'],
        specTags: ['Recycled Thermoplume · Sub-Zero Hood'],
        images: [
          '/src/assets/images/catalog/women_04_quilted_parka.jpg',
          '/src/assets/images/catalog/style_out_olive_hooded_parka.jpg',
        ],
        priceRange: [5999, 13999],
        sizes: ['XS', 'S', 'M', 'L', 'XL'],
        sizeRequired: true,
        material: 'Polyester',
        secondaryMaterial: 'Nylon',
        fits: ['Regular', 'Relaxed'],
        colourPools: [['Forest Olive', 'Jet Black', 'Midnight Navy', 'Burgundy Wine']],
        careDetails: ['Detach hood trim before cold wash', 'Hang dry'],
        descriptionTemplate: (n, s) =>
          `${n} built with ${s} and two-way zip mobility.`,
      },
      {
        subcategory: 'Shearling Aviator Jacket',
        nouns: ['Faux-Shearling Flight Aviator', 'Borg-Lined Espresso Aviator'],
        specTags: ['Sueded Faux-Leather · High-Pile Shearling'],
        images: [
          '/src/assets/images/catalog/women_03_shearling_aviator.jpg',
          '/src/assets/images/catalog/style_out_espresso_aviator.jpg',
        ],
        priceRange: [6499, 14999],
        sizes: ['XS', 'S', 'M', 'L', 'XL'],
        sizeRequired: true,
        material: 'Faux Leather',
        secondaryMaterial: 'Fleece',
        fits: ['Oversized', 'Relaxed'],
        colourPools: [['Espresso Brown', 'Dark Chocolate', 'Camel Tan', 'Jet Black']],
        careDetails: ['Specialist dry clean', 'Comb shearling trim'],
        descriptionTemplate: (n, s) =>
          `${n} tailored with ${s} and buckled throat tabs.`,
      },
      {
        subcategory: 'Leather Biker Jacket',
        nouns: ['Cropped Leather Moto Jacket', 'Belted Notch-Lapel Biker'],
        specTags: ['Supple Full-Grain Hide · Brushed Steel Hardware'],
        images: ['/src/assets/images/catalog/style_out_charcoal_moto_biker.jpg'],
        priceRange: [7499, 16999],
        sizes: ['XS', 'S', 'M', 'L', 'XL'],
        sizeRequired: true,
        material: 'Leather',
        fits: ['Tailored', 'Regular'],
        colourPools: [['Charcoal', 'Full-Grain Black', 'Burgundy Wine', 'Espresso Brown']],
        careDetails: ['Specialist leather care only', 'Store on padded hanger'],
        descriptionTemplate: (n, s) =>
          `${n} cut from ${s} with asymmetric storm zip and belt.`,
      },
      {
        subcategory: 'Varsity & Corduroy Shacket',
        nouns: ['Camel Wool Varsity Bomber', 'Corduroy Borg-Collar Shacket', 'Technical Utility Windbreaker'],
        specTags: ['Melton Wool · Ribbed Cuffs', '8-Wale Corduroy · Plush Fleece'],
        images: [
          '/src/assets/images/catalog/style_out_camel_varsity_bomber.jpg',
          '/src/assets/images/catalog/style_out_tan_corduroy_trucker.jpg',
          '/src/assets/images/catalog/style_out_tan_fleece_windbreaker.jpg',
        ],
        priceRange: [3999, 8999],
        sizes: ['XS', 'S', 'M', 'L', 'XL'],
        sizeRequired: true,
        material: 'Wool',
        secondaryMaterial: 'Cotton',
        fits: ['Relaxed', 'Oversized'],
        colourPools: [['Camel Tan', 'Olive', 'Soft Cream', 'Burgundy Wine']],
        careDetails: ['Cold gentle wash or dry clean', 'Air dry'],
        descriptionTemplate: (n, s) =>
          `${n} constructed with ${s} for effortless weekend layering.`,
      },
      {
        subcategory: 'Quilted Gilet Vest',
        nouns: ['Matte Quilted Layering Vest', 'High-Collar Down Gilet'],
        specTags: ['650-Fill Thermal Baffle · Matte Ripstop'],
        images: ['/src/assets/images/catalog/style_out_olive_gilet_vest.jpg'],
        priceRange: [2999, 5999],
        sizes: ['XS', 'S', 'M', 'L', 'XL'],
        sizeRequired: true,
        material: 'Nylon',
        secondaryMaterial: 'Polyester',
        fits: ['Regular', 'Relaxed'],
        colourPools: [['Olive', 'Cream Ivory', 'Jet Black', 'Espresso Brown']],
        careDetails: ['Cold wash delicate', 'Tumble dry low'],
        descriptionTemplate: (n, s) =>
          `${n} tailored with ${s} to layer neatly over ribbed turtlenecks.`,
      },
    ],
    'Hoodies & Sweatshirts': [
      {
        subcategory: 'Oversized Drop-Shoulder Hoodie',
        nouns: ['Oversized Studio Fleece Hoodie', '460 GSM Lounge Pullover Hoodie'],
        specTags: ['460 GSM Brushed Cotton · Drop Shoulder'],
        images: ['/src/assets/images/catalog/women_05_oversized_hoodie.jpg'],
        priceRange: [2199, 4699],
        sizes: ['XS', 'S', 'M', 'L', 'XL'],
        sizeRequired: true,
        material: 'Cotton',
        secondaryMaterial: 'Fleece',
        fits: ['Oversized', 'Relaxed'],
        colourPools: [['Charcoal Grey', 'Soft Cream', 'Oatmeal Beige', 'Olive']],
        careDetails: ['Cold gentle wash inside out', 'Dry flat'],
        descriptionTemplate: (n, s) =>
          `${n} cut in ${s} with cloud-soft fleece warmth.`,
      },
      {
        subcategory: 'Full-Zip Fleece Hoodie',
        nouns: ['Full-Zip Olive Fleece Hoodie', 'Relaxed Studio Zip Hoodie'],
        specTags: ['440 GSM Loopback Fleece · Brushed Interior'],
        images: ['/src/assets/images/catalog/style_knit_olive_fullzip_hoodie.jpg'],
        priceRange: [2299, 4799],
        sizes: ['XS', 'S', 'M', 'L', 'XL'],
        sizeRequired: true,
        material: 'Cotton',
        secondaryMaterial: 'Fleece',
        fits: ['Relaxed', 'Oversized'],
        colourPools: [['Olive', 'Soft Cream', 'Charcoal Grey', 'Burgundy Wine']],
        careDetails: ['Wash cold zipped up', 'Lay flat'],
        descriptionTemplate: (n, s) =>
          `${n} milled in ${s} with double-layer hood and welt pockets.`,
      },
      {
        subcategory: 'Quarter-Zip Pullover',
        nouns: ['Ribbed Mock-Neck Quarter-Zip', 'Funnel-Neck Thermal Half-Zip'],
        specTags: ['Brushed Rib Fleece · Smooth Metal Zip'],
        images: ['/src/assets/images/catalog/style_knit_charcoal_quarterzip.jpg'],
        priceRange: [2399, 4999],
        sizes: ['XS', 'S', 'M', 'L', 'XL'],
        sizeRequired: true,
        material: 'Fleece',
        secondaryMaterial: 'Cotton',
        fits: ['Relaxed', 'Regular'],
        colourPools: [['Charcoal Grey', 'Oatmeal Beige', 'Forest Olive', 'Cream Ivory']],
        careDetails: ['Gentle cold wash', 'Air dry flat'],
        descriptionTemplate: (n, s) =>
          `${n} shaped with ${s} for effortless street-to-lounge comfort.`,
      },
      {
        subcategory: 'Crewneck Sweatshirt',
        nouns: ['Vintage Fleece Crewneck', 'Waffle-Knit Studio Sweatshirt'],
        specTags: ['Organic French Terry · Drop Shoulder', 'Thermal Waffle Knit · Ribbed Waist'],
        images: [
          '/src/assets/images/catalog/style_knit_forest_crewneck.jpg',
          '/src/assets/images/catalog/style_knit_burgundy_waffle_pullover.jpg',
        ],
        priceRange: [1899, 4199],
        sizes: ['XS', 'S', 'M', 'L', 'XL'],
        sizeRequired: true,
        material: 'Cotton',
        secondaryMaterial: 'Fleece',
        fits: ['Oversized', 'Relaxed'],
        colourPools: [['Forest Green', 'Burgundy Wine', 'Soft Cream', 'Heather Grey']],
        careDetails: ['Machine wash cold', 'Dry flat'],
        descriptionTemplate: (n, s) =>
          `${n} finished with ${s} and soft brushed fleece backing.`,
      },
      {
        subcategory: 'Co-ord Fleece Set',
        nouns: ['Studio Brushed Fleece Co-ord Set', 'Matched Lounge Hoodie & Jogger'],
        specTags: ['460 GSM Brushed Cotton · Coordinated 2-Piece'],
        images: ['/src/assets/images/catalog/style_knit_espresso_coord_set.jpg'],
        priceRange: [3799, 6499],
        sizes: ['XS', 'S', 'M', 'L', 'XL'],
        sizeRequired: true,
        material: 'Fleece',
        secondaryMaterial: 'Cotton',
        fits: ['Relaxed', 'Oversized'],
        colourPools: [['Espresso Brown', 'Oatmeal Beige', 'Olive', 'Charcoal Grey']],
        careDetails: ['Wash matching set together cold', 'Line dry'],
        descriptionTemplate: (n, s) =>
          `${n} crafted in ${s} pairing relaxed hood drape with tapered lounge pants.`,
      },
    ],
    'Sweaters & Knitwear': [
      {
        subcategory: 'Ribbed Turtleneck',
        nouns: ['Chunky Cable Turtleneck', 'Cashmere Ribbed Rollneck'],
        specTags: ['Merino-Alpaca Blend · Lofty Cable', '100% Pure Cashmere · Fine Rib'],
        images: [
          '/src/assets/images/catalog/women_06_turtleneck_knit.jpg',
          '/src/assets/images/catalog/style_knit_oatmeal_turtleneck.jpg',
        ],
        priceRange: [2999, 7999],
        sizes: ['XS', 'S', 'M', 'L', 'XL'],
        sizeRequired: true,
        material: 'Cashmere',
        secondaryMaterial: 'Merino Wool',
        fits: ['Relaxed', 'Regular'],
        colourPools: [['Oatmeal Beige', 'Soft Cream', 'Olive', 'Charcoal']],
        careDetails: ['Cold hand wash with wool shampoo', 'Dry flat'],
        descriptionTemplate: (n, s) =>
          `${n} spun from ${s} with enveloping funnel-neck warmth.`,
      },
      {
        subcategory: 'Chunky Cardigan',
        nouns: ['Kid-Mohair Button Cardigan', 'Camel Fisherman Cable Cardigan'],
        specTags: ['Brushed Kid Mohair · Horn Buttons', 'Heavy Merino Cable · Patch Pockets'],
        images: [
          '/src/assets/images/catalog/women_07_mohair_cardigan.jpg',
          '/src/assets/images/catalog/style_knit_camel_cardigan.jpg',
        ],
        priceRange: [3299, 7999],
        sizes: ['XS', 'S', 'M', 'L', 'XL'],
        sizeRequired: true,
        material: 'Wool',
        secondaryMaterial: 'Cashmere',
        fits: ['Relaxed', 'Oversized'],
        colourPools: [['Olive', 'Camel', 'Soft Cream', 'Burgundy Wine']],
        careDetails: ['Cool hand wash', 'Store folded'],
        descriptionTemplate: (n, s) =>
          `${n} knitted with ${s} and relaxed blouson sleeves.`,
      },
      {
        subcategory: 'Sweater Dress',
        nouns: ['Ribbed Merino Sweater Dress', 'Contour Knit Midi Dress'],
        specTags: ['Merino-Cashmere Knit · Midi Silhouette'],
        images: ['/src/assets/images/catalog/women_08_sweater_dress.jpg'],
        priceRange: [3499, 7499],
        sizes: ['XS', 'S', 'M', 'L', 'XL'],
        sizeRequired: true,
        material: 'Merino Wool',
        secondaryMaterial: 'Cashmere',
        fits: ['Tailored', 'Slim'],
        colourPools: [['Burgundy Wine', 'Jet Black', 'Oatmeal Beige', 'Forest Olive']],
        careDetails: ['Cold gentle hand wash', 'Dry flat'],
        descriptionTemplate: (n, s) =>
          `${n} sculpted in ${s} to layer seamlessly beneath tailored coats.`,
      },
      {
        subcategory: 'Fair-Isle & Bouclé Knits',
        nouns: ['Nordic Fair-Isle Wool Sweater', 'Cream Bouclé Crewneck Knit'],
        specTags: ['Alpine Jacquard Merino · Non-Itch', 'Cloud Bouclé Wool · Soft Rib Trim'],
        images: [
          '/src/assets/images/catalog/style_knit_navy_fairisle.jpg',
          '/src/assets/images/catalog/style_knit_cream_boucle_crew.jpg',
        ],
        priceRange: [2799, 6499],
        sizes: ['XS', 'S', 'M', 'L', 'XL'],
        sizeRequired: true,
        material: 'Merino Wool',
        secondaryMaterial: 'Wool',
        fits: ['Relaxed', 'Regular'],
        colourPools: [['Deep Navy', 'Soft Cream', 'Burgundy Wine', 'Olive']],
        careDetails: ['Hand wash cold', 'Reshape damp and lay flat'],
        descriptionTemplate: (n, s) =>
          `${n} woven with ${s} for tactile winter texture.`,
      },
    ],
    'Jeans, Trousers & Thermals': [
      {
        subcategory: 'Wide-Leg Wool Trousers',
        nouns: ['High-Waisted Wide-Leg Trouser', 'Olive Pleated Wool Flannel Pant'],
        specTags: ['Italian Brushed Flannel · Double Front Pleat'],
        images: [
          '/src/assets/images/catalog/women_09_wide_leg_trousers.jpg',
          '/src/assets/images/catalog/style_btm_olive_pleated_trousers.jpg',
        ],
        priceRange: [2999, 6499],
        sizes: ['XS', 'S', 'M', 'L', 'XL'],
        sizeRequired: true,
        material: 'Wool',
        fits: ['Wide Leg', 'Tailored'],
        colourPools: [['Charcoal Grey', 'Olive', 'Camel Tan', 'Espresso Brown']],
        careDetails: ['Dry clean wool trousers', 'Steam lightly'],
        descriptionTemplate: (n, s) =>
          `${n} tailored in ${s} with elongating wide-leg fluidity.`,
      },
      {
        subcategory: 'Thermal Flare & Lounge Pants',
        nouns: ['Fleece-Lined Flare Legging', 'Rib-Knit Cashmere Lounge Jogger', 'Heavy Fleece Studio Sweatpant'],
        specTags: ['Thermal Brushed Interlock · 4-Way Stretch', 'Soft Knit Waist · Tapered Ankle'],
        images: [
          '/src/assets/images/catalog/women_10_flare_leggings.jpg',
          '/src/assets/images/catalog/style_btm_oatmeal_knit_joggers.jpg',
          '/src/assets/images/catalog/style_btm_charcoal_sweatpants.jpg',
        ],
        priceRange: [1799, 4499],
        sizes: ['XS', 'S', 'M', 'L', 'XL'],
        sizeRequired: true,
        material: 'Fleece',
        secondaryMaterial: 'Cotton',
        fits: ['Slim', 'Relaxed'],
        colourPools: [['Jet Black', 'Oatmeal Beige', 'Charcoal Grey', 'Espresso Brown']],
        careDetails: ['Cold gentle wash', 'Air dry'],
        descriptionTemplate: (n, s) =>
          `${n} lined with ${s} for zero-bulk frosty morning warmth.`,
      },
      {
        subcategory: 'Winter Denim & Corduroy',
        nouns: ['Brushed Selvedge Winter Jean', 'Burgundy Corduroy Straight Pant'],
        specTags: ['13oz Stretch Thermal Denim', '8-Wale Velvet Corduroy · High Rise'],
        images: [
          '/src/assets/images/catalog/style_btm_indigo_selvedge_jeans.jpg',
          '/src/assets/images/catalog/style_btm_burgundy_corduroy_pants.jpg',
        ],
        priceRange: [2499, 4999],
        sizes: ['XS', 'S', 'M', 'L', 'XL'],
        sizeRequired: true,
        material: 'Denim',
        secondaryMaterial: 'Cotton',
        fits: ['Regular', 'Wide Leg'],
        colourPools: [['Raw Indigo', 'Burgundy Wine', 'Washed Indigo', 'Washed Black']],
        careDetails: ['Wash cold inside out', 'Line dry'],
        descriptionTemplate: (n, s) =>
          `${n} crafted from ${s} with soft brushed interior weft.`,
      },
    ],
    'Shoes & Winter Boots': [
      {
        subcategory: 'Chelsea Leather Boots',
        nouns: ['Platform Suede Chelsea Boot', 'Storm-Welt Ankle Chelsea Boot'],
        specTags: ['Waterproofed Suede · 45mm Platform Lug'],
        images: ['/src/assets/images/catalog/women_11_platform_chelsea.jpg'],
        priceRange: [4999, 10999],
        sizes: ['UK 3', 'UK 4', 'UK 5', 'UK 6', 'UK 7'],
        sizeRequired: true,
        material: 'Suede',
        secondaryMaterial: 'Leather',
        fits: ['Regular'],
        colourPools: [['Camel Tan', 'Espresso Brown', 'Full-Grain Black', 'Sand Suede']],
        careDetails: ['Spray with suede protector', 'Brush nap softly'],
        descriptionTemplate: (n, s) =>
          `${n} grounded on ${s} to pair with wool trousers or knit dresses.`,
      },
      {
        subcategory: 'Lace-Up Combat Boots',
        nouns: ['Polished Leather Combat Boot', 'Lug-Sole Lace-Up Winter Boot'],
        specTags: ['Italian Calfskin · Commando Grip Outsole'],
        images: ['/src/assets/images/catalog/style_shoe_black_combat_boots.jpg'],
        priceRange: [5499, 11999],
        sizes: ['UK 3', 'UK 4', 'UK 5', 'UK 6', 'UK 7'],
        sizeRequired: true,
        material: 'Leather',
        fits: ['Regular'],
        colourPools: [['Full-Grain Black', 'Dark Chocolate', 'Burgundy Wine', 'Charcoal']],
        careDetails: ['Condition grain seasonally', 'Wipe dry after rain'],
        descriptionTemplate: (n, s) =>
          `${n} engineered with ${s} and cushioned cold-weather footbed.`,
      },
      {
        subcategory: 'Snow & Hiking Boots',
        nouns: ['Faux-Fur Mini Snow Boot', 'Chestnut Tall Shearling Boot', 'Waterproof Alpine Hiker Boot'],
        specTags: ['Genuine Shearling Lining · Non-Slip Tread', 'Waterproof Suede · EVA Grip Sole'],
        images: [
          '/src/assets/images/catalog/women_12_mini_snow_boots.jpg',
          '/src/assets/images/catalog/style_shoe_chestnut_shearling_tall.jpg',
          '/src/assets/images/catalog/style_shoe_olive_hiking_boots.jpg',
        ],
        priceRange: [4499, 9999],
        sizes: ['UK 3', 'UK 4', 'UK 5', 'UK 6', 'UK 7'],
        sizeRequired: true,
        material: 'Suede',
        secondaryMaterial: 'Fleece',
        fits: ['Relaxed'],
        colourPools: [['Chestnut Tan', 'Sand Suede', 'Olive', 'Espresso Brown']],
        careDetails: ['Apply water-repellent spray', 'Air dry naturally'],
        descriptionTemplate: (n, s) =>
          `${n} cocooned with ${s} for sub-zero pavement grip.`,
      },
      {
        subcategory: 'Chunky & High-Top Sneakers',
        nouns: ['Chunky Sand Suede Sneaker', 'Fleece High-Top Winter Sneaker'],
        specTags: ['Waterproof Suede · Gum Rubber Outsole', 'Leather & Suede · Shearling Collar'],
        images: [
          '/src/assets/images/catalog/style_shoe_sand_chunky_sneakers.jpg',
          '/src/assets/images/catalog/style_shoe_cream_hightop_sneakers.jpg',
        ],
        priceRange: [3699, 7499],
        sizes: ['UK 3', 'UK 4', 'UK 5', 'UK 6', 'UK 7'],
        sizeRequired: true,
        material: 'Suede',
        secondaryMaterial: 'Leather',
        fits: ['Regular'],
        colourPools: [['Sand Suede', 'Cream Ivory', 'Camel Tan', 'Heather Grey']],
        careDetails: ['Wipe midsole clean', 'Protect suede uppers'],
        descriptionTemplate: (n, s) =>
          `${n} crafted with ${s} for warm everyday city mileage.`,
      },
      {
        subcategory: 'Loafers & Plush Slippers',
        nouns: ['Lug-Sole Suede Penny Loafer', 'Plush Shearling Mule Slipper'],
        specTags: ['Suede Upper · Lugged Commando Sole', '100% Merino Shearling · Outdoor Sole'],
        images: [
          '/src/assets/images/catalog/style_shoe_espresso_lug_loafers.jpg',
          '/src/assets/images/catalog/style_shoe_cream_mule_slippers.jpg',
        ],
        priceRange: [2299, 7999],
        sizes: ['UK 3', 'UK 4', 'UK 5', 'UK 6', 'UK 7'],
        sizeRequired: true,
        material: 'Suede',
        secondaryMaterial: 'Fleece',
        fits: ['Regular', 'Relaxed'],
        colourPools: [['Espresso Brown', 'Soft Cream', 'Chestnut Tan', 'Full-Grain Black']],
        careDetails: ['Brush suede gently', 'Air dry naturally'],
        descriptionTemplate: (n, s) =>
          `${n} styled with ${s} from winter atelier floors to crisp streets.`,
      },
    ],
    Watches: [
      {
        subcategory: 'Rose Gold Mesh Watch',
        nouns: ['Rose Gold Milanese Mesh Watch', 'Cream Ceramic Rose-Gold Watch'],
        specTags: ['Milanese Steel Mesh · Sapphire Crystal', 'Ceramic Links · Mother-of-Pearl Dial'],
        images: [
          '/src/assets/images/catalog/women_13_rosegold_watch.jpg',
          '/src/assets/images/catalog/style_watch_cream_rosegold_petite.jpg',
        ],
        priceRange: [6499, 14999],
        sizes: ['One Size'],
        sizeRequired: false,
        material: 'Stainless Steel',
        fits: ['Tailored'],
        colourPools: [['Burgundy / Rose Gold', 'Espresso / Champagne Gold', 'Slate / Matte Steel']],
        careDetails: ['Polish mesh with jewelry cloth', '3–5 ATM splash resistant'],
        descriptionTemplate: (n, s) =>
          `${n} refined with ${s} and slim 6.5mm winter-sleeve profile.`,
      },
      {
        subcategory: 'Minimalist Leather Dress Watch',
        nouns: ['Petite Italian Leather Watch', 'Emerald Sunburst Champagne Watch'],
        specTags: ['28mm Champagne Case · Saddle Leather', 'Sunburst Dial · Swiss Quartz'],
        images: [
          '/src/assets/images/catalog/women_14_petite_leather_watch.jpg',
          '/src/assets/images/catalog/style_watch_gold_emerald_dress.jpg',
        ],
        priceRange: [5499, 12999],
        sizes: ['One Size'],
        sizeRequired: false,
        material: 'Leather',
        secondaryMaterial: 'Stainless Steel',
        fits: ['Tailored'],
        colourPools: [['Espresso / Champagne Gold', 'Tan Leather / Silver', 'Burgundy / Rose Gold']],
        careDetails: ['Keep calfskin strap dry', '5 ATM water resistant'],
        descriptionTemplate: (n, s) =>
          `${n} crafted with ${s} and tool-free quick-release pins.`,
      },
      {
        subcategory: 'Rectangular Tank & Mesh Watches',
        nouns: ['Gold Art Deco Tank Watch', 'Charcoal Minimalist Mesh Watch'],
        specTags: ['Rectangular Champagne Tank · Black Leather', 'Matte Dial · Milanese Mesh'],
        images: [
          '/src/assets/images/catalog/style_watch_gold_tank_black.jpg',
          '/src/assets/images/catalog/style_watch_black_milanese_mesh.jpg',
        ],
        priceRange: [5999, 13999],
        sizes: ['One Size'],
        sizeRequired: false,
        material: 'Stainless Steel',
        secondaryMaterial: 'Leather',
        fits: ['Tailored'],
        colourPools: [['Black Leather / Matte Gunmetal', 'Espresso / Champagne Gold', 'Slate / Matte Steel']],
        careDetails: ['Store flat in padded watch case', '5 ATM splash resistant'],
        descriptionTemplate: (n, s) =>
          `${n} shaped with ${s} for understated evening elegance.`,
      },
    ],
    'Mufflers, Beanies & Gloves': [
      {
        subcategory: 'Plaid Blanket Scarf',
        nouns: ['Oversized Plaid Blanket Scarf', 'Camel Check Cashmere Muffler'],
        specTags: ['100% Brushed Tartan Cashmere · Oversized Wrap'],
        images: [
          '/src/assets/images/catalog/women_15_plaid_blanket_scarf.jpg',
          '/src/assets/images/catalog/style_acc_plaid_cashmere_muffler.jpg',
        ],
        priceRange: [1599, 3999],
        sizes: ['One Size'],
        sizeRequired: false,
        material: 'Cashmere',
        secondaryMaterial: 'Wool',
        fits: ['Oversized'],
        colourPools: [['Camel', 'Olive', 'Burgundy Wine', 'Charcoal']],
        careDetails: ['Hand wash cool or dry clean', 'Dry flat'],
        descriptionTemplate: (n, s) =>
          `${n} brushed in ${s} with generous shawl-width coverage.`,
      },
      {
        subcategory: 'Pashmina Shawl',
        nouns: ['Embroidered Cashmere Pashmina', 'Sage Herringbone Shawl Wrap'],
        specTags: ['100% Pashmina Cashmere · Hand-Knotted Tassels'],
        images: [
          '/src/assets/images/catalog/women_16_pashmina_shawl.jpg',
          '/src/assets/images/catalog/style_acc_sage_herringbone_shawl.jpg',
        ],
        priceRange: [2499, 4999],
        sizes: ['One Size'],
        sizeRequired: false,
        material: 'Cashmere',
        fits: ['Regular'],
        colourPools: [['Burgundy Wine', 'Olive', 'Ivory Cream', 'Midnight Navy']],
        careDetails: ['Dry clean only', 'Store folded in tissue'],
        descriptionTemplate: (n, s) =>
          `${n} woven with ${s} for weightless evening & winter drape.`,
      },
      {
        subcategory: 'Wool Beret & Beanies',
        nouns: ['Boiled Merino French Beret', 'Cable-Knit Pom-Pom Beanie', 'Chunky Ribbed Wool Beanie'],
        specTags: ['Boiled Merino Felt · Sculpted Crown', 'Soft Cable Merino · Faux-Fur Pom'],
        images: [
          '/src/assets/images/catalog/women_17_french_beret.jpg',
          '/src/assets/images/catalog/style_acc_cream_pompom_beanie.jpg',
          '/src/assets/images/catalog/style_acc_olive_ribbed_beanie.jpg',
        ],
        priceRange: [999, 2499],
        sizes: ['One Size'],
        sizeRequired: false,
        material: 'Merino Wool',
        fits: ['Regular'],
        colourPools: [['Charcoal', 'Cream Ivory', 'Olive', 'Burgundy Wine']],
        careDetails: ['Cold hand wash', 'Reshape when damp'],
        descriptionTemplate: (n, s) =>
          `${n} knitted with ${s} for wind-blocking crown warmth.`,
      },
      {
        subcategory: 'Gloves, Mittens & Merino Socks',
        nouns: ['Shearling Earmuffs & Mittens Set', 'Quilted Nappa Leather Gloves', 'Nordic Merino Boot Socks'],
        specTags: ['Shearling & Cable Knit Set', 'Cashmere-Lined Nappa Leather', '78% Merino Wool · Terry Cushion'],
        images: [
          '/src/assets/images/catalog/women_18_earmuffs_mittens.jpg',
          '/src/assets/images/catalog/style_acc_espresso_leather_gloves.jpg',
          '/src/assets/images/catalog/style_acc_burgundy_merino_socks.jpg',
        ],
        priceRange: [899, 3299],
        sizes: ['One Size'],
        sizeRequired: false,
        material: 'Leather',
        secondaryMaterial: 'Fleece',
        fits: ['Regular'],
        colourPools: [['Soft Cream', 'Espresso Brown', 'Burgundy Wine', 'Olive']],
        careDetails: ['Hand wash knit items cold', 'Condition leather lightly'],
        descriptionTemplate: (n, s) =>
          `${n} paired with ${s} for cozy frosted mornings.`,
      },
    ],
    'Bags, Belts & Winter Care': [
      {
        subcategory: 'Shearling Totes & Backpacks',
        nouns: ['Quilted Shearling Tote Bag', 'Pebbled Full-Grain Backpack', 'Suede-Flap Messenger Bag'],
        specTags: ['Diamond Shearling · Gold Chain', 'Full-Grain Pebbled Cowhide'],
        images: [
          '/src/assets/images/catalog/women_19_shearling_tote.jpg',
          '/src/assets/images/catalog/style_bag_black_leather_backpack.jpg',
          '/src/assets/images/catalog/style_bag_tan_canvas_messenger.jpg',
        ],
        priceRange: [3999, 13999],
        sizes: ['One Size'],
        sizeRequired: false,
        material: 'Leather',
        secondaryMaterial: 'Suede',
        fits: ['Regular'],
        colourPools: [['Camel Tan', 'Full-Grain Black', 'Cream Ivory', 'Espresso Brown']],
        careDetails: ['Store inside dust cover', 'Spot clean lining gently'],
        descriptionTemplate: (n, s) =>
          `${n} tailored with ${s} for structured winter carrying.`,
      },
      {
        subcategory: 'Waist & Coat Belts',
        nouns: ['Tailored Italian Waist Belt', 'Coiled Brass-Buckle Leather Belt'],
        specTags: ['Smooth Italian Calfskin · Champagne Gold Buckle'],
        images: [
          '/src/assets/images/catalog/women_20_waist_belt.jpg',
          '/src/assets/images/catalog/style_bag_espresso_brass_belt.jpg',
        ],
        priceRange: [1499, 3499],
        sizes: ['One Size'],
        sizeRequired: false,
        material: 'Leather',
        fits: ['Tailored'],
        colourPools: [['Espresso Brown', 'Jet Black', 'Camel', 'Burgundy Wine']],
        careDetails: ['Buff with dry flannel cloth', 'Hang flat'],
        descriptionTemplate: (n, s) =>
          `${n} sculpted with ${s} to cinch wool coats and knit dresses.`,
      },
      {
        subcategory: 'Winter Parfums & Care',
        nouns: ['Ambre Velours Winter EDP', 'Waxed Travel Cosmetic Pouch'],
        specTags: ['Eau de Parfum · Amber, Orris & Sandalwood', 'Waxed Canvas · Leather Loop'],
        images: [
          '/src/assets/images/catalog/women_21_amber_edp.jpg',
          '/src/assets/images/catalog/style_bag_olive_waxed_dopp.jpg',
        ],
        priceRange: [1799, 4999],
        sizes: ['One Size'],
        sizeRequired: false,
        material: 'Stainless Steel',
        fits: ['Regular'],
        colourPools: [['Camel Tan', 'Olive', 'Burgundy Wine', 'Soft Cream']],
        careDetails: ['Keep away from direct sunlight', 'Spot clean pouch'],
        descriptionTemplate: (n, s) =>
          `${n} formulated with ${s} for winter wardrobe care.`,
      },
    ],
  },

  Kids: {
    'Jackets & Coats': [
      {
        subcategory: 'Kids Bubble Puffer',
        nouns: ['Junior Hooded Bubble Puffer', 'Lofty Insulated Play Puffer'],
        specTags: ['Recycled Thermal Fill · Fleece-Lined Hood'],
        images: ['/src/assets/images/catalog/kids_01_bubble_puffer.jpg'],
        priceRange: [2199, 4499],
        sizes: ['2-3Y', '4-5Y', '6-7Y', '8-9Y', '10-12Y'],
        sizeRequired: true,
        material: 'Nylon',
        secondaryMaterial: 'Fleece',
        fits: ['Regular', 'Relaxed'],
        colourPools: [['Forest Olive', 'Mustard Gold', 'Deep Navy', 'Berry Red']],
        careDetails: ['Machine wash cold', 'Tumble dry low with tennis balls'],
        descriptionTemplate: (n, s) =>
          `${n} built with ${s}, soft chin guard, and name-tag label inside collar.`,
      },
      {
        subcategory: 'Quilted Hooded Parka',
        nouns: ['Girls Fur-Trim Quilted Parka', 'Olive Storm-Hood Junior Parka'],
        specTags: ['Water-Repellent Shell · Storm Placket'],
        images: [
          '/src/assets/images/catalog/kids_02_quilted_parka.jpg',
          '/src/assets/images/catalog/style_out_olive_hooded_parka.jpg',
        ],
        priceRange: [2499, 4999],
        sizes: ['2-3Y', '4-5Y', '6-7Y', '8-9Y', '10-12Y'],
        sizeRequired: true,
        material: 'Polyester',
        secondaryMaterial: 'Fleece',
        fits: ['Regular'],
        colourPools: [['Berry Red', 'Olive', 'Soft Cream', 'Midnight Navy']],
        careDetails: ['Detach fur trim before wash', 'Line dry'],
        descriptionTemplate: (n, s) =>
          `${n} engineered with ${s} for frosty school mornings.`,
      },
      {
        subcategory: 'Reversible Sherpa & Fleece Jackets',
        nouns: ['Reversible Teddy Sherpa Jacket', 'Junior Fleece Utility Windbreaker'],
        specTags: ['Dual-Sided Sherpa & Wind Shell', 'Windproof Ripstop · Soft Fleece Lining'],
        images: [
          '/src/assets/images/catalog/kids_03_reversible_sherpa.jpg',
          '/src/assets/images/catalog/style_out_tan_fleece_windbreaker.jpg',
        ],
        priceRange: [1999, 3899],
        sizes: ['2-3Y', '4-5Y', '6-7Y', '8-9Y', '10-12Y'],
        sizeRequired: true,
        material: 'Fleece',
        secondaryMaterial: 'Polyester',
        fits: ['Relaxed', 'Regular'],
        colourPools: [['Cream Ivory', 'Khaki Stone', 'Deep Navy', 'Olive']],
        careDetails: ['Machine wash cold delicate', 'Air dry flat'],
        descriptionTemplate: (n, s) =>
          `${n} crafted with ${s} for cozy unrestricted playground movement.`,
      },
      {
        subcategory: 'Mini Varsity & Corduroy Shacket',
        nouns: ['Mini Collegiate Varsity Bomber', 'Kids Corduroy Borg Trucker'],
        specTags: ['Soft Melton Wool · Easy Snap Front', '8-Wale Corduroy · Plush Fleece'],
        images: [
          '/src/assets/images/catalog/kids_04_mini_varsity.jpg',
          '/src/assets/images/catalog/style_out_tan_corduroy_trucker.jpg',
        ],
        priceRange: [2199, 4299],
        sizes: ['4-5Y', '6-7Y', '8-9Y', '10-12Y'],
        sizeRequired: true,
        material: 'Wool',
        secondaryMaterial: 'Cotton',
        fits: ['Regular'],
        colourPools: [['Deep Navy', 'Chestnut Tan', 'Forest Green', 'Berry Red']],
        careDetails: ['Cold gentle cycle', 'Lay flat to dry'],
        descriptionTemplate: (n, s) =>
          `${n} styled with ${s} and snap closures easy for small hands.`,
      },
      {
        subcategory: 'Snowsuits & Quilted Gilets',
        nouns: ['Toddler Padded Winter Snowsuit', 'Junior Quilted Layering Gilet'],
        specTags: ['Full-Zip Insulated One-Piece', '650-Fill Core Gilet · Water-Repellent'],
        images: [
          '/src/assets/images/catalog/kids_05_padded_snowsuit.jpg',
          '/src/assets/images/catalog/style_out_olive_gilet_vest.jpg',
        ],
        priceRange: [1799, 5499],
        sizes: ['2-3Y', '4-5Y', '6-7Y', '8-9Y', '10-12Y'],
        sizeRequired: true,
        material: 'Polyester',
        secondaryMaterial: 'Nylon',
        fits: ['Relaxed', 'Regular'],
        colourPools: [['Olive', 'Berry Red', 'Mustard Gold', 'Navy Blue']],
        careDetails: ['Machine wash cold', 'Tumble dry low'],
        descriptionTemplate: (n, s) =>
          `${n} designed with ${s} and draft-blocking elastic cuffs.`,
      },
    ],
    'Hoodies & Sweatshirts': [
      {
        subcategory: 'Kids Fleece Hoodie',
        nouns: ['Kids Brushed Fleece Hoodie', 'Full-Zip Junior Fleece Hoodie'],
        specTags: ['360 GSM Cotton Fleece · Safe No-Cord Hood'],
        images: [
          '/src/assets/images/catalog/kids_06_fleece_hoodie.jpg',
          '/src/assets/images/catalog/style_knit_olive_fullzip_hoodie.jpg',
        ],
        priceRange: [1199, 2499],
        sizes: ['2-3Y', '4-5Y', '6-7Y', '8-9Y', '10-12Y'],
        sizeRequired: true,
        material: 'Cotton',
        secondaryMaterial: 'Fleece',
        fits: ['Relaxed', 'Regular'],
        colourPools: [['Heather Grey', 'Olive', 'Deep Navy', 'Berry Red']],
        careDetails: ['Machine wash cold', 'Tumble dry low'],
        descriptionTemplate: (n, s) =>
          `${n} spun in ${s} with cord-free safety hood.`,
      },
      {
        subcategory: 'Teddy & Quarter-Zip Pullover',
        nouns: ['Cozy Teddy Sherpa Pullover', 'Junior Mock-Neck Quarter-Zip'],
        specTags: ['High-Pile Sherpa Fleece · Anti-Pinch Zip'],
        images: [
          '/src/assets/images/catalog/kids_08_teddy_pullover.jpg',
          '/src/assets/images/catalog/style_knit_charcoal_quarterzip.jpg',
        ],
        priceRange: [1399, 2699],
        sizes: ['2-3Y', '4-5Y', '6-7Y', '8-9Y', '10-12Y'],
        sizeRequired: true,
        material: 'Fleece',
        secondaryMaterial: 'Cotton',
        fits: ['Relaxed'],
        colourPools: [['Oatmeal Beige', 'Soft Cream', 'Olive', 'Charcoal Grey']],
        careDetails: ['Cold gentle machine wash', 'Air dry flat'],
        descriptionTemplate: (n, s) =>
          `${n} finished with ${s} for cozy classroom-to-park comfort.`,
      },
      {
        subcategory: 'Crewneck & Co-ord Sets',
        nouns: ['Junior Fleece Crewneck Sweatshirt', 'Kids Waffle Winter Pullover', 'Matched Fleece Hoodie Co-ord Set'],
        specTags: ['Soft Brushed Cotton · Ribbed Trim', 'Coordinated 2-Piece Fleece Set'],
        images: [
          '/src/assets/images/catalog/style_knit_forest_crewneck.jpg',
          '/src/assets/images/catalog/style_knit_burgundy_waffle_pullover.jpg',
          '/src/assets/images/catalog/style_knit_espresso_coord_set.jpg',
        ],
        priceRange: [1199, 2899],
        sizes: ['2-3Y', '4-5Y', '6-7Y', '8-9Y', '10-12Y'],
        sizeRequired: true,
        material: 'Cotton',
        secondaryMaterial: 'Fleece',
        fits: ['Relaxed', 'Regular'],
        colourPools: [['Forest Green', 'Burgundy Wine', 'Espresso Brown', 'Mustard Gold']],
        careDetails: ['Wash matching shades cold', 'Air dry'],
        descriptionTemplate: (n, s) =>
          `${n} tailored with ${s} and soft pre-shrunk cuffs.`,
      },
    ],
    'Sweaters & Knitwear': [
      {
        subcategory: 'Fair-Isle Knit',
        nouns: ['Kids Fair-Isle Merino Sweater', 'Nordic Holiday Jacquard Knit'],
        specTags: ['Itch-Free Cotton-Merino · Nordic Yoke'],
        images: [
          '/src/assets/images/catalog/kids_07_fair_isle_sweater.jpg',
          '/src/assets/images/catalog/style_knit_navy_fairisle.jpg',
        ],
        priceRange: [1399, 2799],
        sizes: ['2-3Y', '4-5Y', '6-7Y', '8-9Y', '10-12Y'],
        sizeRequired: true,
        material: 'Merino Wool',
        secondaryMaterial: 'Cotton',
        fits: ['Regular'],
        colourPools: [['Cream Ivory', 'Deep Navy', 'Forest Green', 'Berry Red']],
        careDetails: ['Gentle wool cycle 30°C', 'Dry flat'],
        descriptionTemplate: (n, s) =>
          `${n} knitted with ${s} for skin-gentle warmth.`,
      },
      {
        subcategory: 'Sweater Dress',
        nouns: ['Girls Ribbed Knit Sweater Dress', 'Pleated Merino Winter Dress'],
        specTags: ['Soft Ribbed Merino-Cotton · Flare Hem'],
        images: ['/src/assets/images/catalog/kids_09_sweater_dress.jpg'],
        priceRange: [1599, 2999],
        sizes: ['2-3Y', '4-5Y', '6-7Y', '8-9Y', '10-12Y'],
        sizeRequired: true,
        material: 'Cotton',
        secondaryMaterial: 'Merino Wool',
        fits: ['Regular'],
        colourPools: [['Berry Red', 'Soft Cream', 'Forest Olive', 'Deep Navy']],
        careDetails: ['Cold wash inside laundry bag', 'Dry flat'],
        descriptionTemplate: (n, s) =>
          `${n} woven with ${s} to pair with warm thermal tights.`,
      },
      {
        subcategory: 'Cardigans, Turtlenecks & Bouclé',
        nouns: ['Kids Cable Button Cardigan', 'Oatmeal Ribbed Turtleneck', 'Cloud Bouclé Junior Knit'],
        specTags: ['Soft Combed Yarn · Easy Button Placket'],
        images: [
          '/src/assets/images/catalog/style_knit_camel_cardigan.jpg',
          '/src/assets/images/catalog/style_knit_oatmeal_turtleneck.jpg',
          '/src/assets/images/catalog/style_knit_cream_boucle_crew.jpg',
        ],
        priceRange: [1299, 2899],
        sizes: ['2-3Y', '4-5Y', '6-7Y', '8-9Y', '10-12Y'],
        sizeRequired: true,
        material: 'Cotton',
        secondaryMaterial: 'Merino Wool',
        fits: ['Relaxed', 'Regular'],
        colourPools: [['Camel', 'Oatmeal Beige', 'Soft Cream', 'Olive']],
        careDetails: ['Cold wool wash', 'Dry flat'],
        descriptionTemplate: (n, s) =>
          `${n} crafted from ${s} with reinforced elbows for active play.`,
      },
    ],
    'Jeans, Trousers & Thermals': [
      {
        subcategory: 'Kids Fleece Joggers',
        nouns: ['Brushed Fleece Winter Jogger', 'Heavy Studio Play Sweatpant', 'Rib-Knit Junior Lounge Jogger'],
        specTags: ['Brushed Polar Lining · Elastic Waistband'],
        images: [
          '/src/assets/images/catalog/kids_10_fleece_joggers.jpg',
          '/src/assets/images/catalog/style_btm_charcoal_sweatpants.jpg',
          '/src/assets/images/catalog/style_btm_oatmeal_knit_joggers.jpg',
        ],
        priceRange: [999, 2199],
        sizes: ['2-3Y', '4-5Y', '6-7Y', '8-9Y', '10-12Y'],
        sizeRequired: true,
        material: 'Fleece',
        secondaryMaterial: 'Cotton',
        fits: ['Relaxed'],
        colourPools: [['Charcoal', 'Oatmeal Beige', 'Olive', 'Deep Navy']],
        careDetails: ['Machine wash cold', 'Tumble dry low'],
        descriptionTemplate: (n, s) =>
          `${n} built with ${s} and reinforced knees.`,
      },
      {
        subcategory: 'Kids Winter Jeans & Corduroy',
        nouns: ['Fleece-Backed Stretch Jean', 'Raw Indigo Thermal Kids Jean', 'Burgundy Corduroy Play Pant'],
        specTags: ['Fleece-Lined Denim · Adjustable Waist Tab'],
        images: [
          '/src/assets/images/catalog/kids_11_winter_jeans.jpg',
          '/src/assets/images/catalog/style_btm_indigo_selvedge_jeans.jpg',
          '/src/assets/images/catalog/style_btm_burgundy_corduroy_pants.jpg',
        ],
        priceRange: [1299, 2499],
        sizes: ['2-3Y', '4-5Y', '6-7Y', '8-9Y', '10-12Y'],
        sizeRequired: true,
        material: 'Denim',
        secondaryMaterial: 'Cotton',
        fits: ['Regular'],
        colourPools: [['Washed Indigo', 'Raw Indigo', 'Burgundy Wine', 'Charcoal']],
        careDetails: ['Wash cold inside out', 'Line dry'],
        descriptionTemplate: (n, s) =>
          `${n} tailored with ${s} and inner button-elastic waistbands.`,
      },
      {
        subcategory: 'Kids Thermal Innerwear',
        nouns: ['Waffle Cotton-Merino Thermal Set', 'Olive Base-Layer Winter Set'],
        specTags: ['Tag-Free Thermal Waffle · Flatlock Seams'],
        images: ['/src/assets/images/catalog/kids_12_thermal_set.jpg'],
        priceRange: [999, 1899],
        sizes: ['2-3Y', '4-5Y', '6-7Y', '8-9Y', '10-12Y'],
        sizeRequired: true,
        material: 'Cotton',
        secondaryMaterial: 'Merino Wool',
        fits: ['Slim'],
        colourPools: [['Olive', 'Soft Cream', 'Charcoal Grey', 'Deep Navy']],
        careDetails: ['Machine wash gentle', 'Dry flat'],
        descriptionTemplate: (n, s) =>
          `${n} spun in ${s} for gentle all-day heat retention.`,
      },
    ],
    'Shoes & Winter Boots': [
      {
        subcategory: 'Kids Snow Boots',
        nouns: ['Velcro Faux-Fur Snow Boot', 'Berry Waterproof Quilted Boot', 'Tall Shearling Junior Boot'],
        specTags: ['Dual Velcro Straps · Faux-Shearling Lining', 'Waterproof Mudguard · Non-Slip Lug'],
        images: [
          '/src/assets/images/catalog/kids_13_velcro_snow_boots.jpg',
          '/src/assets/images/catalog/style_shoe_kids_berry_velcro_boots.jpg',
          '/src/assets/images/catalog/style_shoe_chestnut_shearling_tall.jpg',
        ],
        priceRange: [1899, 3499],
        sizes: ['UK 1', 'UK 2', 'UK 3', 'UK 4', 'UK 5'],
        sizeRequired: true,
        material: 'Suede',
        secondaryMaterial: 'Fleece',
        fits: ['Regular'],
        colourPools: [['Chestnut Tan', 'Berry Red', 'Deep Navy', 'Olive']],
        careDetails: ['Brush dry mud after snow play', 'Air dry naturally'],
        descriptionTemplate: (n, s) =>
          `${n} built for easy independent dressing with ${s}.`,
      },
      {
        subcategory: 'High-Top Sneakers',
        nouns: ['Fleece-Lined Junior High-Top', 'Navy Suede Fleece High-Top', 'Cream Court Winter Sneaker'],
        specTags: ['Water-Resistant Upper · Plush Collar'],
        images: [
          '/src/assets/images/catalog/kids_14_hightop_sneakers.jpg',
          '/src/assets/images/catalog/style_shoe_kids_navy_hightop_boots.jpg',
          '/src/assets/images/catalog/style_shoe_cream_hightop_sneakers.jpg',
        ],
        priceRange: [1799, 3299],
        sizes: ['UK 1', 'UK 2', 'UK 3', 'UK 4', 'UK 5'],
        sizeRequired: true,
        material: 'Suede',
        secondaryMaterial: 'Fleece',
        fits: ['Regular'],
        colourPools: [['Deep Navy', 'Cream Ivory', 'Olive', 'Charcoal']],
        careDetails: ['Wipe cupsole clean', 'Brush suede softly'],
        descriptionTemplate: (n, s) =>
          `${n} pairing sneaker agility with ${s}.`,
      },
      {
        subcategory: 'Hiking Boots & Plush Slippers',
        nouns: ['Junior Alpine Hiking Boot', 'Plush Wool Cabin Mule Slipper'],
        specTags: ['Grippy Rubber Tread · Thermal Footbed', 'Merino Wool Pile · Non-Slip Sole'],
        images: [
          '/src/assets/images/catalog/style_shoe_olive_hiking_boots.jpg',
          '/src/assets/images/catalog/style_shoe_cream_mule_slippers.jpg',
        ],
        priceRange: [1499, 3299],
        sizes: ['UK 1', 'UK 2', 'UK 3', 'UK 4', 'UK 5'],
        sizeRequired: true,
        material: 'Fleece',
        secondaryMaterial: 'Suede',
        fits: ['Regular', 'Relaxed'],
        colourPools: [['Olive', 'Soft Cream', 'Mustard Gold', 'Chestnut Tan']],
        careDetails: ['Spot clean gently', 'Air dry'],
        descriptionTemplate: (n, s) =>
          `${n} crafted with ${s} for frosty outdoor trails and cozy mornings indoors.`,
      },
    ],
    Watches: [
      {
        subcategory: 'Kids Digital Sport Watch',
        nouns: ['Shock-Guard Digital Sport Watch', 'Mustard-Olive Adventure Watch'],
        specTags: ['50M Water Resistant · EL Backlight · Alarm'],
        images: [
          '/src/assets/images/catalog/kids_15_digital_sport_watch.jpg',
          '/src/assets/images/catalog/style_watch_kids_olive_digital.jpg',
        ],
        priceRange: [1299, 2499],
        sizes: ['One Size'],
        sizeRequired: false,
        material: 'Polyester',
        fits: ['Regular'],
        colourPools: [['Olive', 'Mustard Gold', 'Midnight Navy', 'Berry Red']],
        careDetails: ['Rinse gently after outdoor play', '5 ATM waterproof'],
        descriptionTemplate: (n, s) =>
          `${n} engineered with ${s} and impact-buffered resin bezel.`,
      },
      {
        subcategory: 'Kids Analog Watch',
        nouns: ['Time-Teacher Analog Watch', 'Striped Nylon Junior Field Watch'],
        specTags: ['Easy-Read Numerals · Woven Nylon Strap'],
        images: [
          '/src/assets/images/catalog/kids_16_analog_learning_watch.jpg',
          '/src/assets/images/catalog/style_watch_kids_navy_analog.jpg',
        ],
        priceRange: [1199, 2299],
        sizes: ['One Size'],
        sizeRequired: false,
        material: 'Stainless Steel',
        secondaryMaterial: 'Nylon',
        fits: ['Regular'],
        colourPools: [['Navy Blue', 'Camel Tan', 'Olive', 'Mustard Gold']],
        careDetails: ['Splash resistant 3–5 ATM', 'Spot clean woven strap'],
        descriptionTemplate: (n, s) =>
          `${n} designed for young learners with ${s}.`,
      },
      {
        subcategory: 'Junior Tactical & Dress Watches',
        nouns: ['Junior Olive Canvas Field Watch', 'Junior Petite Cream Watch'],
        specTags: ['Scratch-Resistant Lens · Kid-Sized Strap'],
        images: [
          '/src/assets/images/catalog/style_watch_matte_tactical_olive.jpg',
          '/src/assets/images/catalog/style_watch_cream_rosegold_petite.jpg',
        ],
        priceRange: [1499, 2599],
        sizes: ['One Size'],
        sizeRequired: false,
        material: 'Stainless Steel',
        fits: ['Regular'],
        colourPools: [['Olive', 'Tan Leather / Silver', 'Slate / Matte Steel']],
        careDetails: ['Wipe bezel dry', 'Adjustable strap fits ages 6–12'],
        descriptionTemplate: (n, s) =>
          `${n} scaled comfortably with ${s}.`,
      },
    ],
    'Mufflers, Beanies & Gloves': [
      {
        subcategory: 'Pom-Pom Beanie & Earflap Hats',
        nouns: ['Pom-Pom Beanie & Neck Warmer', 'Fleece Earflap Winter Hat', 'Cream Cable Pom-Pom Beanie'],
        specTags: ['Soft Ribbed Merino · Microfleece Lining'],
        images: [
          '/src/assets/images/catalog/kids_17_pompom_beanie_warmer.jpg',
          '/src/assets/images/catalog/style_acc_kids_earflap_hat.jpg',
          '/src/assets/images/catalog/style_acc_cream_pompom_beanie.jpg',
        ],
        priceRange: [799, 1499],
        sizes: ['One Size'],
        sizeRequired: false,
        material: 'Merino Wool',
        secondaryMaterial: 'Fleece',
        fits: ['Regular'],
        colourPools: [['Mustard Gold', 'Soft Cream', 'Berry Red', 'Olive']],
        careDetails: ['Gentle cold wash in mesh bag', 'Fluff pom-pom dry'],
        descriptionTemplate: (n, s) =>
          `${n} knitted with ${s} for snug ear protection.`,
      },
      {
        subcategory: 'Snow Mittens & Merino Socks',
        nouns: ['String-Connected Snow Mitten', 'Waterproof Padded Ski Mitten', 'Nordic Junior Merino Socks'],
        specTags: ['Waterproof Ripstop · Anti-Loss Cord', '78% Merino Wool · Terry Cushion'],
        images: [
          '/src/assets/images/catalog/kids_18_snow_mittens.jpg',
          '/src/assets/images/catalog/style_acc_black_snow_mittens.jpg',
          '/src/assets/images/catalog/style_acc_burgundy_merino_socks.jpg',
        ],
        priceRange: [699, 1599],
        sizes: ['One Size'],
        sizeRequired: false,
        material: 'Nylon',
        secondaryMaterial: 'Fleece',
        fits: ['Regular'],
        colourPools: [['Olive', 'Full-Grain Black', 'Burgundy Wine', 'Berry Red']],
        careDetails: ['Air dry mittens upright', 'Gentle wash'],
        descriptionTemplate: (n, s) =>
          `${n} built with ${s} for frost-proof winter play.`,
      },
      {
        subcategory: 'Ribbed Beanies & Plaid Scarves',
        nouns: ['Junior Ribbed Wool Beanie', 'Kids Check Cashmere Muffler'],
        specTags: ['Zero-Itch Merino Knit', 'Soft Brushed Wool Muffler'],
        images: [
          '/src/assets/images/catalog/style_acc_olive_ribbed_beanie.jpg',
          '/src/assets/images/catalog/style_acc_plaid_cashmere_muffler.jpg',
        ],
        priceRange: [799, 1699],
        sizes: ['One Size'],
        sizeRequired: false,
        material: 'Merino Wool',
        fits: ['Regular'],
        colourPools: [['Olive', 'Camel', 'Deep Navy', 'Berry Red']],
        careDetails: ['Cold hand wash', 'Dry flat'],
        descriptionTemplate: (n, s) =>
          `${n} made with ${s} for gentle warmth.`,
      },
    ],
    'Bags, Belts & Winter Care': [
      {
        subcategory: 'Kids Backpacks & Fleece Pouches',
        nouns: ['Insulated Mini Winter Backpack', 'Sherpa Fleece Crossbody Pouch', 'Junior Canvas Messenger Bag'],
        specTags: ['Water-Resistant Nylon · Padded Straps', 'Plush Sherpa · Easy-Zip Tabs'],
        images: [
          '/src/assets/images/catalog/kids_19_winter_backpack.jpg',
          '/src/assets/images/catalog/kids_20_fleece_pouch.jpg',
          '/src/assets/images/catalog/style_bag_tan_canvas_messenger.jpg',
        ],
        priceRange: [1099, 2899],
        sizes: ['One Size'],
        sizeRequired: false,
        material: 'Nylon',
        secondaryMaterial: 'Fleece',
        fits: ['Regular'],
        colourPools: [['Olive', 'Deep Navy', 'Mustard Gold', 'Berry Red']],
        careDetails: ['Wipe clean with damp cloth', 'Name pocket inside'],
        descriptionTemplate: (n, s) =>
          `${n} built with ${s} for school days and snow trips.`,
      },
      {
        subcategory: 'Winter Care & Travel Kits',
        nouns: ['Botanical Winter Balm Care Tin', 'Waxed Canvas Travel Wash Kit'],
        specTags: ['Shea Butter & Calendula · Fragrance-Free', 'Waxed Canvas · Wipe-Clean Lining'],
        images: [
          '/src/assets/images/catalog/kids_21_botanical_balm.jpg',
          '/src/assets/images/catalog/style_bag_olive_waxed_dopp.jpg',
        ],
        priceRange: [799, 1999],
        sizes: ['One Size'],
        sizeRequired: false,
        material: 'Cotton',
        fits: ['Regular'],
        colourPools: [['Soft Cream', 'Olive', 'Mustard Gold', 'Camel Tan']],
        careDetails: ['Store tin cool and closed', 'Spot clean canvas'],
        descriptionTemplate: (n, s) =>
          `${n} curated with ${s} for cold-weather comfort.`,
      },
    ],
  },
};

export function generateBagsBeltsCareSeeds(startOrder: number): Product[] {
  return [
    makeProduct({
      id: 'men-19',
      slug: 'men-full-grain-leather-weekender',
      name: 'Full-Grain Leather Weekender Bag',
      department: 'Men',
      category: 'Bags, Belts & Winter Care',
      subcategory: 'Leather Weekender & Backpacks',
      specTag: 'Full-Grain Tuscan Cowhide · Solid Brass Hardware',
      badge: 'Winter Edit',
      rating: 4.9,
      reviewCount: 146,
      price: 12999,
      originalPrice: 14999,
      description:
        'Carry-on winter duffle handcrafted from thick vegetable-tanned espresso leather with cotton herringbone lining and detachable shoulder strap.',
      careDetails: ['Condition leather annually with neutral balm', 'Store stuffed in cotton dust bag'],
      sizes: ['One Size'],
      sizeRequired: false,
      colours: ['Espresso Brown', 'Full-Grain Black', 'Chestnut Tan', 'Dark Chocolate'],
      material: 'Leather',
      secondaryMaterial: 'Cotton',
      fit: 'Regular',
      image: '/src/assets/images/catalog/men_19_leather_weekender.jpg',
      featured: true,
      releaseOrder: startOrder + 9,
    }),
    makeProduct({
      id: 'men-20',
      slug: 'men-bridle-leather-garrison-belt',
      name: 'Bridle Leather Garrison Belt',
      department: 'Men',
      category: 'Bags, Belts & Winter Care',
      subcategory: 'Bridle Leather Belts',
      specTag: '4mm Bridle Hide · Brushed Steel Buckle',
      badge: 'Best Seller',
      rating: 4.7,
      reviewCount: 194,
      price: 2299,
      description:
        'Heavy-duty 38mm winter belt cut from single-bend bridle leather with burnished edges and solid brushed steel roller buckle.',
      careDetails: ['Hang flat from buckle', 'Condition hide lightly twice a year'],
      sizes: ['S', 'M', 'L', 'XL'],
      colours: ['Chestnut Tan', 'Dark Chocolate', 'Full-Grain Black', 'Espresso Brown'],
      material: 'Leather',
      secondaryMaterial: 'Stainless Steel',
      fit: 'Regular',
      image: '/src/assets/images/catalog/men_20_bridle_belt.jpg',
      releaseOrder: startOrder + 8,
    }),
    makeProduct({
      id: 'men-21',
      slug: 'men-bois-fume-winter-edp',
      name: 'Bois Fumé Smoked Cedar EDP (100ml)',
      department: 'Men',
      category: 'Bags, Belts & Winter Care',
      subcategory: 'Winter Eau de Parfum',
      specTag: 'Eau de Parfum · Smoked Cedar, Vetiver & Cardamom',
      badge: 'Limited Edition',
      rating: 4.8,
      reviewCount: 128,
      price: 3999,
      originalPrice: 4499,
      description:
        'Concentrated cold-weather eau de parfum blending smoked Atlas cedarwood, warm cardamom spice, Haitian vetiver, and dry amber.',
      careDetails: ['Store away from sunlight', 'Apply to pulse points from 15cm'],
      sizes: ['One Size'],
      sizeRequired: false,
      colours: ['Olive', 'Espresso Brown', 'Jet Black', 'Camel'],
      material: 'Stainless Steel',
      fit: 'Regular',
      image: '/src/assets/images/catalog/men_21_smoked_edp.jpg',
      newArrival: true,
      releaseOrder: startOrder + 7,
    }),
    makeProduct({
      id: 'women-19',
      slug: 'women-quilted-shearling-tote-bag',
      name: 'Quilted Shearling Tote Bag',
      department: 'Women',
      category: 'Bags, Belts & Winter Care',
      subcategory: 'Shearling Totes & Backpacks',
      specTag: 'Diamond-Quilted Shearling · Chain-Leather Strap',
      badge: 'Best Seller',
      rating: 4.9,
      reviewCount: 218,
      price: 5999,
      originalPrice: 6899,
      description:
        'Structured diamond-quilted camel shearling carryall featuring rolled top handles and champagne-gold chain straps.',
      careDetails: ['Brush shearling nap lightly', 'Keep upright inside dust cover'],
      sizes: ['One Size'],
      sizeRequired: false,
      colours: ['Camel Tan', 'Cream Ivory', 'Espresso Brown', 'Jet Black'],
      material: 'Fleece',
      secondaryMaterial: 'Leather',
      fit: 'Regular',
      image: '/src/assets/images/catalog/women_19_shearling_tote.jpg',
      featured: true,
      releaseOrder: startOrder + 6,
    }),
    makeProduct({
      id: 'women-20',
      slug: 'women-italian-leather-waist-belt',
      name: 'Tailored Italian Leather Waist Belt',
      department: 'Women',
      category: 'Bags, Belts & Winter Care',
      subcategory: 'Waist & Coat Belts',
      specTag: 'Smooth Calfskin · Champagne Gold Buckle',
      badge: 'Winter Edit',
      rating: 4.7,
      reviewCount: 141,
      price: 1999,
      description:
        'Slim waist belt designed to cinch belted wool coats and high-waisted winter trousers with a sculpted rounded gold-tone buckle.',
      careDetails: ['Wipe leather clean with soft dry cloth', 'Store flat'],
      sizes: ['XS', 'S', 'M', 'L'],
      colours: ['Espresso Brown', 'Jet Black', 'Camel', 'Burgundy Wine'],
      material: 'Leather',
      fit: 'Tailored',
      image: '/src/assets/images/catalog/women_20_waist_belt.jpg',
      releaseOrder: startOrder + 5,
    }),
    makeProduct({
      id: 'women-21',
      slug: 'women-ambre-velours-winter-edp',
      name: 'Ambre Velours Winter EDP (100ml)',
      department: 'Women',
      category: 'Bags, Belts & Winter Care',
      subcategory: 'Winter Parfums & Care',
      specTag: 'Eau de Parfum · Warm Amber, Orris & Sandalwood',
      badge: 'New Arrival',
      rating: 4.9,
      reviewCount: 175,
      price: 4299,
      originalPrice: 4799,
      description:
        'Velvety winter fragrance pairing frosted Florentine orris, spun vanilla resin, and creamy sandalwood in an amber apothecary bottle.',
      careDetails: ['Keep cool away from sunlight', 'External cosmetic use only'],
      sizes: ['One Size'],
      sizeRequired: false,
      colours: ['Camel Tan', 'Burgundy Wine', 'Soft Cream', 'Espresso Brown'],
      material: 'Stainless Steel',
      fit: 'Regular',
      image: '/src/assets/images/catalog/women_21_amber_edp.jpg',
      newArrival: true,
      releaseOrder: startOrder + 4,
    }),
    makeProduct({
      id: 'kids-19',
      slug: 'kids-insulated-winter-backpack',
      name: 'Insulated Mini Winter Backpack',
      department: 'Kids',
      category: 'Bags, Belts & Winter Care',
      subcategory: 'Kids Backpacks & Fleece Pouches',
      specTag: 'Water-Resistant Quilted Nylon · Padded Straps',
      badge: 'Best Seller',
      rating: 4.8,
      reviewCount: 187,
      price: 1899,
      originalPrice: 2199,
      description:
        'Lightweight quilted olive and mustard-gold winter daypack with insulated front snack pocket and ergonomic padded straps.',
      careDetails: ['Wipe exterior clean with damp cloth', 'Air dry completely'],
      sizes: ['One Size'],
      sizeRequired: false,
      colours: ['Olive', 'Mustard Gold', 'Deep Navy', 'Berry Red'],
      material: 'Nylon',
      fit: 'Regular',
      image: '/src/assets/images/catalog/kids_19_winter_backpack.jpg',
      featured: true,
      releaseOrder: startOrder + 3,
    }),
    makeProduct({
      id: 'kids-20',
      slug: 'kids-fleece-crossbody-pouch',
      name: 'Sherpa Fleece Crossbody Pouch',
      department: 'Kids',
      category: 'Bags, Belts & Winter Care',
      subcategory: 'Kids Backpacks & Fleece Pouches',
      specTag: 'Plush Sherpa Fleece · Quick-Adjust Strap',
      badge: 'Winter Edit',
      rating: 4.7,
      reviewCount: 112,
      price: 1199,
      description:
        'Cozy navy sherpa crossbody pouch sized for kids gloves and winter essentials with chunky easy-pull zippers.',
      careDetails: ['Gentle cold wash inside laundry bag', 'Air dry flat'],
      sizes: ['One Size'],
      sizeRequired: false,
      colours: ['Deep Navy', 'Olive', 'Berry Red', 'Soft Cream'],
      material: 'Fleece',
      secondaryMaterial: 'Nylon',
      fit: 'Regular',
      image: '/src/assets/images/catalog/kids_20_fleece_pouch.jpg',
      releaseOrder: startOrder + 2,
    }),
    makeProduct({
      id: 'kids-21',
      slug: 'kids-botanical-winter-balm-tin',
      name: 'Botanical Winter Balm Care Set',
      department: 'Kids',
      category: 'Bags, Belts & Winter Care',
      subcategory: 'Winter Care & Travel Kits',
      specTag: 'Shea Butter, Beeswax & Calendula · Fragrance-Free',
      badge: 'New Arrival',
      rating: 4.9,
      reviewCount: 204,
      price: 899,
      description:
        'Pocketable cream metal travel tin housing a cold-weather barrier balm crafted to protect cheeks, hands, and lips against frosty wind.',
      careDetails: ['Apply before outdoor snow play', 'Close tin lid securely'],
      sizes: ['One Size'],
      sizeRequired: false,
      colours: ['Soft Cream', 'Olive', 'Mustard Gold', 'Camel Tan'],
      material: 'Cotton',
      fit: 'Regular',
      image: '/src/assets/images/catalog/kids_21_botanical_balm.jpg',
      newArrival: true,
      releaseOrder: startOrder + 1,
    }),
  ];
}

/**
 * Generates the complete 720-product ANSHE catalog (240 Men + 240 Women + 240 Kids)
 * with strict anti-repeat image tracking and round-robin category/department interleaving.
 */
export function generateMallCatalog(seedProducts: Product[]): Product[] {
  const rng = createRng(20261214);
  const allProducts: Product[] = seedProducts.map((p) => ({ ...p }));
  const usedNames = new Set(seedProducts.map((p) => p.name.toLowerCase()));
  const usedSlugs = new Set(seedProducts.map((p) => p.slug));

  const departments: ProductDepartment[] = ['Men', 'Women', 'Kids'];

  // Track image usage counts & recent images per (dept, cat) to eliminate adjacent repeats
  const imageUsageCount = new Map<string, number>();
  const recentDeptCatImages = new Map<string, string[]>();

  for (const seed of allProducts) {
    imageUsageCount.set(
      seed.primaryImage,
      (imageUsageCount.get(seed.primaryImage) ?? 0) + 1,
    );
    const key = `${seed.departments[0]}::${seed.category}`;
    const rec = recentDeptCatImages.get(key) ?? [];
    rec.push(seed.primaryImage);
    recentDeptCatImages.set(key, rec);
  }

  // Track sequence numbers and per-(dept, cat) remaining counts
  const deptSeq: Record<ProductDepartment, number> = {
    Men: allProducts.filter((p) => p.departments.includes('Men')).length,
    Women: allProducts.filter((p) => p.departments.includes('Women')).length,
    Kids: allProducts.filter((p) => p.departments.includes('Kids')).length,
  };

  const deptCatDone: Record<string, number> = {};
  const deptCatNeeded: Record<string, number> = {};

  for (const dept of departments) {
    for (const cat of CORE_CATEGORIES_ORDER) {
      const existing = allProducts.filter(
        (p) => p.departments.includes(dept) && p.category === cat,
      ).length;
      deptCatDone[`${dept}::${cat}`] = 0;
      deptCatNeeded[`${dept}::${cat}`] = Math.max(0, CATEGORY_TARGETS[cat] - existing);
    }
  }

  // Re-assign interleaved releaseOrder to flagship seeds so they appear spread across categories
  // instead of dumping one category at a time.
  const seedBuckets = new Map<string, Product[]>();
  for (const seed of allProducts) {
    const key = `${seed.departments[0]}::${seed.category}`;
    const arr = seedBuckets.get(key) ?? [];
    arr.push(seed);
    seedBuckets.set(key, arr);
  }

  let seedRank = 5000;
  const maxSeedDepth = Math.max(
    ...Array.from(seedBuckets.values()).map((a) => a.length),
    1,
  );
  for (let round = 0; round < maxSeedDepth; round++) {
    for (let catIdx = 0; catIdx < CORE_CATEGORIES_ORDER.length; catIdx++) {
      const cat = CORE_CATEGORIES_ORDER[catIdx];
      for (let dIdx = 0; dIdx < departments.length; dIdx++) {
        const dept = departments[(dIdx + round + catIdx) % departments.length];
        const bucket = seedBuckets.get(`${dept}::${cat}`);
        if (bucket && bucket[round]) {
          bucket[round].releaseOrder = seedRank;
          // Ensure every category's first seed is featured so Page 1 shows all categories & silhouettes
          if (round === 0) {
            bucket[round].featured = true;
          }
          seedRank -= 1;
        }
      }
    }
  }

  // Round-robin wave generation across (slot, category, department)
  // so generated releaseOrder interleaves all 8 categories and 3 departments evenly.
  const maxNeededPerCat = Math.max(...Object.values(deptCatNeeded), 0);
  let releaseRank = 4500;

  for (let wave = 0; wave < maxNeededPerCat; wave++) {
    for (let catIdx = 0; catIdx < CORE_CATEGORIES_ORDER.length; catIdx++) {
      const cat = CORE_CATEGORIES_ORDER[catIdx];
      for (let dIdx = 0; dIdx < departments.length; dIdx++) {
        const dept = departments[(dIdx + wave) % departments.length];
        const key = `${dept}::${cat}`;
        const done = deptCatDone[key] ?? 0;
        const needed = deptCatNeeded[key] ?? 0;
        if (done >= needed) continue;

        deptCatDone[key] = done + 1;
        deptSeq[dept] += 1;
        const seqIndex = deptSeq[dept];
        releaseRank -= 1;

        const blueprints = DEPARTMENT_BLUEPRINTS[dept][cat];
        // Strictly cycle blueprints one by one so adjacent items in (dept, cat) are always DIFFERENT styles
        const bp = blueprints[(done + dIdx) % blueprints.length];

        const noun =
          bp.nouns[Math.floor(done / blueprints.length) % bp.nouns.length];
        const prefix =
          SERIES_PREFIXES[
            (seqIndex * 7 + done * 5 + catIdx * 3) % SERIES_PREFIXES.length
          ];
        const suffix =
          EDITION_SUFFIXES[(done + seqIndex + catIdx) % EDITION_SUFFIXES.length];

        let candidateName = `${prefix} ${noun}`;
        if (usedNames.has(candidateName.toLowerCase())) {
          candidateName = `${prefix} ${noun} ${suffix}`;
        }
        let guard = 2;
        while (usedNames.has(candidateName.toLowerCase())) {
          candidateName = `${prefix} ${noun} ${suffix} ${guard}`;
          guard += 1;
        }
        usedNames.add(candidateName.toLowerCase());

        const deptLower = dept.toLowerCase();
        const idNum = String(seqIndex).padStart(2, '0');
        const id = `${deptLower}-${idNum}`;
        let slug = `${deptLower}-${candidateName
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-|-$/g, '')}`;
        if (usedSlugs.has(slug)) {
          slug = `${slug}-${idNum}`;
        }
        usedSlugs.add(slug);

        // Strict Anti-Repeat Image Selection:
        // Pick the candidate image inside this style's pool that wasn't recently used in (dept, cat)
        // and has the lowest global usage count so all studio assets get balanced visibility.
        const recent = recentDeptCatImages.get(key) ?? [];
        const allCatImages = Array.from(
          new Set(blueprints.flatMap((b) => b.images)),
        );
        const lastOne = recent[recent.length - 1];
        const recentWindow = recent.slice(-Math.min(allCatImages.length - 1, 6));

        const sortedCandidates = [...bp.images].sort((a, b) => {
          const aRecent = recentWindow.includes(a) ? 1 : 0;
          const bRecent = recentWindow.includes(b) ? 1 : 0;
          if (aRecent !== bRecent) return aRecent - bRecent;
          return (imageUsageCount.get(a) ?? 0) - (imageUsageCount.get(b) ?? 0);
        });

        let chosenImage = sortedCandidates[0];
        // Safety fallback: if a single-image blueprint collided with immediate predecessor, borrow an unused style image
        if (chosenImage === lastOne) {
          const alt = allCatImages.find((img) => !recentWindow.includes(img));
          if (alt) chosenImage = alt;
        }

        imageUsageCount.set(
          chosenImage,
          (imageUsageCount.get(chosenImage) ?? 0) + 1,
        );
        recent.push(chosenImage);
        recentDeptCatImages.set(key, recent);

        const specTag = bp.specTags[(done + seqIndex) % bp.specTags.length];
        const [minP, maxP] = bp.priceRange;
        const rawPrice = minP + rng() * (maxP - minP);
        const price = Math.max(
          699,
          Math.min(18999, Math.round(rawPrice / 100) * 100 - 1),
        );
        const hasDiscount = rng() > 0.56;
        const originalPrice = hasDiscount
          ? Math.min(
              18999,
              Math.round((price * (1.14 + rng() * 0.12)) / 100) * 100 - 1,
            )
          : undefined;

        const basePool = bp.colourPools[(done + seqIndex) % bp.colourPools.length];
        const rotateBy = (done + Math.floor(rng() * basePool.length)) % basePool.length;
        const rotatedColours = [
          ...basePool.slice(rotateBy),
          ...basePool.slice(0, rotateBy),
        ].slice(
          0,
          basePool.length >= 4 ? (rng() > 0.25 ? 4 : 3) : basePool.length,
        );

        const fit = bp.fits[(done + seqIndex) % bp.fits.length];
        const rating = Number((4.1 + rng() * 0.8).toFixed(1));
        const reviewCount = Math.floor(28 + rng() * 612);

        const badgeRoll = rng();
        const badge: ProductBadge =
          badgeRoll > 0.84
            ? 'Best Seller'
            : badgeRoll > 0.62
              ? 'New Arrival'
              : badgeRoll > 0.45
                ? 'Limited Edition'
                : 'Winter Edit';

        // Mark 1 varied wave of generated items per dept as featured so Page 1 showcases all sub-styles
        const featured = wave === 0;
        const newArrival = badge === 'New Arrival';
        const inStock = rng() > 0.04;

        allProducts.push(
          makeProduct({
            id,
            slug,
            styleCode: `ANS-${dept[0]}-${cat.slice(0, 2).toUpperCase()}-${String(
              seqIndex,
            ).padStart(3, '0')}`,
            name: candidateName,
            department: dept,
            category: cat,
            subcategory: bp.subcategory,
            specTag,
            badge,
            rating,
            reviewCount,
            winterEssential: true,
            price,
            originalPrice,
            description: bp.descriptionTemplate(
              candidateName,
              specTag,
              bp.material,
            ),
            careDetails: bp.careDetails,
            sizes: bp.sizes,
            sizeRequired: bp.sizeRequired,
            colours: rotatedColours,
            material: bp.material,
            secondaryMaterial: bp.secondaryMaterial,
            fit,
            inStock,
            image: chosenImage,
            featured,
            newArrival,
            releaseOrder: releaseRank,
          }),
        );
      }
    }
  }

  return allProducts;
}
