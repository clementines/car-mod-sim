import type { DriverState } from '../types';

/** Segment lengths as fractions of stature (Drillis & Contini style proportions). */
export interface Anthro {
  stature: number;
  /** 0 = average ratios, 1 = long legs and a short torso. */
  proportion: number;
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

const THIGH_RATIO = 0.245;
const SHANK_RATIO = 0.246;
const LEG_RATIO = THIGH_RATIO + SHANK_RATIO;
/** Estimated length moved from the trunk onto the legs at proportion 1. */
export const LEG_TORSO_TRANSFER = 0.04;

export function clampProportion(proportion: number | undefined) {
  if (proportion == null || Number.isNaN(proportion)) return 0;
  return Math.min(1, Math.max(0, proportion));
}

export function anthro(S: number, proportion = 0): Anthro {
  const t = clampProportion(proportion);
  const transfer = LEG_TORSO_TRANSFER * S * t;
  return {
    stature: S,
    proportion: t,
    thigh: THIGH_RATIO * S + transfer * (THIGH_RATIO / LEG_RATIO),
    shank: SHANK_RATIO * S + transfer * (SHANK_RATIO / LEG_RATIO),
    footLen: 0.152 * S,
    trunk: 0.288 * S - transfer,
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

export function formatSegmentCm(m: number) {
  return `${(m * 100).toFixed(1)} cm`;
}

export function formatProportion(proportion: number) {
  const t = clampProportion(proportion);
  if (t <= 0) return 'Average';
  if (t >= 1) return 'Long legs, short torso';
  return `${Math.round(t * 100)}% toward long legs, short torso`;
}
