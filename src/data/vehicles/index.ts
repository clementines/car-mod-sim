import type { Vehicle, VehicleId } from '../../types';
import { evoXFE } from './evoXFE';
import { f150Stx } from './f150StxSupercrew';
import { outbackWilderness } from './outbackWilderness';

export const VEHICLES: Record<VehicleId, Vehicle> = {
  evoXFE,
  f150Stx,
  outbackWilderness,
};

export const VEHICLE_ORDER: VehicleId[] = ['evoXFE', 'f150Stx', 'outbackWilderness'];

export function axleX(v: Vehicle, which: 'front' | 'rear'): number {
  return which === 'front' ? v.dims.wheelbase / 2 : -v.dims.wheelbase / 2;
}
