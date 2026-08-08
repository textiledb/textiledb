import {
  defineGarment,
  getRegisteredGarments,
  registerGarment,
} from '@textiledb/core';

const linenShirt = defineGarment({
  id: 'relaxed-linen-shirt',
  name: 'Relaxed Linen Shirt',
  description: 'Camp-collar linen shirt with french placket and straight hem.',
  category: 'woven-shirt',
  silhouette: 'relaxed',
  fabric: {
    fiber: 'linen',
    weightGsm: 180,
    weave: 'plain',
  },
  construction: {
    collar: 'camp',
    placket: 'french',
    cuff: 'none',
    hem: 'straight',
    pocket: true,
    yoke: true,
  },
  measurements: {
    chest: 112,
    length: 72,
    shoulder: 48,
    sleeve: 24,
    acrossBack: 44,
    neck: 40,
  },
  gradeRule: 'mens-woven-standard',
  sizeRange: ['XS', 'S', 'M', 'L', 'XL'],
  baseSize: 'M',
  colorways: [
    { name: 'Natural', pantone: '11-0602 TPX', hex: '#E8E0D0' },
    { name: 'Indigo', pantone: '19-3815 TPX', hex: '#2F3D6C' },
    { name: 'Olive', pantone: '18-0525 TPX', hex: '#5C6438' },
  ],
  bom: [
    {
      part: 'shell',
      material: '100% linen',
      consumption: '2.1 yd',
      notes: 'pre-washed',
    },
    {
      part: 'thread',
      material: 'poly-core cotton',
      consumption: '2500 m',
    },
    {
      part: 'buttons',
      material: 'corozo 18L',
      consumption: '7 pcs',
    },
  ],
  constructionNotes: [
    'Single-needle stitch throughout; 0.6 cm topstitch on placket.',
    'Camp collar with clean finish; no collar stand.',
    'Chest pocket on wearer’s left, aligned to second button.',
  ],
});

const utilityPant = defineGarment({
  id: 'tapered-utility-pant',
  name: 'Tapered Utility Pant',
  description: 'Mid-rise tapered pant with zip fly and side pockets.',
  category: 'woven-pant',
  silhouette: 'tapered',
  fabric: {
    fiber: 'cotton',
    weightGsm: 280,
    weave: 'twill',
    notes: 'garment-washed',
  },
  construction: {
    rise: 'mid',
    hem: 'plain',
    closure: 'zip-fly',
    pockets: 'side-and-back',
    beltLoops: true,
  },
  measurements: {
    waist: 82,
    hip: 102,
    inseam: 78,
    outseam: 102,
    thigh: 62,
    legOpening: 36,
  },
  gradeRule: 'mens-woven-standard',
  sizeRange: ['S', 'M', 'L', 'XL'],
  baseSize: 'M',
  colorways: [
    { name: 'Stone', pantone: '14-1118 TPX', hex: '#C2B59B' },
    { name: 'Ink', pantone: '19-3908 TPX', hex: '#2B2C30' },
  ],
  bom: [
    {
      part: 'shell',
      material: 'cotton twill',
      consumption: '1.6 yd',
    },
    {
      part: 'zipper',
      material: 'YKK #4 CF',
      consumption: '1 pc',
    },
    {
      part: 'button',
      material: 'metal shank 20L',
      consumption: '1 pc',
    },
  ],
  constructionNotes: [
    'Clean-finish zip fly with button closure at waistband.',
    'Double-needle felled inseam; bartack pocket corners.',
  ],
});

registerGarment(linenShirt);
registerGarment(utilityPant);

export { getRegisteredGarments };
export const garments = getRegisteredGarments();
