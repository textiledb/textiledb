export type {
  BomItem,
  Colorway,
  Fabric,
  Garment,
  GarmentCategory,
  GradedRow,
  GradedSpec,
  GradeRuleId,
  Measurements,
  PantConstruction,
  PantHem,
  PantMeasurements,
  PantRise,
  PantSilhouette,
  ShirtCollar,
  ShirtConstruction,
  ShirtCuff,
  ShirtHem,
  ShirtMeasurements,
  ShirtPlacket,
  ShirtSilhouette,
  SizeLabel,
  ToleranceMap,
  WovenPantGarment,
  WovenShirtGarment,
} from './types.js';

export { garmentSchema, wovenPantSchema, wovenShirtSchema } from './schema.js';
export type { GarmentInput, GarmentOutput } from './schema.js';

export { defineGarment, safeDefineGarment } from './defineGarment.js';
export {
  clearRegistry,
  getGarment,
  getRegisteredGarments,
  registerGarment,
  registerRoot,
} from './registry.js';
export { gradeSizes } from './gradeSizes.js';
