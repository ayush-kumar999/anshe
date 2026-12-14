import React, { useEffect, useState } from 'react';
import { Product, ProductColourName } from '../data/products';

interface ProductImageProps {
  product: Product;
  selectedColour?: ProductColourName;
  mode?: 'primary' | 'silhouette' | 'editorial';
  className?: string;
  aspectClassName?: string;
  priority?: boolean;
}

export const COLOUR_GRADE_MAP: Record<
  ProductColourName,
  { filter: string; glaze: string }
> = {
  'Jet Black': {
    filter: 'contrast(1.06) saturate(0.82) brightness(0.94)',
    glaze: 'rgba(26, 26, 26, 0.08)',
  },
  'Full-Grain Black': {
    filter: 'contrast(1.07) saturate(0.84) brightness(0.93)',
    glaze: 'rgba(24, 24, 27, 0.08)',
  },
  'Washed Black': {
    filter: 'contrast(0.98) saturate(0.76) brightness(0.95)',
    glaze: 'rgba(38, 38, 38, 0.09)',
  },
  Charcoal: {
    filter: 'contrast(1.03) saturate(0.85) brightness(0.96)',
    glaze: 'rgba(55, 65, 81, 0.08)',
  },
  'Charcoal Grey': {
    filter: 'contrast(1.02) saturate(0.82) brightness(0.97)',
    glaze: 'rgba(75, 85, 99, 0.08)',
  },
  'Washed Charcoal': {
    filter: 'contrast(1.01) saturate(0.8) brightness(0.96)',
    glaze: 'rgba(63, 63, 70, 0.08)',
  },
  'Espresso Brown': {
    filter: 'sepia(0.16) contrast(1.04) brightness(0.95)',
    glaze: 'rgba(62, 43, 35, 0.09)',
  },
  'Dark Chocolate': {
    filter: 'sepia(0.18) contrast(1.05) brightness(0.93)',
    glaze: 'rgba(59, 38, 29, 0.1)',
  },
  'Chestnut Tan': {
    filter: 'sepia(0.14) saturate(1.1) brightness(1.01)',
    glaze: 'rgba(139, 90, 43, 0.08)',
  },
  'Camel Tan': {
    filter: 'sepia(0.12) saturate(1.08) brightness(1.02)',
    glaze: 'rgba(184, 146, 106, 0.09)',
  },
  Camel: {
    filter: 'sepia(0.12) saturate(1.08) brightness(1.02)',
    glaze: 'rgba(184, 146, 106, 0.08)',
  },
  'Sand Suede': {
    filter: 'sepia(0.08) brightness(1.04) saturate(0.96)',
    glaze: 'rgba(199, 178, 153, 0.08)',
  },
  'Oatmeal Beige': {
    filter: 'brightness(1.04) saturate(0.92)',
    glaze: 'rgba(214, 199, 178, 0.08)',
  },
  'Khaki Stone': {
    filter: 'sepia(0.1) saturate(0.94) brightness(1.01)',
    glaze: 'rgba(168, 159, 145, 0.09)',
  },
  'Heather Grey': {
    filter: 'saturate(0.75) brightness(1.03)',
    glaze: 'rgba(156, 163, 175, 0.08)',
  },
  'Deep Navy': {
    filter: 'contrast(1.05) saturate(1.06) brightness(0.96)',
    glaze: 'rgba(30, 41, 59, 0.1)',
  },
  'Midnight Navy': {
    filter: 'contrast(1.06) saturate(1.08) brightness(0.94)',
    glaze: 'rgba(23, 37, 84, 0.1)',
  },
  'Raw Indigo': {
    filter: 'contrast(1.05) saturate(1.1) brightness(0.96)',
    glaze: 'rgba(30, 58, 95, 0.09)',
  },
  'Washed Indigo': {
    filter: 'saturate(1.06) brightness(0.99)',
    glaze: 'rgba(59, 86, 117, 0.08)',
  },
  'Navy Blue': {
    filter: 'contrast(1.04) saturate(1.12) brightness(0.98)',
    glaze: 'rgba(29, 78, 216, 0.09)',
  },
  'Ivory Cream': {
    filter: 'brightness(1.05) saturate(0.92)',
    glaze: 'rgba(243, 239, 230, 0.08)',
  },
  'Cream Ivory': {
    filter: 'brightness(1.04) saturate(0.94)',
    glaze: 'rgba(241, 235, 221, 0.08)',
  },
  'Soft Cream': {
    filter: 'brightness(1.05) saturate(0.92)',
    glaze: 'rgba(247, 243, 233, 0.08)',
  },
  Olive: {
    filter: 'saturate(1.02) contrast(1.02)',
    glaze: 'rgba(101, 116, 81, 0.09)',
  },
  'Forest Olive': {
    filter: 'saturate(1.04) contrast(1.04) brightness(0.97)',
    glaze: 'rgba(65, 76, 53, 0.11)',
  },
  'Forest Green': {
    filter: 'saturate(1.06) contrast(1.04) brightness(0.97)',
    glaze: 'rgba(46, 71, 54, 0.1)',
  },
  'Burgundy Wine': {
    filter: 'saturate(1.1) contrast(1.04) brightness(0.96)',
    glaze: 'rgba(92, 35, 44, 0.14)',
  },
  'Berry Red': {
    filter: 'saturate(1.12) contrast(1.03)',
    glaze: 'rgba(159, 18, 57, 0.12)',
  },
  'Mustard Gold': {
    filter: 'sepia(0.14) saturate(1.18) brightness(1.02)',
    glaze: 'rgba(202, 138, 4, 0.11)',
  },
  'Tan Leather / Silver': {
    filter: 'contrast(1.03) saturate(1.04)',
    glaze: 'rgba(183, 131, 77, 0.05)',
  },
  'Black Leather / Matte Gunmetal': {
    filter: 'contrast(1.06) saturate(0.88)',
    glaze: 'rgba(43, 45, 48, 0.06)',
  },
  'Espresso / Champagne Gold': {
    filter: 'sepia(0.08) contrast(1.04) saturate(1.06)',
    glaze: 'rgba(124, 93, 54, 0.06)',
  },
  'Burgundy / Rose Gold': {
    filter: 'saturate(1.08) contrast(1.03)',
    glaze: 'rgba(158, 91, 98, 0.08)',
  },
  'Slate / Matte Steel': {
    filter: 'saturate(0.88) contrast(1.05)',
    glaze: 'rgba(100, 116, 139, 0.09)',
  },
};

export function ProductImage({
  product,
  selectedColour,
  mode = 'primary',
  className = '',
  aspectClassName = 'aspect-[4/3]',
  priority = false,
}: ProductImageProps) {
  const activeColourName =
    selectedColour ?? product.colours[0]?.name ?? 'Jet Black';

  const colourOverride =
    mode === 'primary' ? product.colourImages?.[activeColourName] : undefined;

  const resolvedSrc =
    colourOverride?.src ??
    (mode === 'primary'
      ? product.primaryImage
      : mode === 'editorial'
        ? product.editorialImage
        : product.detailImage);

  const objectPosition =
    colourOverride?.position ??
    (mode === 'primary'
      ? product.primaryImagePosition ?? '50% 50%'
      : mode === 'editorial'
        ? product.editorialImagePosition ?? '50% 50%'
        : product.detailImagePosition ?? '50% 50%');

  const zoom =
    colourOverride?.zoom ??
    (mode === 'primary'
      ? product.primaryImageZoom ?? 1
      : mode === 'editorial'
        ? product.editorialImageZoom ?? 1
        : product.detailImageZoom ?? 1);

  const toneGrade =
    mode === 'primary' ? COLOUR_GRADE_MAP[activeColourName] : undefined;

  const [imgStatus, setImgStatus] = useState<'loading' | 'loaded' | 'error'>(
    'loading',
  );

  useEffect(() => {
    setImgStatus('loading');
  }, [resolvedSrc]);

  return (
    <div
      className={`relative overflow-hidden bg-[#EAE3D2] ${aspectClassName} ${className}`}
    >
      {imgStatus === 'loading' && (
        <div
          className="absolute inset-0 bg-gradient-to-br from-[#F1EBDD] via-[#E8E0CE] to-[#DDD3BE]"
          aria-hidden="true"
        />
      )}

      {imgStatus !== 'error' ? (
        <>
          <img
            src={resolvedSrc}
            alt={`${product.name} in ${activeColourName} — ${product.category}`}
            loading={priority ? 'eager' : 'lazy'}
            referrerPolicy="no-referrer"
            onLoad={() => setImgStatus('loaded')}
            onError={() => setImgStatus('error')}
            style={{
              objectPosition,
              transformOrigin: objectPosition,
              transform: zoom > 1 ? `scale(${zoom})` : undefined,
              filter: toneGrade?.filter,
            }}
            className={`w-full h-full object-cover transition-all duration-300 ease-out ${
              imgStatus === 'loaded' ? 'opacity-100' : 'opacity-0'
            }`}
          />
          {toneGrade && (
            <div
              className="absolute inset-0 pointer-events-none transition-colors duration-300 mix-blend-multiply"
              style={{ backgroundColor: toneGrade.glaze }}
              aria-hidden="true"
            />
          )}
        </>
      ) : (
        <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-[#FAF8F2] to-[#E6DEC9]">
          <p className="text-[10px] font-semibold tracking-[0.2em] uppercase text-[#657451]">
            {product.category}
          </p>
          <p className="font-editorial text-xl font-semibold text-[#252721] mt-1">
            {product.name}
          </p>
          <p className="text-xs text-[#252721]/60 mt-1">{activeColourName}</p>
        </div>
      )}
    </div>
  );
}
