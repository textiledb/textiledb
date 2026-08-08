import { garmentSchema, type GarmentInput } from './schema.js';
import type { Garment, SizeLabel } from './types.js';

function normalizeGarment(garment: Garment): Garment {
  const baseSize: SizeLabel = garment.baseSize ?? 'M';
  const sizeRange = [...new Set(garment.sizeRange)];

  if (!sizeRange.includes(baseSize)) {
    sizeRange.push(baseSize);
  }

  const order: SizeLabel[] = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];
  sizeRange.sort((a, b) => order.indexOf(a) - order.indexOf(b));

  return {
    ...garment,
    baseSize,
    sizeRange,
    name: garment.name ?? garment.id,
  };
}

/**
 * Validate and normalize a garment definition.
 * Throws a ZodError with field-level messages agents can fix.
 */
export function defineGarment(input: GarmentInput): Garment {
  const parsed = garmentSchema.parse(input);
  return normalizeGarment(parsed as Garment);
}

/**
 * Safe variant that returns validation issues instead of throwing.
 */
export function safeDefineGarment(input: unknown):
  | { success: true; data: Garment }
  | { success: false; error: string } {
  const result = garmentSchema.safeParse(input);
  if (!result.success) {
    return {
      success: false,
      error: result.error.issues
        .map((issue) => `${issue.path.join('.') || '(root)'}: ${issue.message}`)
        .join('\n'),
    };
  }
  return { success: true, data: normalizeGarment(result.data as Garment) };
}
