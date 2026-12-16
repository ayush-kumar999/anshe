export type ProductDepartment = 'Men' | 'Women' | 'Kids';
export type MallDepartmentFilter = 'All' | ProductDepartment;

export type ProductCategory =
  | 'Jackets & Coats'
  | 'Hoodies & Sweatshirts'
  | 'Sweaters & Knitwear'
  | 'Jeans, Trousers & Thermals'
  | 'Shoes & Winter Boots'
  | 'Watches'
  | 'Mufflers, Beanies & Gloves'
  | 'Bags, Belts & Winter Care';

export type FilterCategory = ProductCategory | 'Winter Essentials';

export type ProductBadge =
  | 'Best Seller'
  | 'New Arrival'
  | 'Winter Edit'
  | 'Limited Edition';

export type ProductSize =
  | 'XS'
  | 'S'
  | 'M'
  | 'L'
  | 'XL'
  | 'XXL'
  | '2-3Y'
  | '4-5Y'
  | '6-7Y'
  | '8-9Y'
  | '10-12Y'
  | 'UK 1'
  | 'UK 2'
  | 'UK 3'
  | 'UK 4'
  | 'UK 5'
  | 'UK 6'
  | 'UK 7'
  | 'UK 8'
  | 'UK 9'
  | 'UK 10'
  | 'UK 11'
  | 'One Size';

export type ProductColourName =
  | 'Jet Black'
  | 'Full-Grain Black'
  | 'Washed Black'
  | 'Charcoal'
  | 'Charcoal Grey'
  | 'Washed Charcoal'
  | 'Espresso Brown'
  | 'Dark Chocolate'
  | 'Chestnut Tan'
  | 'Camel Tan'
  | 'Camel'
  | 'Sand Suede'
  | 'Oatmeal Beige'
  | 'Khaki Stone'
  | 'Heather Grey'
  | 'Deep Navy'
  | 'Midnight Navy'
  | 'Raw Indigo'
  | 'Washed Indigo'
  | 'Navy Blue'
  | 'Ivory Cream'
  | 'Cream Ivory'
  | 'Soft Cream'
  | 'Olive'
  | 'Forest Olive'
  | 'Forest Green'
  | 'Burgundy Wine'
  | 'Berry Red'
  | 'Mustard Gold'
  | 'Tan Leather / Silver'
  | 'Black Leather / Matte Gunmetal'
  | 'Espresso / Champagne Gold'
  | 'Burgundy / Rose Gold'
  | 'Slate / Matte Steel';

export type ProductFit =
  | 'Oversized'
  | 'Relaxed'
  | 'Regular'
  | 'Slim'
  | 'Wide Leg'
  | 'Tailored';

export type ProductMaterial =
  | 'Cotton'
  | 'Cashmere'
  | 'Denim'
  | 'Leather'
  | 'Faux Leather'
  | 'Suede'
  | 'Wool'
  | 'Merino Wool'
  | 'Fleece'
  | 'Nylon'
  | 'Polyester'
  | 'Stainless Steel';

export interface ProductColourOption {
  name: ProductColourName;
  hex: string;
}

export interface ColourImageSpec {
  src: string;
  position?: string;
  zoom?: number;
}

export interface Product {
  id: string;
  slug: string;
  styleCode: string;
  name: string;
  departments: ProductDepartment[];
  category: ProductCategory;
  subcategory: string;
  specTag: string;
  badge?: ProductBadge;
  rating: number;
  reviewCount: number;
  winterEssential: boolean;
  price: number;
  originalPrice?: number;
  description: string;
  careDetails: string[];
  sizes: ProductSize[];
  sizeRequired: boolean;
  colours: ProductColourOption[];
  material: ProductMaterial;
  secondaryMaterial?: ProductMaterial;
  fit: ProductFit;
  inStock: boolean;
  primaryImage: string;
  primaryImagePosition?: string;
  primaryImageZoom?: number;
  editorialImage: string;
  editorialImagePosition?: string;
  editorialImageZoom?: number;
  detailImage: string;
  detailImagePosition?: string;
  detailImageZoom?: number;
  colourImages?: Partial<Record<ProductColourName, ColourImageSpec>>;
  featured: boolean;
  newArrival: boolean;
  releaseOrder: number;
}

export interface LookbookEntry {
  id: string;
  number: string;
  department: ProductDepartment;
  title: string;
  caption: string;
  stylingNote: string;
  image: string;
  imagePosition?: string;
  palette: string[];
  productIds: string[];
}

export const ALL_DEPARTMENTS: MallDepartmentFilter[] = [
  'All',
  'Men',
  'Women',
  'Kids',
];

export const CORE_MALL_CATEGORIES: ProductCategory[] = [
  'Jackets & Coats',
  'Hoodies & Sweatshirts',
  'Sweaters & Knitwear',
  'Jeans, Trousers & Thermals',
  'Shoes & Winter Boots',
  'Watches',
  'Mufflers, Beanies & Gloves',
  'Bags, Belts & Winter Care',
];

export const ALL_FILTER_CATEGORIES: FilterCategory[] = [
  ...CORE_MALL_CATEGORIES,
  'Winter Essentials',
];

export const COLOUR_HEX_MAP: Record<ProductColourName, string> = {
  'Jet Black': '#1A1A1A',
  'Full-Grain Black': '#18181B',
  'Washed Black': '#262626',
  Charcoal: '#374151',
  'Charcoal Grey': '#4B5563',
  'Washed Charcoal': '#3F3F46',
  'Espresso Brown': '#3E2B23',
  'Dark Chocolate': '#3B261D',
  'Chestnut Tan': '#8B5A2B',
  'Camel Tan': '#B8926A',
  Camel: '#B8926A',
  'Sand Suede': '#C7B299',
  'Oatmeal Beige': '#D6C7B2',
  'Khaki Stone': '#A89F91',
  'Heather Grey': '#9CA3AF',
  'Deep Navy': '#1E293B',
  'Midnight Navy': '#172554',
  'Raw Indigo': '#1E3A5F',
  'Washed Indigo': '#3B5675',
  'Navy Blue': '#1D4ED8',
  'Ivory Cream': '#F3EFE6',
  'Cream Ivory': '#F1EBDD',
  'Soft Cream': '#F7F3E9',
  Olive: '#657451',
  'Forest Olive': '#414C35',
  'Forest Green': '#2E4736',
  'Burgundy Wine': '#5C232C',
  'Berry Red': '#9F1239',
  'Mustard Gold': '#CA8A04',
  'Tan Leather / Silver': '#B7834D',
  'Black Leather / Matte Gunmetal': '#2B2D30',
  'Espresso / Champagne Gold': '#7C5D36',
  'Burgundy / Rose Gold': '#9E5B62',
  'Slate / Matte Steel': '#64748B',
};

export const APPAREL_SIZES: Exclude<ProductSize, 'One Size'>[] = [
  'XS',
  'S',
  'M',
  'L',
  'XL',
  'XXL',
];

export const KIDS_SIZES: Exclude<ProductSize, 'One Size'>[] = [
  '2-3Y',
  '4-5Y',
  '6-7Y',
  '8-9Y',
  '10-12Y',
];

export const FOOTWEAR_SIZES: Exclude<ProductSize, 'One Size'>[] = [
  'UK 1',
  'UK 2',
  'UK 3',
  'UK 4',
  'UK 5',
  'UK 6',
  'UK 7',
  'UK 8',
  'UK 9',
  'UK 10',
  'UK 11',
];

export const ALL_SIZES: Exclude<ProductSize, 'One Size'>[] = [
  ...APPAREL_SIZES,
  ...KIDS_SIZES,
  ...FOOTWEAR_SIZES,
];

export const ALL_COLOURS: ProductColourName[] = Object.keys(
  COLOUR_HEX_MAP,
) as ProductColourName[];

export const ALL_FITS: ProductFit[] = [
  'Oversized',
  'Relaxed',
  'Regular',
  'Tailored',
  'Slim',
  'Wide Leg',
];

export const ALL_MATERIALS: ProductMaterial[] = [
  'Cotton',
  'Wool',
  'Cashmere',
  'Merino Wool',
  'Fleece',
  'Leather',
  'Suede',
  'Faux Leather',
  'Denim',
  'Nylon',
  'Polyester',
  'Stainless Steel',
];

export const GENERATED_IMAGES = {
  heroBlackEditorial: '/src/assets/images/hero_black_editorial_1797266966291.jpg',
  lookbookLeather: '/src/assets/images/lookbook_leather_streetwear_1797266969239.jpg',
  winterLookbook: '/src/assets/images/anshe_winter_lookbook_1797265735813.jpg',
  womenWinterCoat: '/src/assets/images/women_winter_coat_1797268905224.jpg',
  kidsWinterCollection: '/src/assets/images/kids_winter_collection_1797268905800.jpg',
  menShearlingParka: '/src/assets/images/men_shearling_parka_1797268907539.jpg',
  arcticPuffer: '/src/assets/images/anshe_arctic_puffer_1797265732104.jpg',
  jetBlackPuffer: '/src/assets/images/product_jet_black_puffer_1797266967552.jpg',
  heritageLeather: '/src/assets/images/anshe_heritage_leather_1797265733297.jpg',
  essentialHoodie: '/src/assets/images/anshe_essential_hoodie_1797265733542.jpg',
  varsityOriginal: '/src/assets/images/anshe_varsity_original_1797265732438.jpg',
  relaxedDenim: '/src/assets/images/anshe_relaxed_denim_1797265733743.jpg',
  camelHoodie: '/src/assets/images/product_camel_knit_hoodie_1797266967601.jpg',
  charcoalCargo: '/src/assets/images/product_charcoal_cargo_edit_1797266967201.jpg',
  navyIndigo: '/src/assets/images/product_navy_indigo_edit_1797266967685.jpg',
  luxuryFootwear: '/src/assets/images/luxury_winter_footwear_1797268904133.jpg',
  luxuryWatches: '/src/assets/images/luxury_winter_watches_1797268906084.jpg',
  cashmereAccessories: '/src/assets/images/cashmere_scarves_accessories_1797268905682.jpg',
  campaignBrutalistMonolith: '/src/assets/images/campaign_brutalist_monolith_1797396998904.jpg',
  campaignGlacialWool: '/src/assets/images/campaign_glacial_wool_1797397000222.jpg',
  campaignObsidianLeather: '/src/assets/images/campaign_obsidian_leather_1797396999212.jpg',
  campaignAlpineJunior: '/src/assets/images/campaign_alpine_junior_1797396999699.jpg',
  campaignHorologySteel: '/src/assets/images/campaign_horology_steel_1797397000472.jpg',
  macroMerinoWeave: '/src/assets/images/macro_merino_weave_1797397000544.jpg',
} as const;

export const DEPARTMENT_BANNERS: Record<
  MallDepartmentFilter,
  {
    eyebrow: string;
    title: string;
    subtitle: string;
    highlights: string;
    image: string;
    imagePosition: string;
  }
> = {
  All: {
    eyebrow: 'ANSHE Winter Mall · Complete 720-Piece Archive',
    title: 'Men, Women & Kids Storefronts',
    subtitle:
      '720 distinct cold-weather silhouettes organized across Men (240), Women (240), and Kids (240)—from Gore-Tex alpine outerwear and cashmere knits to Swiss-quartz horology and leather weekender luggage.',
    highlights: '720 Unique Articles · 3 Departments · 8 Mall Categories',
    image: GENERATED_IMAGES.winterLookbook,
    imagePosition: '50% 24%',
  },
  Men: {
    eyebrow: "Men's Winter Storefront · 240 Distinct Articles",
    title: "Men's Winter Collection",
    subtitle:
      'Architectural down puffers, full-grain biker leather, heavyweight 480GSM fleece, Goodyear-welted Chelsea boots, brushed steel chronographs, and bridle leather travel goods.',
    highlights: '240 Unique Pieces · 8 Mall Categories · Up to 4 Colourways',
    image: GENERATED_IMAGES.menShearlingParka,
    imagePosition: '24% 20%',
  },
  Women: {
    eyebrow: "Women's Winter Storefront · 240 Distinct Articles",
    title: "Women's Winter Collection",
    subtitle:
      'Belted virgin wool wrap coats, shearling aviators, lofty kid-mohair knitwear, platform suede boots, rose-gold mesh watches, pashmina wraps, and winter parfums.',
    highlights: '240 Unique Pieces · Cashmere & Wool Editions · Up to 4 Colourways',
    image: GENERATED_IMAGES.womenWinterCoat,
    imagePosition: '50% 20%',
  },
  Kids: {
    eyebrow: "Kids' Winter Storefront · 240 Boys, Girls & Toddler Articles",
    title: "Kids' Winter Collection",
    subtitle:
      'Bubble puffers, toddler thermal snowsuits, reversible sherpa fleece, Fair-Isle knits, velcro faux-fur boots, learning watches, snow backpacks, and winter care sets.',
    highlights: '240 Unique Pieces · Ages 2Y–12Y · Easy-On Thermal Comfort',
    image: GENERATED_IMAGES.kidsWinterCollection,
    imagePosition: '50% 22%',
  },
};

export function swatchList(names: ProductColourName[]): ProductColourOption[] {
  return names.map((name) => ({ name, hex: COLOUR_HEX_MAP[name] }));
}

export function makeProduct(input: {
  id: string;
  slug: string;
  styleCode?: string;
  name: string;
  department: ProductDepartment;
  category: ProductCategory;
  subcategory: string;
  specTag: string;
  badge?: ProductBadge;
  rating: number;
  reviewCount: number;
  winterEssential?: boolean;
  price: number;
  originalPrice?: number;
  description: string;
  careDetails: string[];
  sizes: ProductSize[];
  sizeRequired?: boolean;
  colours: ProductColourName[];
  material: ProductMaterial;
  secondaryMaterial?: ProductMaterial;
  fit: ProductFit;
  inStock?: boolean;
  image: string;
  featured?: boolean;
  newArrival?: boolean;
  releaseOrder: number;
}): Product {
  const deptPrefix = input.department[0].toUpperCase();
  const catPrefix = input.category.slice(0, 2).toUpperCase();
  const numPart = input.id.split('-')[1] ?? '001';
  const defaultStyleCode = `ANS-${deptPrefix}${catPrefix}-${numPart.padStart(3, '0')}`;

  return {
    id: input.id,
    slug: input.slug,
    styleCode: input.styleCode ?? defaultStyleCode,
    name: input.name,
    departments: [input.department],
    category: input.category,
    subcategory: input.subcategory,
    specTag: input.specTag,
    badge:
      input.badge ??
      (input.featured
        ? 'Best Seller'
        : input.newArrival
          ? 'New Arrival'
          : 'Winter Edit'),
    rating: input.rating,
    reviewCount: input.reviewCount,
    winterEssential: input.winterEssential ?? true,
    price: input.price,
    originalPrice: input.originalPrice,
    description: input.description,
    careDetails: input.careDetails,
    sizes: input.sizes,
    sizeRequired: input.sizeRequired ?? true,
    colours: swatchList(input.colours),
    material: input.material,
    secondaryMaterial: input.secondaryMaterial,
    fit: input.fit,
    inStock: input.inStock ?? true,
    primaryImage: input.image,
    primaryImagePosition: '50% 50%',
    editorialImage: input.image,
    editorialImagePosition: '50% 35%',
    editorialImageZoom: 1.24,
    detailImage: input.image,
    detailImagePosition: '50% 56%',
    detailImageZoom: 1.48,
    featured: input.featured ?? false,
    newArrival: input.newArrival ?? false,
    releaseOrder: input.releaseOrder,
  };
}

export const SIZE_GUIDE_ROWS = [
  { size: 'XS', chest: '92 – 96 cm', waist: '74 – 78 cm', length: '66 cm' },
  { size: 'S', chest: '97 – 102 cm', waist: '79 – 84 cm', length: '68 cm' },
  { size: 'M', chest: '103 – 108 cm', waist: '85 – 90 cm', length: '70 cm' },
  { size: 'L', chest: '109 – 114 cm', waist: '91 – 96 cm', length: '72 cm' },
  { size: 'XL', chest: '115 – 122 cm', waist: '97 – 104 cm', length: '74 cm' },
  { size: 'XXL', chest: '123 – 130 cm', waist: '105 – 112 cm', length: '76 cm' },
];

export const KIDS_SIZE_GUIDE_ROWS = [
  { size: '2-3Y', age: '2 – 3 Years', height: '92 – 98 cm', chest: '53 – 55 cm' },
  { size: '4-5Y', age: '4 – 5 Years', height: '104 – 112 cm', chest: '56 – 59 cm' },
  { size: '6-7Y', age: '6 – 7 Years', height: '116 – 124 cm', chest: '60 – 64 cm' },
  { size: '8-9Y', age: '8 – 9 Years', height: '128 – 136 cm', chest: '65 – 70 cm' },
  { size: '10-12Y', age: '10 – 12 Years', height: '140 – 152 cm', chest: '71 – 78 cm' },
];

export const FOOTWEAR_SIZE_GUIDE_ROWS = [
  { uk: 'UK 1 – UK 5', eu: 'EU 33 – 38', footCm: '20.5 – 24.0 cm' },
  { uk: 'UK 3 – UK 6', eu: 'EU 36 – 40', footCm: '22.5 – 25.0 cm' },
  { uk: 'UK 7 – UK 9', eu: 'EU 41 – 43', footCm: '25.8 – 27.5 cm' },
  { uk: 'UK 10 – UK 11', eu: 'EU 44 – 45', footCm: '28.3 – 29.2 cm' },
];

export const MIN_PRICE = 500;
export const MAX_PRICE = 19000;
