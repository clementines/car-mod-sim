import type { ErgoRanges, ErgoSettings, Vehicle } from '../types';
import { type EvalOptions, evaluate } from './kinematics';

function steps([lo, hi]: [number, number], n: number): number[] {
  if (hi - lo < 1e-6) return [lo];
  return Array.from({ length: n }, (_, i) => lo + ((hi - lo) * i) / (n - 1));
}

/** Coarse grid search over the adjustable ranges for the best comfort score. */
export function autoFit(v: Vehicle, stature: number, ranges: ErgoRanges, base: ErgoSettings, opts: EvalOptions = {}, proportion = 0): ErgoSettings {
  let best = base;
  let bestVal = -Infinity;
  for (const seatTrack of steps(ranges.seatTrack, 9))
    for (const seatHeight of steps(ranges.seatHeight, 4))
      for (const recline of steps([Math.max(ranges.recline[0], 14), Math.min(ranges.recline[1], 34)], 6))
        for (const wheelTilt of steps(ranges.wheelTilt, 4))
          for (const wheelTelescope of steps(ranges.wheelTelescope, 4))
            for (const cushionTilt of steps(ranges.cushionTilt, 3)) {
              const s: ErgoSettings = { ...base, seatTrack, seatHeight, recline, wheelTilt, wheelTelescope, cushionTilt };
              const r = evaluate(v, s, stature, opts, proportion);
              const val = r.score + r.fit * 10;
              if (val > bestVal) {
                bestVal = val;
                best = s;
              }
            }
  return best;
}
