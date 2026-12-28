/**
 * Comfort ranges for a seated driver. Joint-angle ranges follow published preferred-driving-posture
 * studies (Porter & Gyi 1998; Hanson, Sperling & Akselsson 2006) and are rounded to round numbers.
 * Clearance / vision thresholds are packaging rules of thumb.
 */
export interface Range {
  good: [number, number];
  fair: [number, number];
}

export const COMFORT: Record<string, Range & { label: string; unit: string; weight: number }> = {
  recline: { label: 'Trunk recline', unit: '°', good: [18, 30], fair: [12, 36], weight: 1 },
  hip: { label: 'Hip (trunk-thigh)', unit: '°', good: [95, 120], fair: [85, 130], weight: 1 },
  knee: { label: 'Knee', unit: '°', good: [110, 135], fair: [100, 150], weight: 1.2 },
  ankle: { label: 'Ankle', unit: '°', good: [85, 110], fair: [78, 120], weight: 0.8 },
  elbow: { label: 'Elbow', unit: '°', good: [100, 135], fair: [85, 160], weight: 1.2 },
  shoulder: { label: 'Shoulder flexion', unit: '°', good: [20, 55], fair: [10, 75], weight: 0.8 },
  thighSupport: { label: 'Thigh vs cushion angle', unit: '°', good: [-6, 8], fair: [-12, 14], weight: 0.5 },
  headroom: { label: 'Headroom', unit: 'mm', good: [75, 400], fair: [30, 400], weight: 1.2 },
  kneeClear: { label: 'Knee-to-wheel clearance', unit: 'mm', good: [50, 600], fair: [20, 600], weight: 1 },
  downVision: { label: 'View over hood', unit: '°', good: [8, 30], fair: [5, 30], weight: 0.8 },
  upVision: { label: 'Upward view (signals)', unit: '°', good: [12, 40], fair: [7, 40], weight: 0.6 },
  clusterView: { label: 'Cluster visibility', unit: '%', good: [90, 100], fair: [50, 100], weight: 0.8 },
  gaugeGlance: { label: 'Pillar gauge glance angle', unit: '°', good: [0, 35], fair: [0, 50], weight: 0.4 },
};

export type Status = 'good' | 'fair' | 'poor';

export function statusOf(id: string, value: number): Status {
  const r = COMFORT[id];
  if (value >= r.good[0] && value <= r.good[1]) return 'good';
  if (value >= r.fair[0] && value <= r.fair[1]) return 'fair';
  return 'poor';
}

/** 0..1 closeness to the middle of the good range (used by auto-fit as a tiebreaker). */
export function centeredness(id: string, value: number): number {
  const r = COMFORT[id];
  const [lo, hi] = r.good;
  const span = Math.min(hi - lo, 60);
  const mid = hi - lo > 60 ? lo + 30 : (lo + hi) / 2;
  return Math.max(0, 1 - Math.abs(value - mid) / (span * 1.5));
}
