import type { DriverState } from '../types';

/** Segment lengths as fractions of stature (Drillis & Contini style proportions). */
export interface Anthro {
  stature: number;
  thigh: number;
  shank: number;
  footLen: number;
  trunk: number;
  upperArm: number;
  forearmHand: number;
  shoulderHalf: number;
  hipHalf: number;
  limbRadius: number;
}

export function anthro(S: number): Anthro {
  return {
    stature: S,
    thigh: 0.245 * S,
    shank: 0.246 * S,
    footLen: 0.152 * S,
    trunk: 0.288 * S,
    upperArm: 0.186 * S,
    forearmHand: 0.146 * S + 0.045 * S,
    shoulderHalf: 0.105 * S,
    hipHalf: 0.085 * S,
    limbRadius: 0.028 * S,
  };
}

export const DRIVER_PRESETS: { id: DriverState['preset']; label: string; statureM: number }[] = [
  { id: 'f05', label: '5th % female', statureM: 1.524 },
  { id: 'm50', label: '50th % male', statureM: 1.755 },
  { id: 'm95', label: '95th % male', statureM: 1.87 },
];

export function formatStature(m: number) {
  const totalIn = m / 0.0254;
  const ft = Math.floor(totalIn / 12);
  const inch = Math.round(totalIn - ft * 12);
  return `${(m * 100).toFixed(0)} cm (${ft}'${inch}")`;
}
