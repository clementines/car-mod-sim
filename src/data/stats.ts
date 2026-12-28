import type { Build, Vehicle } from '../types';
import { IN, installedParts, rideHeight, stockTireDiameter, wheelSetup } from './derive';

export interface BuildStats {
  hp: number;
  tq: number;
  stockHp: number;
  stockTq: number;
  weightLb: number;
  clutchCapacity: number | null;
  groundClearanceIn: number;
  hasTune: boolean;
  untunedGainsHp: number;
  estimated: boolean;
}

/** Bolt-ons flagged requiresTune only deliver this share of their gain on the factory calibration. */
const UNTUNED_SHARE = 0.3;

export function computeStats(v: Vehicle, build: Build): BuildStats {
  const engine = v.engines.find((e) => e.id === build.engineId) ?? v.engines[0];
  const parts = installedParts(build);
  const hasTune = parts.some((p) => p.stats?.isTune);
  let hp = engine.hp;
  let tq = engine.tq;
  let weight = v.dims.curbWeightLb;
  let clutch: number | null = v.stockClutchCapacityLbFt ?? null;
  let untuned = 0;
  let estimated = false;
  for (const p of parts) {
    const s = p.stats;
    if (!s) continue;
    if (!p.stock && p.statsSource === 'estimate') estimated = true;
    const share = s.requiresTune && !hasTune ? UNTUNED_SHARE : 1;
    if (s.requiresTune && !hasTune) untuned += (s.hp ?? 0) * (1 - UNTUNED_SHARE);
    hp += (s.hp ?? 0) * share;
    tq += (s.tq ?? 0) * share;
    weight += s.weightLb ?? 0;
    if (s.clutchCapacityLbFt) clutch = s.clutchCapacityLbFt;
  }
  const rh = rideHeight(build);
  const ws = wheelSetup(v, build);
  const tireLift = (ws.tireDiameter - stockTireDiameter(v)) / 2;
  const gc = v.dims.groundClearance + Math.min(rh.front, rh.rear) + tireLift;
  return {
    hp: Math.round(hp),
    tq: Math.round(tq),
    stockHp: engine.hp,
    stockTq: engine.tq,
    weightLb: Math.round(weight),
    clutchCapacity: clutch,
    groundClearanceIn: gc / IN,
    hasTune,
    untunedGainsHp: Math.round(untuned),
    estimated,
  };
}
