import type { Garment } from '@textiledb/core';
import { renderPantSvg } from './pant.js';
import { renderShirtSvg, type FlatView } from './shirt.js';

export function renderFlatSvg(garment: Garment, view: FlatView = 'front'): string {
  if (garment.category === 'woven-shirt') {
    return renderShirtSvg(garment, view);
  }
  return renderPantSvg(garment, view);
}

export function renderFlatPair(garment: Garment): { front: string; back: string } {
  return {
    front: renderFlatSvg(garment, 'front'),
    back: renderFlatSvg(garment, 'back'),
  };
}
