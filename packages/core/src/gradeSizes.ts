import type {
  Garment,
  GradedRow,
  GradedSpec,
  GradeRuleId,
  SizeLabel,
  WovenPantGarment,
  WovenShirtGarment,
} from './types.js';

const SIZE_ORDER: SizeLabel[] = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];

/** Half-grade steps from base size (cm deltas per step away from base). */
type GradeSteps = Record<string, number>;

const SHIRT_GRADES: Record<GradeRuleId, GradeSteps> = {
  'mens-woven-standard': {
    chest: 2.5,
    length: 1.0,
    shoulder: 1.0,
    sleeve: 1.0,
    acrossBack: 1.0,
    neck: 0.5,
  },
  'womens-woven-standard': {
    chest: 2.0,
    length: 1.0,
    shoulder: 0.75,
    sleeve: 0.75,
    acrossBack: 0.75,
    neck: 0.5,
  },
};

const PANT_GRADES: Record<GradeRuleId, GradeSteps> = {
  'mens-woven-standard': {
    waist: 2.5,
    hip: 2.5,
    inseam: 0.5,
    outseam: 0.75,
    thigh: 1.5,
    legOpening: 0.75,
  },
  'womens-woven-standard': {
    waist: 2.0,
    hip: 2.0,
    inseam: 0.5,
    outseam: 0.75,
    thigh: 1.25,
    legOpening: 0.5,
  },
};

const DEFAULT_TOLERANCES: Record<string, number> = {
  chest: 1.0,
  length: 1.0,
  shoulder: 0.5,
  sleeve: 0.75,
  acrossBack: 0.5,
  neck: 0.5,
  waist: 1.0,
  hip: 1.0,
  inseam: 1.0,
  outseam: 1.0,
  thigh: 0.75,
  legOpening: 0.5,
};

function sizeOffset(size: SizeLabel, base: SizeLabel): number {
  return SIZE_ORDER.indexOf(size) - SIZE_ORDER.indexOf(base);
}

function gradeValue(
  baseValue: number,
  step: number,
  size: SizeLabel,
  baseSize: SizeLabel,
): number {
  const offset = sizeOffset(size, baseSize);
  return Math.round((baseValue + step * offset) * 10) / 10;
}

function buildRows(
  measurements: Record<string, number | undefined>,
  steps: GradeSteps,
  sizeRange: SizeLabel[],
  baseSize: SizeLabel,
  tolerances: Record<string, number> | undefined,
): GradedRow[] {
  const rows: GradedRow[] = [];

  for (const [key, value] of Object.entries(measurements)) {
    if (typeof value !== 'number') continue;
    const step = steps[key] ?? 1;
    const sizes = {} as Record<SizeLabel, number>;
    for (const size of sizeRange) {
      sizes[size] = gradeValue(value, step, size, baseSize);
    }
    rows.push({
      measurement: key,
      unit: 'cm',
      tolerance: tolerances?.[key] ?? DEFAULT_TOLERANCES[key] ?? 1,
      sizes,
    });
  }

  return rows;
}

/**
 * Expand base-size measurements across the garment size range.
 */
export function gradeSizes(garment: Garment): GradedSpec {
  const baseSize = garment.baseSize ?? 'M';
  const sizeRange = garment.sizeRange;

  let rows: GradedRow[];

  if (garment.category === 'woven-shirt') {
    const g = garment as WovenShirtGarment;
    rows = buildRows(
      g.measurements as unknown as Record<string, number | undefined>,
      SHIRT_GRADES[g.gradeRule],
      sizeRange,
      baseSize,
      g.tolerances,
    );
  } else {
    const g = garment as WovenPantGarment;
    rows = buildRows(
      g.measurements as unknown as Record<string, number | undefined>,
      PANT_GRADES[g.gradeRule],
      sizeRange,
      baseSize,
      g.tolerances,
    );
  }

  return {
    garmentId: garment.id,
    baseSize,
    gradeRule: garment.gradeRule,
    sizeRange,
    rows,
  };
}
