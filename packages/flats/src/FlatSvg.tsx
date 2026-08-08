import type { Garment } from '@textiledb/core';
import type { CSSProperties } from 'react';
import { renderFlatSvg } from './renderFlat.js';
import type { FlatView } from './shirt.js';

export interface FlatSvgProps {
  garment: Garment;
  view?: FlatView;
  className?: string;
  style?: CSSProperties;
}

/**
 * React wrapper that injects a parametric technical flat as inline SVG.
 */
export function FlatSvg({
  garment,
  view = 'front',
  className,
  style,
}: FlatSvgProps) {
  const svg = renderFlatSvg(garment, view);
  return (
    <div
      className={className}
      style={{ color: '#171717', ...style }}
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  );
}
