import type { ShirtSilhouette, WovenShirtGarment } from '@textiledb/core';

export type FlatView = 'front' | 'back';

function silhouetteWidth(silhouette: ShirtSilhouette): number {
  if (silhouette === 'relaxed') return 78;
  if (silhouette === 'slim') return 62;
  return 70;
}

function hemPath(
  hem: WovenShirtGarment['construction']['hem'],
  leftX: number,
  rightX: number,
  y: number,
): string {
  const mid = (leftX + rightX) / 2;
  if (hem === 'curved') {
    return `M ${leftX} ${y - 4} Q ${mid} ${y + 10} ${rightX} ${y - 4}`;
  }
  if (hem === 'shirt-tail') {
    return `M ${leftX} ${y - 8} Q ${mid - 18} ${y + 14} ${mid} ${y + 6} Q ${mid + 18} ${y + 14} ${rightX} ${y - 8}`;
  }
  return `M ${leftX} ${y} L ${rightX} ${y}`;
}

function collarFront(
  collar: WovenShirtGarment['construction']['collar'],
  cx: number,
  neckY: number,
  neckW: number,
): string {
  if (collar === 'none') {
    return `<path d="M ${cx - neckW / 2} ${neckY} Q ${cx} ${neckY - 4} ${cx + neckW / 2} ${neckY}" fill="none" stroke="currentColor" stroke-width="1.2"/>`;
  }
  if (collar === 'band') {
    return `
      <path d="M ${cx - neckW / 2} ${neckY} L ${cx - neckW / 2} ${neckY - 8} L ${cx + neckW / 2} ${neckY - 8} L ${cx + neckW / 2} ${neckY}" fill="none" stroke="currentColor" stroke-width="1.2"/>
      <path d="M ${cx - neckW / 2 + 2} ${neckY - 4} L ${cx + neckW / 2 - 2} ${neckY - 4}" fill="none" stroke="currentColor" stroke-width="0.8" opacity="0.6"/>
    `;
  }
  if (collar === 'camp') {
    return `
      <path d="M ${cx - neckW / 2} ${neckY} L ${cx - neckW / 2 - 10} ${neckY - 2} L ${cx - 4} ${neckY - 14} L ${cx} ${neckY - 6} L ${cx + 4} ${neckY - 14} L ${cx + neckW / 2 + 10} ${neckY - 2} L ${cx + neckW / 2} ${neckY}" fill="none" stroke="currentColor" stroke-width="1.2"/>
    `;
  }
  // point collar
  return `
    <path d="M ${cx - neckW / 2} ${neckY} L ${cx - neckW / 2 - 6} ${neckY + 2} L ${cx - 8} ${neckY - 16} L ${cx} ${neckY - 8} L ${cx + 8} ${neckY - 16} L ${cx + neckW / 2 + 6} ${neckY + 2} L ${cx + neckW / 2} ${neckY}" fill="none" stroke="currentColor" stroke-width="1.2"/>
  `;
}

function placketFront(
  placket: WovenShirtGarment['construction']['placket'],
  cx: number,
  top: number,
  bottom: number,
): string {
  if (placket === 'none') return '';
  if (placket === 'hidden') {
    return `<line x1="${cx}" y1="${top}" x2="${cx}" y2="${bottom}" stroke="currentColor" stroke-width="0.6" stroke-dasharray="2 3" opacity="0.5"/>`;
  }
  const width = placket === 'french' ? 10 : 6;
  const buttons =
    placket === 'french'
      ? [18, 36, 54, 72, 90]
          .map(
            (y) =>
              `<circle cx="${cx}" cy="${top + y}" r="1.6" fill="none" stroke="currentColor" stroke-width="0.8"/>`,
          )
          .join('')
      : [20, 40, 60, 80]
          .map(
            (y) =>
              `<circle cx="${cx}" cy="${top + y}" r="1.4" fill="none" stroke="currentColor" stroke-width="0.8"/>`,
          )
          .join('');
  return `
    <rect x="${cx - width / 2}" y="${top}" width="${width}" height="${bottom - top}" fill="none" stroke="currentColor" stroke-width="0.9"/>
    ${buttons}
  `;
}

function cuffDetail(
  cuff: WovenShirtGarment['construction']['cuff'],
  x: number,
  y: number,
  side: 'left' | 'right',
): string {
  if (cuff === 'none') return '';
  const dir = side === 'left' ? -1 : 1;
  return `
    <path d="M ${x} ${y} L ${x + dir * 8} ${y + 2} L ${x + dir * 8} ${y + 14} L ${x} ${y + 12} Z" fill="none" stroke="currentColor" stroke-width="1"/>
    <line x1="${x + dir * 2}" y1="${y + 6}" x2="${x + dir * 6}" y2="${y + 7}" stroke="currentColor" stroke-width="0.7"/>
  `;
}

export function renderShirtSvg(
  garment: WovenShirtGarment,
  view: FlatView = 'front',
): string {
  const w = 160;
  const h = 200;
  const cx = w / 2;
  const bodyW = silhouetteWidth(garment.silhouette);
  const left = cx - bodyW / 2;
  const right = cx + bodyW / 2;
  const shoulderY = 42;
  const hemY = 175;
  const armhole = 28;
  const sleeveLen = garment.construction.cuff === 'none' ? 22 : 34;

  const leftX = left;
  const rightX = right;
  const outline = `
    M ${leftX + 10} ${shoulderY}
    L ${leftX - 4} ${shoulderY + 10}
    L ${leftX - sleeveLen} ${shoulderY + 30}
    L ${leftX - sleeveLen + 5} ${shoulderY + 42}
    L ${leftX + 2} ${shoulderY + armhole + 4}
    L ${leftX} ${hemY - (garment.construction.hem === 'straight' ? 0 : 4)}
  `;
  const hem = hemPath(
    garment.construction.hem,
    leftX,
    rightX,
    hemY,
  );
  const rightSide = `
    L ${rightX} ${hemY - (garment.construction.hem === 'straight' ? 0 : 4)}
    L ${rightX - 2} ${shoulderY + armhole + 4}
    L ${rightX + sleeveLen - 5} ${shoulderY + 42}
    L ${rightX + sleeveLen} ${shoulderY + 30}
    L ${rightX + 4} ${shoulderY + 10}
    L ${rightX - 10} ${shoulderY}
    Q ${cx} ${shoulderY - 8} ${leftX + 10} ${shoulderY}
  `;

  const yoke =
    garment.construction.yoke !== false && view === 'back'
      ? `<path d="M ${leftX + 4} ${shoulderY + 2} Q ${cx} ${shoulderY + 18} ${rightX - 4} ${shoulderY + 2}" fill="none" stroke="currentColor" stroke-width="0.9" stroke-dasharray="3 2"/>`
      : '';

  const pocket =
    garment.construction.pocket && view === 'front'
      ? `<rect x="${cx - bodyW / 4 - 10}" y="${shoulderY + 36}" width="18" height="16" rx="1" fill="none" stroke="currentColor" stroke-width="0.9"/>`
      : '';

  const centerBack =
    view === 'back'
      ? `<line x1="${cx}" y1="${shoulderY + 4}" x2="${cx}" y2="${hemY - 8}" stroke="currentColor" stroke-width="0.5" stroke-dasharray="2 2" opacity="0.45"/>`
      : '';

  const frontDetails =
    view === 'front'
      ? `
        ${collarFront(garment.construction.collar, cx, shoulderY, 22)}
        ${placketFront(garment.construction.placket, cx, shoulderY + 4, hemY - 20)}
        ${cuffDetail(garment.construction.cuff, leftX - sleeveLen + 5, shoulderY + 30, 'left')}
        ${cuffDetail(garment.construction.cuff, rightX + sleeveLen - 5, shoulderY + 30, 'right')}
        ${pocket}
      `
      : `
        ${collarFront(garment.construction.collar === 'none' ? 'none' : 'band', cx, shoulderY, 20)}
        ${yoke}
        ${centerBack}
        ${cuffDetail(garment.construction.cuff, leftX - sleeveLen + 5, shoulderY + 30, 'left')}
        ${cuffDetail(garment.construction.cuff, rightX + sleeveLen - 5, shoulderY + 30, 'right')}
      `;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${garment.id} ${view} flat">
  <rect width="${w}" height="${h}" fill="white"/>
  <path d="${outline} ${hem} ${rightSide}" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/>
  ${frontDetails}
  <text x="${cx}" y="${h - 8}" text-anchor="middle" font-family="ui-monospace, monospace" font-size="8" fill="currentColor" opacity="0.55">${view.toUpperCase()}</text>
</svg>`;
}
