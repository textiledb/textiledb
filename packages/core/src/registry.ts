import type { Garment } from './types.js';

const garments = new Map<string, Garment>();

/**
 * Register a garment for studio sidebar / CLI discovery.
 */
export function registerGarment(garment: Garment): Garment {
  if (garments.has(garment.id)) {
    throw new Error(`Garment "${garment.id}" is already registered`);
  }
  garments.set(garment.id, garment);
  return garment;
}

export function getGarment(id: string): Garment | undefined {
  return garments.get(id);
}

export function getRegisteredGarments(): Garment[] {
  return [...garments.values()];
}

export function clearRegistry(): void {
  garments.clear();
}

/**
 * Convenience helper: register many garments from a Root entry file.
 */
export function registerRoot(entries: Garment[]): Garment[] {
  return entries.map((g) => registerGarment(g));
}
