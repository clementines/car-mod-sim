import { useMemo } from 'react';
import type { Build, ErgoSettings, Vehicle } from '../types';
import { useStore } from '../store';
import { VEHICLES } from '../data/vehicles';
import { gaugeMounts } from '../scene/partMeshes/gauges';
import { evaluate } from './kinematics';

export function gaugePosFor(v: Vehicle, build: Build) {
  const hasGauge = !!(build.parts.gaugeWideband || build.parts.gaugeBoost);
  if (!hasGauge) return null;
  return gaugeMounts(v, !!build.parts.gaugePod).center;
}

export function evaluateFor(v: Vehicle, build: Build, s: ErgoSettings, stature: number, proportion = 0) {
  return evaluate(v, s, stature, { gaugePos: gaugePosFor(v, build) }, proportion);
}

export function useErgoResult() {
  const vehicleId = useStore((s) => s.vehicleId);
  const settings = useStore((s) => s.ergo[s.vehicleId]);
  const build = useStore((s) => s.builds[s.vehicleId]);
  const stature = useStore((s) => s.driver.statureM);
  const proportion = useStore((s) => s.driver.proportion);
  return useMemo(
    () => evaluateFor(VEHICLES[vehicleId], build, settings, stature, proportion),
    [vehicleId, build, settings, stature, proportion],
  );
}
