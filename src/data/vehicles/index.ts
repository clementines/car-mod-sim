import type { Vehicle, VehicleId } from '../../types';
import { evoXFE } from './evoXFE';
import { traverseRs } from './traverseRs';
import { golfTdi } from './golfTdi';

export const VEHICLES: Record<VehicleId, Vehicle> = {
  evoXFE,
  traverseRs,
  golfTdi,
};

export const VEHICLE_ORDER: VehicleId[] = ['evoXFE', 'traverseRs', 'golfTdi'];

export function axleX(v: Vehicle, which: 'front' | 'rear'): number {
  return which === 'front' ? v.dims.wheelbase / 2 : -v.dims.wheelbase / 2;
}
