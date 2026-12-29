import type { Vehicle, VehicleId } from '../../types';
import { evoXFE } from './evoXFE';
import { f150Stx } from './f150StxSupercrew';
import { golfTdi } from './golfTdi';

export const VEHICLES: Record<VehicleId, Vehicle> = {
  evoXFE,
  f150Stx,
  golfTdi,
};

export const VEHICLE_ORDER: VehicleId[] = ['evoXFE', 'f150Stx', 'golfTdi'];

export function axleX(v: Vehicle, which: 'front' | 'rear'): number {
  return which === 'front' ? v.dims.wheelbase / 2 : -v.dims.wheelbase / 2;
}
