export type GarmentCategory = 'woven-shirt' | 'woven-pant';

export type ShirtSilhouette = 'relaxed' | 'regular' | 'slim';
export type PantSilhouette = 'straight' | 'tapered' | 'wide';

export type SizeLabel = 'XS' | 'S' | 'M' | 'L' | 'XL' | 'XXL';

export type GradeRuleId = 'mens-woven-standard' | 'womens-woven-standard';

export type ShirtCollar = 'camp' | 'point' | 'band' | 'none';
export type ShirtPlacket = 'french' | 'standard' | 'hidden' | 'none';
export type ShirtCuff = 'barrel' | 'none';
export type ShirtHem = 'straight' | 'curved' | 'shirt-tail';

export type PantRise = 'low' | 'mid' | 'high';
export type PantHem = 'plain' | 'cuffed' | 'elastic';
export type PantClosure = 'zip-fly' | 'button-fly' | 'drawstring';

export interface Fabric {
  fiber: string;
  weightGsm: number;
  weave?: string;
  notes?: string;
}

export interface Colorway {
  name: string;
  pantone?: string;
  hex?: string;
}

export interface BomItem {
  part: string;
  material: string;
  consumption?: string;
  supplier?: string;
  notes?: string;
}

export interface ShirtConstruction {
  collar: ShirtCollar;
  placket: ShirtPlacket;
  cuff: ShirtCuff;
  hem: ShirtHem;
  pocket?: boolean;
  yoke?: boolean;
}

export interface PantConstruction {
  rise: PantRise;
  hem: PantHem;
  closure: PantClosure;
  pockets?: 'none' | 'side' | 'side-and-back';
  beltLoops?: boolean;
}

export interface ShirtMeasurements {
  chest: number;
  length: number;
  shoulder: number;
  sleeve: number;
  /** Across-back width */
  acrossBack?: number;
  /** Neck circumference */
  neck?: number;
}

export interface PantMeasurements {
  waist: number;
  hip: number;
  inseam: number;
  outseam: number;
  thigh?: number;
  legOpening?: number;
}

export interface ToleranceMap {
  [measurement: string]: number;
}

export interface GarmentBase {
  id: string;
  name?: string;
  description?: string;
  fabric: Fabric;
  colorways: Colorway[];
  bom: BomItem[];
  gradeRule: GradeRuleId;
  sizeRange: SizeLabel[];
  /** Base size the measurements are specified for. Defaults to M. */
  baseSize?: SizeLabel;
  /** Per-measurement tolerances in cm. */
  tolerances?: ToleranceMap;
  constructionNotes?: string[];
}

export interface WovenShirtGarment extends GarmentBase {
  category: 'woven-shirt';
  silhouette: ShirtSilhouette;
  construction: ShirtConstruction;
  measurements: ShirtMeasurements;
}

export interface WovenPantGarment extends GarmentBase {
  category: 'woven-pant';
  silhouette: PantSilhouette;
  construction: PantConstruction;
  measurements: PantMeasurements;
}

export type Garment = WovenShirtGarment | WovenPantGarment;

export type Measurements = ShirtMeasurements | PantMeasurements;

export interface GradedRow {
  measurement: string;
  unit: 'cm';
  tolerance: number;
  sizes: Record<SizeLabel, number>;
}

export interface GradedSpec {
  garmentId: string;
  baseSize: SizeLabel;
  gradeRule: GradeRuleId;
  sizeRange: SizeLabel[];
  rows: GradedRow[];
}
