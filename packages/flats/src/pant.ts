import type { PantSilhouette, WovenPantGarment } from '@textiledb/core';
import type { FlatView } from './shirt.js';

function legSpread(silhouette: PantSilhouette): { thigh: number; hem: number } {
  if (silhouette === 'wide') return { thigh: 34, hem: 30 };
  if (silhouette === 'tapered') return { thigh: 28, hem: 16 };
  return { thigh: 30, hem: 22 };
}

function riseOffset(rise: WovenPantGarment['construction']['rise']): number {
  if (rise === 'low') return 8;
  if (rise === 'high') return 22;
  return 14;
}

export function renderPantSvg(
  garment: WovenPantGarment,
  view: FlatView = 'front',
): string {
  const w = 160;
  const h = 220;
  const cx = w / 2;
  const waistY = 28;
  const rise = riseOffset(garment.construction.rise);
  const crotchY = waistY + rise + 18;
  const hemY =
    garment.construction.hem === 'cuffed'
      ? 200
      : garment.construction.hem === 'elastic'
        ? 198
        : 205;
  const { thigh, hem } = legSpread(garment.silhouette);
  const waistW = 48;
  const leftWaist = cx - waistW / 2;
  const rightWaist = cx + waistW / 2;

  const leftOut = cx - thigh;
  const rightOut = cx + thigh;
  const leftHem = cx - hem - 6;
  const rightHem = cx + hem + 6;
  const gap = 4;

  const outline = `
    M ${leftWaist} ${waistY}
    L ${leftOut} ${crotchY + 10}
    L ${leftHem} ${hemY}
    L ${cx - gap} ${hemY}
    L ${cx - gap} ${crotchY + 8}
    Q ${cx} ${crotchY + 18} ${cx + gap} ${crotchY + 8}
    L ${cx + gap} ${hemY}
    L ${rightHem} ${hemY}
    L ${rightOut} ${crotchY + 10}
    L ${rightWaist} ${waistY}
    Z
  `;

  const waistband = `<rect x="${leftWaist - 1}" y="${waistY - 6}" width="${waistW + 2}" height="8" fill="none" stroke="currentColor" stroke-width="1.1"/>`;

  const beltLoops =
    garment.construction.beltLoops !== false
      ? [0.15, 0.35, 0.5, 0.65, 0.85]
          .map((t) => {
            const x = leftWaist + waistW * t;
            return `<rect x="${x - 1}" y="${waistY - 8}" width="2" height="10" fill="none" stroke="currentColor" stroke-width="0.7"/>`;
          })
          .join('')
      : '';

  const fly =
    view === 'front'
      ? garment.construction.closure === 'drawstring'
        ? `<path d="M ${cx - 8} ${waistY - 2} Q ${cx} ${waistY + 6} ${cx + 8} ${waistY - 2}" fill="none" stroke="currentColor" stroke-width="0.9"/><circle cx="${cx - 5}" cy="${waistY + 2}" r="1" fill="currentColor"/><circle cx="${cx + 5}" cy="${waistY + 2}" r="1" fill="currentColor"/>`
        : `<line x1="${cx}" y1="${waistY + 2}" x2="${cx}" y2="${crotchY}" stroke="currentColor" stroke-width="0.9"/>
           ${
             garment.construction.closure === 'button-fly'
               ? [10, 20, 30]
                   .map(
                     (dy) =>
                       `<circle cx="${cx}" cy="${waistY + dy}" r="1.3" fill="none" stroke="currentColor" stroke-width="0.7"/>`,
                   )
                   .join('')
               : `<path d="M ${cx - 3} ${waistY + 4} L ${cx - 3} ${crotchY - 4}" fill="none" stroke="currentColor" stroke-width="0.6" opacity="0.5"/>`
           }`
      : `<line x1="${cx}" y1="${waistY + 2}" x2="${cx}" y2="${crotchY + 6}" stroke="currentColor" stroke-width="0.5" stroke-dasharray="2 2" opacity="0.45"/>`;

  const pockets =
    garment.construction.pockets === 'none'
      ? ''
      : view === 'front'
        ? `
          <path d="M ${leftOut + 6} ${crotchY - 4} Q ${leftOut + 14} ${crotchY + 16} ${leftOut + 8} ${crotchY + 28}" fill="none" stroke="currentColor" stroke-width="0.8"/>
          <path d="M ${rightOut - 6} ${crotchY - 4} Q ${rightOut - 14} ${crotchY + 16} ${rightOut - 8} ${crotchY + 28}" fill="none" stroke="currentColor" stroke-width="0.8"/>
        `
        : garment.construction.pockets === 'side-and-back'
          ? `
          <rect x="${cx - 28}" y="${crotchY - 6}" width="16" height="14" rx="1" fill="none" stroke="currentColor" stroke-width="0.8"/>
          <rect x="${cx + 12}" y="${crotchY - 6}" width="16" height="14" rx="1" fill="none" stroke="currentColor" stroke-width="0.8"/>
        `
          : '';

  const hemDetail =
    garment.construction.hem === 'cuffed'
      ? `
        <line x1="${leftHem}" y1="${hemY - 8}" x2="${cx - gap}" y2="${hemY - 8}" stroke="currentColor" stroke-width="0.9"/>
        <line x1="${cx + gap}" y1="${hemY - 8}" x2="${rightHem}" y2="${hemY - 8}" stroke="currentColor" stroke-width="0.9"/>
      `
      : garment.construction.hem === 'elastic'
        ? `
        <path d="M ${leftHem} ${hemY - 4} q 3 2 6 0 t 6 0 t 6 0 t 6 0" fill="none" stroke="currentColor" stroke-width="0.7"/>
        <path d="M ${cx + gap} ${hemY - 4} q 3 2 6 0 t 6 0 t 6 0 t 6 0" fill="none" stroke="currentColor" stroke-width="0.7"/>
      `
        : '';

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${garment.id} ${view} flat">
  <rect width="${w}" height="${h}" fill="white"/>
  <path d="${outline}" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/>
  ${waistband}
  ${beltLoops}
  ${fly}
  ${pockets}
  ${hemDetail}
  <text x="${cx}" y="${h - 8}" text-anchor="middle" font-family="ui-monospace, monospace" font-size="8" fill="currentColor" opacity="0.55">${view.toUpperCase()}</text>
</svg>`;
}
