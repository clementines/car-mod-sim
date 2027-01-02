import type { Part, PartCategory, VehicleId } from '../../types';
import { commonParts } from './common';
import { evoBuildSheetParts, evoExtraParts, evoStockParts } from './evoX';
import { traverseParts } from './traverse';
import { golfParts } from './golf';

export const ALL_PARTS: Part[] = [...commonParts, ...evoStockParts, ...evoBuildSheetParts, ...evoExtraParts, ...traverseParts, ...golfParts];

const BY_ID = new Map(ALL_PARTS.map((p) => [p.id, p]));

export function getPart(id: string | undefined): Part | undefined {
  return id ? BY_ID.get(id) : undefined;
}

export const BUILD_SHEET_IDS = new Set(evoBuildSheetParts.map((p) => p.id));

export interface CategoryDef {
  id: PartCategory | 'Paint';
  label: string;
  group: 'Performance' | 'Visual' | 'Interior';
}

export const CATEGORIES: CategoryDef[] = [
  { id: 'Engine', label: 'Engine', group: 'Performance' },
  { id: 'Exhaust', label: 'Exhaust', group: 'Performance' },
  { id: 'Drivetrain', label: 'Drivetrain', group: 'Performance' },
  { id: 'Suspension', label: 'Suspension', group: 'Performance' },
  { id: 'Paint', label: 'Paint', group: 'Visual' },
  { id: 'Rims', label: 'Rims', group: 'Visual' },
  { id: 'Tires', label: 'Tires', group: 'Visual' },
  { id: 'Body', label: 'Body Kit', group: 'Visual' },
  { id: 'Lighting', label: 'Lighting', group: 'Visual' },
  { id: 'Glass', label: 'Window Tint', group: 'Visual' },
  { id: 'Interior', label: 'Gauges & Interior', group: 'Interior' },
];

export const SLOT_LABELS: Record<string, string> = {
  intake: 'Intake',
  turboInlet: 'Turbo inlet',
  boostSolenoid: 'Boost control',
  tune: 'ECU',
  downpipe: 'Downpipe',
  testPipe: 'Test pipe / cat',
  dpf: 'DPF',
  catback: 'Cat-back',
  clutch: 'Clutch',
  suspension: 'Springs / lift',
  rims: 'Rims',
  tires: 'Tires',
  spoiler: 'Spoiler',
  frontLip: 'Front lip',
  mudflaps: 'Mud flaps',
  bedCover: 'Bed cover',
  steps: 'Steps',
  bedRack: 'Bed rack',
  roof: 'Roof',
  skidPlate: 'Skid plate',
  sliders: 'Sliders',
  lightBar: 'Light bar',
  neon: 'Neon',
  lightTint: 'Light tint',
  tint: 'Window tint',
  seats: 'Seats',
  gaugePod: 'Gauge pod',
  gaugeWideband: 'Wideband gauge',
  gaugeBoost: 'Boost gauge',
};

export function partsFor(vehicleId: VehicleId, category: PartCategory): Part[] {
  return ALL_PARTS.filter((p) => p.category === category && p.fits.includes(vehicleId));
}

export function slotsFor(vehicleId: VehicleId, category: PartCategory): string[] {
  const slots: string[] = [];
  for (const p of partsFor(vehicleId, category)) if (!slots.includes(p.slot)) slots.push(p.slot);
  return slots;
}
