import { z } from 'zod';

const sizeLabel = z.enum(['XS', 'S', 'M', 'L', 'XL', 'XXL']);
const gradeRule = z.enum(['mens-woven-standard', 'womens-woven-standard']);

const fabricSchema = z.object({
  fiber: z.string().min(1),
  weightGsm: z.number().positive(),
  weave: z.string().optional(),
  notes: z.string().optional(),
});

const colorwaySchema = z.object({
  name: z.string().min(1),
  pantone: z.string().optional(),
  hex: z
    .string()
    .regex(/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/, 'hex must be #RGB or #RRGGBB')
    .optional(),
});

const bomItemSchema = z.object({
  part: z.string().min(1),
  material: z.string().min(1),
  consumption: z.string().optional(),
  supplier: z.string().optional(),
  notes: z.string().optional(),
});

const garmentBase = {
  id: z
    .string()
    .min(1)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'id must be kebab-case'),
  name: z.string().optional(),
  description: z.string().optional(),
  fabric: fabricSchema,
  colorways: z.array(colorwaySchema).min(1),
  bom: z.array(bomItemSchema).min(1),
  gradeRule,
  sizeRange: z.array(sizeLabel).min(1),
  baseSize: sizeLabel.optional(),
  tolerances: z.record(z.string(), z.number().nonnegative()).optional(),
  constructionNotes: z.array(z.string()).optional(),
};

const shirtConstructionSchema = z.object({
  collar: z.enum(['camp', 'point', 'band', 'none']),
  placket: z.enum(['french', 'standard', 'hidden', 'none']),
  cuff: z.enum(['barrel', 'none']),
  hem: z.enum(['straight', 'curved', 'shirt-tail']),
  pocket: z.boolean().optional(),
  yoke: z.boolean().optional(),
});

const pantConstructionSchema = z.object({
  rise: z.enum(['low', 'mid', 'high']),
  hem: z.enum(['plain', 'cuffed', 'elastic']),
  closure: z.enum(['zip-fly', 'button-fly', 'drawstring']),
  pockets: z.enum(['none', 'side', 'side-and-back']).optional(),
  beltLoops: z.boolean().optional(),
});

const shirtMeasurementsSchema = z.object({
  chest: z.number().positive(),
  length: z.number().positive(),
  shoulder: z.number().positive(),
  sleeve: z.number().positive(),
  acrossBack: z.number().positive().optional(),
  neck: z.number().positive().optional(),
});

const pantMeasurementsSchema = z.object({
  waist: z.number().positive(),
  hip: z.number().positive(),
  inseam: z.number().positive(),
  outseam: z.number().positive(),
  thigh: z.number().positive().optional(),
  legOpening: z.number().positive().optional(),
});

export const wovenShirtSchema = z.object({
  ...garmentBase,
  category: z.literal('woven-shirt'),
  silhouette: z.enum(['relaxed', 'regular', 'slim']),
  construction: shirtConstructionSchema,
  measurements: shirtMeasurementsSchema,
});

export const wovenPantSchema = z.object({
  ...garmentBase,
  category: z.literal('woven-pant'),
  silhouette: z.enum(['straight', 'tapered', 'wide']),
  construction: pantConstructionSchema,
  measurements: pantMeasurementsSchema,
});

export const garmentSchema = z.discriminatedUnion('category', [
  wovenShirtSchema,
  wovenPantSchema,
]);

export type GarmentInput = z.input<typeof garmentSchema>;
export type GarmentOutput = z.output<typeof garmentSchema>;
